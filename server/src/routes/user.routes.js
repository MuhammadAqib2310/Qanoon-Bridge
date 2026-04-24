const express = require('express');
const router = express.Router();
const authMiddleware = require('../middleware/auth');
const tenantResolver = require('../middleware/tenantResolver');
const db = require('../config/db');

router.use(authMiddleware);
router.use(tenantResolver);

// GET /users — list all users (admin only)
router.get('/', async (req, res, next) => {
    try {
        const { role, status, page = 1, limit = 50 } = req.query;
        let query = db('users')
            .where({ 'users.tenant_id': req.tenantId })
            .join('roles', 'users.role_id', 'roles.id')
            .select('users.id', 'users.email', 'users.full_name', 'users.phone', 'users.is_active', 'users.is_verified', 'users.created_at', 'roles.name as role')
            .orderBy('users.created_at', 'desc')
            .limit(Number(limit))
            .offset((Number(page) - 1) * Number(limit));

        if (role) query = query.where('roles.name', role);
        if (status === 'active') query = query.where('users.is_active', true);
        if (status === 'suspended') query = query.where('users.is_active', false);

        const users = await query;
        const [{ count }] = await db('users').where({ tenant_id: req.tenantId }).count('id as count');
        res.json({ users, total: Number(count) });
    } catch (err) { next(err); }
});

// GET /users/:id
router.get('/:id', async (req, res, next) => {
    try {
        const user = await db('users')
            .where({ 'users.id': req.params.id, 'users.tenant_id': req.tenantId })
            .join('roles', 'users.role_id', 'roles.id')
            .select('users.id', 'users.email', 'users.full_name', 'users.phone', 'users.cnic', 'users.is_active', 'users.is_verified', 'users.created_at', 'roles.name as role')
            .first();
        if (!user) return res.status(404).json({ error: 'User not found' });
        res.json({ user });
    } catch (err) { next(err); }
});

// PATCH /users/:id/status — suspend or activate
router.patch('/:id/status', async (req, res, next) => {
    try {
        const { is_active } = req.body;
        const [updated] = await db('users')
            .where({ id: req.params.id, tenant_id: req.tenantId })
            .update({ is_active, updated_at: db.fn.now() })
            .returning('id', 'email', 'full_name', 'is_active');
        if (!updated) return res.status(404).json({ error: 'User not found' });
        res.json({ user: updated });
    } catch (err) { next(err); }
});

// PATCH /users/:id/role
router.patch('/:id/role', async (req, res, next) => {
    try {
        const { role } = req.body;
        const roleRecord = await db('roles').where({ name: role }).first();
        if (!roleRecord) return res.status(400).json({ error: 'Invalid role' });
        const [updated] = await db('users')
            .where({ id: req.params.id, tenant_id: req.tenantId })
            .update({ role_id: roleRecord.id, updated_at: db.fn.now() })
            .returning('id', 'email', 'full_name');
        if (!updated) return res.status(404).json({ error: 'User not found' });
        res.json({ user: updated });
    } catch (err) { next(err); }
});

module.exports = router;
