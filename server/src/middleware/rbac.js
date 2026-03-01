const db = require('../config/db');

const checkPermission = (resource, action) => {
    return async (req, res, next) => {
        try {
            if (!req.roleId) {
                return res.status(403).json({ error: 'Access denied' });
            }

            // Check if user's role has the required permission
            const hasPermission = await db('role_permissions')
                .join('permissions', 'role_permissions.permission_id', 'permissions.id')
                .where({
                    'role_permissions.role_id': req.roleId,
                    'permissions.resource': resource,
                    'permissions.action': action,
                })
                .first();

            if (!hasPermission) {
                return res.status(403).json({ error: 'Insufficient permissions' });
            }

            next();
        } catch (error) {
            return res.status(500).json({ error: 'Permission check failed' });
        }
    };
};

module.exports = { checkPermission };
