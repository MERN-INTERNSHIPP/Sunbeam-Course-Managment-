const express = require('express');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');

const db = require('../utils/dbConnection');
const { verifyToken, authorizeRoles } = require('../middlewares/authMiddleware');
const { successResponse, errorResponse } = require('../utils/apiResponse');

const router = express.Router();

const SALT_ROUNDS = 10;
const ALLOWED_ROLES = ['ADMIN', 'STAFF'];
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

// POST /api/auth/register (Admin only - adds a new staff/admin account)
router.post('/register', verifyToken, authorizeRoles('ADMIN'), async (req, res) => {
    try {
        const { name, email, password, phone, designation, role } = req.body;

        if (!name || !email || !password || !role) {
            return errorResponse(res, 'Name, email, password, and role are required.', 400);
        }

        const normalizedName = String(name).trim();
        const normalizedEmail = String(email).trim().toLowerCase();
        const normalizedRole = String(role).trim().toUpperCase();

        if (!normalizedName) {
            return errorResponse(res, 'Name cannot be empty.', 400);
        }

        if (!EMAIL_REGEX.test(normalizedEmail)) {
            return errorResponse(res, 'Please provide a valid email address.', 400);
        }

        if (typeof password !== 'string' || password.length < 6) {
            return errorResponse(res, 'Password must be at least 6 characters long.', 400);
        }

        if (!ALLOWED_ROLES.includes(normalizedRole)) {
            return errorResponse(res, "Role must be either 'ADMIN' or 'STAFF'.", 400);
        }

        // Check if email already exists
        const [existing] = await db.promise().query(
            'SELECT user_id FROM users WHERE email = ?',
            [normalizedEmail]
        );

        if (existing.length > 0) {
            return errorResponse(res, 'Email is already registered.', 409);
        }

        const hashedPassword = await bcrypt.hash(password, SALT_ROUNDS);

        const [result] = await db.promise().query(
            `INSERT INTO users (name, email, password, phone, designation, role, status)
             VALUES (?, ?, ?, ?, ?, ?, 'ACTIVE')`,
            [
                normalizedName,
                normalizedEmail,
                hashedPassword,
                phone ? String(phone).trim() : null,
                designation ? String(designation).trim() : null,
                normalizedRole
            ]
        );

        return successResponse(
            res,
            'User registered successfully.',
            {
                user_id: result.insertId,
                name: normalizedName,
                email: normalizedEmail,
                phone: phone ? String(phone).trim() : null,
                designation: designation ? String(designation).trim() : null,
                role: normalizedRole,
                status: 'ACTIVE'
            },
            201
        );
    } catch (err) {
        if (err.code === 'ER_DUP_ENTRY') {
            return errorResponse(res, 'Email is already registered.', 409);
        }
        return errorResponse(res, 'Failed to register user.', 500, err.message);
    }
});

// POST /api/auth/login (Public - authenticates admin or staff and returns JWT)
router.post('/login', async (req, res) => {
    try {
        const { email, password } = req.body;

        if (!email || !password) {
            return errorResponse(res, 'Email and password are required.', 400);
        }

        if (!process.env.JWT_SECRET) {
            return errorResponse(res, 'Server configuration error: JWT_SECRET is missing.', 500);
        }

        const normalizedEmail = String(email).trim().toLowerCase();

        const [rows] = await db.promise().query(
            `SELECT user_id, name, email, password, phone, designation, role, status
             FROM users
             WHERE email = ?`,
            [normalizedEmail]
        );

        if (rows.length === 0) {
            return errorResponse(res, 'Invalid email or password.', 401);
        }

        const user = rows[0];

        const isPasswordMatch = await bcrypt.compare(String(password), user.password);
        if (!isPasswordMatch) {
            return errorResponse(res, 'Invalid email or password.', 401);
        }

        if (user.status !== 'ACTIVE') {
            return errorResponse(res, 'Your account is inactive. Please contact the admin.', 403);
        }

        const token = jwt.sign(
            {
                user_id: user.user_id,
                email: user.email,
                role: user.role,
                name: user.name
            },
            process.env.JWT_SECRET,
            { expiresIn: process.env.JWT_EXPIRES_IN || '1d' }
        );

        const safeUser = {
            user_id: user.user_id,
            name: user.name,
            email: user.email,
            phone: user.phone,
            designation: user.designation,
            role: user.role,
            status: user.status
        };

        return successResponse(res, 'Login successful.', {
            token,
            user: safeUser
        });
    } catch (err) {
        return errorResponse(res, 'Login failed.', 500, err.message);
    }
});

// GET /api/auth/me (Protected - get logged-in user's profile)
router.get('/me', verifyToken, async (req, res) => {
    try {
        const [rows] = await db.promise().query(
            `SELECT user_id, name, email, phone, designation, role, status
             FROM users
             WHERE user_id = ?`,
            [req.user.user_id]
        );

        if (rows.length === 0) {
            return errorResponse(res, 'User not found.', 404);
        }

        return successResponse(res, 'Profile fetched successfully.', rows[0]);
    } catch (err) {
        return errorResponse(res, 'Failed to fetch profile.', 500, err.message);
    }
});

// PUT /api/auth/change-password (Protected - change own password)
router.put('/change-password', verifyToken, async (req, res) => {
    try {
        const { currentPassword, newPassword } = req.body;

        if (!currentPassword || !newPassword) {
            return errorResponse(res, 'Current password and new password are required.', 400);
        }

        if (typeof newPassword !== 'string' || newPassword.length < 6) {
            return errorResponse(res, 'New password must be at least 6 characters long.', 400);
        }

        if (String(currentPassword) === newPassword) {
            return errorResponse(res, 'New password must be different from the current password.', 400);
        }

        const [rows] = await db.promise().query(
            'SELECT password FROM users WHERE user_id = ?',
            [req.user.user_id]
        );

        if (rows.length === 0) {
            return errorResponse(res, 'User not found.', 404);
        }

        const isMatch = await bcrypt.compare(String(currentPassword), rows[0].password);
        if (!isMatch) {
            return errorResponse(res, 'Current password is incorrect.', 401);
        }

        const hashedPassword = await bcrypt.hash(newPassword, SALT_ROUNDS);

        await db.promise().query(
            'UPDATE users SET password = ? WHERE user_id = ?',
            [hashedPassword, req.user.user_id]
        );

        return successResponse(res, 'Password changed successfully.');
    } catch (err) {
        return errorResponse(res, 'Failed to change password.', 500, err.message);
    }
});

module.exports = router;
