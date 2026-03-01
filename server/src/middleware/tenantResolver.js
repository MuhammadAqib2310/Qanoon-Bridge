const db = require('../config/db');

const tenantResolver = async (req, res, next) => {
    try {
        // Tenant ID should be set by auth middleware
        if (!req.tenantId) {
            return res.status(400).json({ error: 'Tenant context not found' });
        }

        // Verify tenant exists and is active
        const tenant = await db('tenants').where({ id: req.tenantId }).first();

        if (!tenant) {
            return res.status(404).json({ error: 'Tenant not found' });
        }

        if (tenant.status !== 'active') {
            return res.status(403).json({ error: 'Tenant is not active' });
        }

        // Attach tenant to request
        req.tenant = tenant;

        next();
    } catch (error) {
        return res.status(500).json({ error: 'Tenant resolution failed' });
    }
};

module.exports = tenantResolver;
