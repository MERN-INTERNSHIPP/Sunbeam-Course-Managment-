const express = require('express');
const bcrypt = require('bcrypt');

const db = require('../utils/dbConnection');
const { verifyToken, authorizeRoles } = require('../middlewares/authMiddleware');
const { successResponse, errorResponse } = require('../utils/apiResponse');

const router = express.Router();

const SALT_ROUNDS = 10;
const ALLOWED_ROLES = ['ADMIN', 'STAFF'];
const ALLOWED_STATUSES = ['ACTIVE', 'INACTIVE'];
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const parsePositiveInt = (value) => {
    const num = Number(value);
    return Number.isInteger(num) && num > 0 ? num : null;
};

// All staff/user management routes require ADMIN access
router.use(verifyToken, authorizeRoles('ADMIN'));

// GET /api/users - List users with optional filters (?role=, ?status=, ?search=)
router.get('/', async (req, res) => {
    try {
        const { role, status, search } = req.query;
        const conditions = [];
        const params = [];

        if (role) {
            const normalizedRole = String(role).trim().toUpperCase();
            if (!ALLOWED_ROLES.includes(normalizedRole)) {
                return errorResponse(res, "Invalid role filter. Use 'ADMIN' or 'STAFF'.", 400);
            }
            conditions.push('role = ?');
            params.push(normalizedRole);
        }

        if (status) {
            const normalizedStatus = String(status).trim().toUpperCase();
            if (!ALLOWED_STATUSES.includes(normalizedStatus)) {
                return errorResponse(res, "Invalid status filter. Use 'ACTIVE' or 'INACTIVE'.", 400);
            }
            conditions.push('status = ?');
            params.push(normalizedStatus);
        }

        if (search && String(search).trim()) {
            const keyword = `%${String(search).trim()}%`;
            conditions.push('(name LIKE ? OR email LIKE ? OR designation LIKE ?)');
            params.push(keyword, keyword, keyword);
        }

        const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';

        const [rows] = await db.promise().query(
            `SELECT user_id, name, email, phone, designation, role, status
             FROM users
             ${whereClause}
             ORDER BY user_id DESC`,
            params
        );

        return successResponse(res, 'Users fetched successfully.', rows);
    } catch (err) {
        return errorResponse(res, 'Failed to fetch users.', 500, err.message);
    }
});

// GET /api/users/staff - Quick list of staff for dropdowns (active by default)
router.get('/staff', async (req, res) => {
    try {
        const includeInactive = String(req.query.includeInactive).toLowerCase() === 'true';
        const statusCondition = includeInactive ? '' : "AND status = 'ACTIVE'";

        const [rows] = await db.promise().query(
            `SELECT user_id, name, email, phone, designation, role, status
             FROM users
             WHERE role = 'STAFF' ${statusCondition}
             ORDER BY name ASC`
        );

        return successResponse(res, 'Staff list fetched successfully.', rows);
    } catch (err) {
        return errorResponse(res, 'Failed to fetch staff list.', 500, err.message);
    }
});

// GET /api/users/:id - Get single user by ID
router.get('/:id', async (req, res) => {
    try {
        const userId = parsePositiveInt(req.params.id);
        if (!userId) {
            return errorResponse(res, 'Invalid user ID.', 400);
        }

        const [rows] = await db.promise().query(
            `SELECT user_id, name, email, phone, designation, role, status
             FROM users
             WHERE user_id = ?`,
            [userId]
        );

        if (rows.length === 0) {
            return errorResponse(res, 'User not found.', 404);
        }

        return successResponse(res, 'User fetched successfully.', rows[0]);
    } catch (err) {
        return errorResponse(res, 'Failed to fetch user.', 500, err.message);
    }
});

// POST /api/users - Create a new staff (or admin) user
router.post('/', async (req, res) => {
    try {
        const { name, email, password, phone, designation, role = 'STAFF', status = 'ACTIVE' } = req.body;

        if (!name || !email || !password) {
            return errorResponse(res, 'Name, email, and password are required.', 400);
        }

        const normalizedName = String(name).trim();
        const normalizedEmail = String(email).trim().toLowerCase();
        const normalizedRole = String(role).trim().toUpperCase();
        const normalizedStatus = String(status).trim().toUpperCase();
        const normalizedPhone = phone ? String(phone).trim() : null;
        const normalizedDesignation = designation ? String(designation).trim() : null;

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

        if (!ALLOWED_STATUSES.includes(normalizedStatus)) {
            return errorResponse(res, "Status must be either 'ACTIVE' or 'INACTIVE'.", 400);
        }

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
             VALUES (?, ?, ?, ?, ?, ?, ?)`,
            [
                normalizedName,
                normalizedEmail,
                hashedPassword,
                normalizedPhone,
                normalizedDesignation,
                normalizedRole,
                normalizedStatus
            ]
        );

        return successResponse(
            res,
            'Staff user created successfully.',
            {
                user_id: result.insertId,
                name: normalizedName,
                email: normalizedEmail,
                phone: normalizedPhone,
                designation: normalizedDesignation,
                role: normalizedRole,
                status: normalizedStatus
            },
            201
        );
    } catch (err) {
        if (err.code === 'ER_DUP_ENTRY') {
            return errorResponse(res, 'Email is already registered.', 409);
        }
        return errorResponse(res, 'Failed to create user.', 500, err.message);
    }
});

// PUT /api/users/:id - Update user profile details
router.put('/:id', async (req, res) => {
    try {
        const userId = parsePositiveInt(req.params.id);
        if (!userId) {
            return errorResponse(res, 'Invalid user ID.', 400);
        }

        const [existingRows] = await db.promise().query(
            'SELECT user_id, email, role, status FROM users WHERE user_id = ?',
            [userId]
        );

        if (existingRows.length === 0) {
            return errorResponse(res, 'User not found.', 404);
        }

        const { name, email, phone, designation, role, status } = req.body;
        const updates = [];
        const params = [];

        if (name !== undefined) {
            const normalizedName = String(name).trim();
            if (!normalizedName) {
                return errorResponse(res, 'Name cannot be empty.', 400);
            }
            updates.push('name = ?');
            params.push(normalizedName);
        }

        if (email !== undefined) {
            const normalizedEmail = String(email).trim().toLowerCase();
            if (!EMAIL_REGEX.test(normalizedEmail)) {
                return errorResponse(res, 'Please provide a valid email address.', 400);
            }
            const [dup] = await db.promise().query(
                'SELECT user_id FROM users WHERE email = ? AND user_id <> ?',
                [normalizedEmail, userId]
            );
            if (dup.length > 0) {
                return errorResponse(res, 'Email is already used by another user.', 409);
            }
            updates.push('email = ?');
            params.push(normalizedEmail);
        }

        if (phone !== undefined) {
            updates.push('phone = ?');
            params.push(phone ? String(phone).trim() : null);
        }

        if (designation !== undefined) {
            updates.push('designation = ?');
            params.push(designation ? String(designation).trim() : null);
        }

        if (role !== undefined) {
            const normalizedRole = String(role).trim().toUpperCase();
            if (!ALLOWED_ROLES.includes(normalizedRole)) {
                return errorResponse(res, "Role must be either 'ADMIN' or 'STAFF'.", 400);
            }
            if (userId === req.user.user_id && normalizedRole !== 'ADMIN') {
                return errorResponse(res, 'You cannot remove your own ADMIN role.', 400);
            }
            updates.push('role = ?');
            params.push(normalizedRole);
        }

        if (status !== undefined) {
            const normalizedStatus = String(status).trim().toUpperCase();
            if (!ALLOWED_STATUSES.includes(normalizedStatus)) {
                return errorResponse(res, "Status must be either 'ACTIVE' or 'INACTIVE'.", 400);
            }
            if (userId === req.user.user_id && normalizedStatus !== 'ACTIVE') {
                return errorResponse(res, 'You cannot deactivate your own account.', 400);
            }
            updates.push('status = ?');
            params.push(normalizedStatus);
        }

        if (updates.length === 0) {
            return errorResponse(res, 'No valid fields provided for update.', 400);
        }

        params.push(userId);
        await db.promise().query(
            `UPDATE users SET ${updates.join(', ')} WHERE user_id = ?`,
            params
        );

        const [updatedRows] = await db.promise().query(
            `SELECT user_id, name, email, phone, designation, role, status
             FROM users
             WHERE user_id = ?`,
            [userId]
        );

        return successResponse(res, 'User updated successfully.', updatedRows[0]);
    } catch (err) {
        if (err.code === 'ER_DUP_ENTRY') {
            return errorResponse(res, 'Email is already used by another user.', 409);
        }
        return errorResponse(res, 'Failed to update user.', 500, err.message);
    }
});

// PATCH /api/users/:id/status - Activate or deactivate a user (soft delete)
router.patch('/:id/status', async (req, res) => {
    try {
        const userId = parsePositiveInt(req.params.id);
        if (!userId) {
            return errorResponse(res, 'Invalid user ID.', 400);
        }

        const { status } = req.body;
        if (!status) {
            return errorResponse(res, 'Status is required.', 400);
        }

        const normalizedStatus = String(status).trim().toUpperCase();
        if (!ALLOWED_STATUSES.includes(normalizedStatus)) {
            return errorResponse(res, "Status must be either 'ACTIVE' or 'INACTIVE'.", 400);
        }

        if (userId === req.user.user_id && normalizedStatus !== 'ACTIVE') {
            return errorResponse(res, 'You cannot deactivate your own account.', 400);
        }

        const [result] = await db.promise().query(
            'UPDATE users SET status = ? WHERE user_id = ?',
            [normalizedStatus, userId]
        );

        if (result.affectedRows === 0) {
            return errorResponse(res, 'User not found.', 404);
        }

        return successResponse(res, `User status updated to ${normalizedStatus}.`, {
            user_id: userId,
            status: normalizedStatus
        });
    } catch (err) {
        return errorResponse(res, 'Failed to update user status.', 500, err.message);
    }
});

// PUT /api/users/:id/reset-password - Admin resets a user's password
router.put('/:id/reset-password', async (req, res) => {
    try {
        const userId = parsePositiveInt(req.params.id);
        if (!userId) {
            return errorResponse(res, 'Invalid user ID.', 400);
        }

        const { newPassword } = req.body;
        if (typeof newPassword !== 'string' || newPassword.length < 6) {
            return errorResponse(res, 'New password must be at least 6 characters long.', 400);
        }

        const hashedPassword = await bcrypt.hash(newPassword, SALT_ROUNDS);

        const [result] = await db.promise().query(
            'UPDATE users SET password = ? WHERE user_id = ?',
            [hashedPassword, userId]
        );

        if (result.affectedRows === 0) {
            return errorResponse(res, 'User not found.', 404);
        }

        return successResponse(res, 'Password reset successfully.');
    } catch (err) {
        return errorResponse(res, 'Failed to reset password.', 500, err.message);
    }
});

// DELETE /api/users/:id - Delete a user (blocked if referenced by schedules/logs)
router.delete('/:id', async (req, res) => {
    try {
        const userId = parsePositiveInt(req.params.id);
        if (!userId) {
            return errorResponse(res, 'Invalid user ID.', 400);
        }

        if (userId === req.user.user_id) {
            return errorResponse(res, 'You cannot delete your own account.', 400);
        }

        const [result] = await db.promise().query(
            'DELETE FROM users WHERE user_id = ?',
            [userId]
        );

        if (result.affectedRows === 0) {
            return errorResponse(res, 'User not found.', 404);
        }

        return successResponse(res, 'User deleted successfully.');
    } catch (err) {
        if (err.code === 'ER_ROW_IS_REFERENCED_2') {
            return errorResponse(
                res,
                'Cannot delete user because they are linked to schedules or teaching logs. Deactivate the account instead.',
                409
            );
        }
        return errorResponse(res, 'Failed to delete user.', 500, err.message);
    }
});

module.exports = router;
