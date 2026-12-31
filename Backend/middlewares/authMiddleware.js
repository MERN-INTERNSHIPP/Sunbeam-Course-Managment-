const jwt = require('jsonwebtoken');
const db = require('../utils/dbConnection');
const { errorResponse } = require('../utils/apiResponse');

// Verify JWT token from Authorization: Bearer <token> header
const verifyToken = async (req, res, next) => {
    try {
        const authHeader = req.headers.authorization;

        if (!authHeader || !authHeader.startsWith('Bearer ')) {
            return errorResponse(res, 'Access denied. No token provided.', 401);
        }

        const token = authHeader.split(' ')[1];

        if (!process.env.JWT_SECRET) {
            return errorResponse(res, 'Server configuration error: JWT_SECRET is missing.', 500);
        }

        const decoded = jwt.verify(token, process.env.JWT_SECRET);

        // Fetch current user status and role so deactivated users are blocked immediately
        const [rows] = await db.promise().query(
            'SELECT user_id, name, email, role, status FROM users WHERE user_id = ?',
            [decoded.user_id]
        );

        if (rows.length === 0) {
            return errorResponse(res, 'User no longer exists.', 401);
        }

        const user = rows[0];

        if (user.status !== 'ACTIVE') {
            return errorResponse(res, 'Account is inactive. Please contact the admin.', 403);
        }

        req.user = user;
        next();
    } catch (err) {
        if (err.name === 'TokenExpiredError') {
            return errorResponse(res, 'Token expired. Please log in again.', 401);
        }
        if (err.name === 'JsonWebTokenError') {
            return errorResponse(res, 'Invalid token.', 401);
        }
        return errorResponse(res, 'Authentication failed.', 500, err.message);
    }
};

// Restrict route access to specific roles (e.g. authorizeRoles('ADMIN'))
const authorizeRoles = (...allowedRoles) => {
    return (req, res, next) => {
        if (!req.user || !allowedRoles.includes(req.user.role)) {
            return errorResponse(res, 'Forbidden. You do not have permission to perform this action.', 403);
        }
        next();
    };
};

module.exports = {
    verifyToken,
    authorizeRoles
};
