const express = require('express');
const router = express.Router();
const authMiddleware = require('../middleware/auth');
const tenantResolver = require('../middleware/tenantResolver');
const db = require('../config/db');

router.use(authMiddleware);
router.use(tenantResolver);

// GET /analytics/dashboard — main dashboard stats
router.get('/dashboard', async (req, res, next) => {
    try {
        const tenantId = req.tenantId;

        const [totalCases] = await db('cases').where({ tenant_id: tenantId }).count('id as count');
        const [resolvedCases] = await db('cases').where({ tenant_id: tenantId, status: 'resolved' }).count('id as count');
        const [pendingCases] = await db('cases').where({ tenant_id: tenantId, status: 'submitted' }).count('id as count');
        const [totalUsers] = await db('users').where({ tenant_id: tenantId }).count('id as count');
        const [verifiedLawyers] = await db('lawyer_profiles').where({ tenant_id: tenantId, verification_status: 'verified' }).count('user_id as count');
        const [pendingLawyers] = await db('lawyer_profiles').where({ tenant_id: tenantId, verification_status: 'pending' }).count('user_id as count');

        res.json({
            stats: {
                total_cases: Number(totalCases.count),
                resolved_cases: Number(resolvedCases.count),
                pending_cases: Number(pendingCases.count),
                total_users: Number(totalUsers.count),
                verified_lawyers: Number(verifiedLawyers.count),
                pending_lawyers: Number(pendingLawyers.count),
                resolution_rate: totalCases.count > 0
                    ? Math.round((Number(resolvedCases.count) / Number(totalCases.count)) * 100)
                    : 0,
            }
        });
    } catch (err) { next(err); }
});

// GET /analytics/cases — case breakdown by category/status
router.get('/cases', async (req, res, next) => {
    try {
        const byStatus = await db('cases')
            .where({ tenant_id: req.tenantId })
            .groupBy('status')
            .select('status')
            .count('id as count');

        const byCategory = await db('cases')
            .where({ tenant_id: req.tenantId })
            .groupBy('category')
            .select('category')
            .count('id as count')
            .orderBy('count', 'desc')
            .limit(10);

        const byPriority = await db('cases')
            .where({ tenant_id: req.tenantId })
            .groupBy('priority')
            .select('priority')
            .count('id as count');

        res.json({ by_status: byStatus, by_category: byCategory, by_priority: byPriority });
    } catch (err) { next(err); }
});

// GET /analytics/platform — platform-wide (super admin)
router.get('/platform', async (req, res, next) => {
    try {
        const tenants = await db('tenants').select('id', 'name', 'slug', 'status');
        const results = await Promise.all(tenants.map(async (t) => {
            const [cases] = await db('cases').where({ tenant_id: t.id }).count('id as count');
            const [users] = await db('users').where({ tenant_id: t.id }).count('id as count');
            const [lawyers] = await db('lawyer_profiles').where({ tenant_id: t.id, verification_status: 'verified' }).count('user_id as count');
            return { ...t, cases: Number(cases.count), users: Number(users.count), lawyers: Number(lawyers.count) };
        }));
        res.json({ tenants: results });
    } catch (err) { next(err); }
});

module.exports = router;
