const { verifyAccessToken } = require('../utils/jwt');
const db = require('../config/db');

const authMiddleware = async (req, res, next) => {
    try {
        const authHeader = req.headers.authorization;

        if (!authHeader || !authHeader.startsWith('Bearer ')) {
            return res.status(401).json({ error: 'No token provided' });
        }

        const token = authHeader.substring(7);
        const decoded = verifyAccessToken(token);

        // Fetch user from database
        const user = await db('users')
            .where({ id: decoded.userId })
            .select('id', 'tenant_id', 'email', 'full_name', 'role_id', 'is_active', 'is_verified')
            .first();

        if (!user) {
            return res.status(401).json({ error: 'User not found' });
        }

        if (!user.is_active) {
            return res.status(403).json({ error: 'Account is inactive' });
        }

        // Attach user to request
        req.user = user;
        req.userId = user.id;
        req.tenantId = user.tenant_id;
        req.roleId = user.role_id;

        next();
    } catch (error) {
        return res.status(401).json({ error: error.message || 'Invalid token' });
    }
};

module.exports = authMiddleware;
