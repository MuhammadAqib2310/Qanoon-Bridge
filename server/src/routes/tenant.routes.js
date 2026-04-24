const express = require('express');
const router = express.Router();
const authMiddleware = require('../middleware/auth');
const db = require('../config/db');

router.use(authMiddleware);

// GET /tenants — list all (super admin)
router.get('/', async (req, res, next) => {
    try {
        const tenants = await db('tenants').orderBy('created_at', 'desc');
        res.json({ tenants });
    } catch (err) { next(err); }
});

// GET /tenants/:id
router.get('/:id', async (req, res, next) => {
    try {
        const tenant = await db('tenants').where({ id: req.params.id }).first();
        if (!tenant) return res.status(404).json({ error: 'Tenant not found' });
        res.json({ tenant });
    } catch (err) { next(err); }
});

// POST /tenants
router.post('/', async (req, res, next) => {
    try {
        const { name, slug, plan } = req.body;
        if (!name || !slug) return res.status(400).json({ error: 'name and slug are required' });
        const [tenant] = await db('tenants').insert({ name, slug, plan: plan || 'free' }).returning('*');
        res.status(201).json({ tenant });
    } catch (err) { next(err); }
});

// PATCH /tenants/:id
router.patch('/:id', async (req, res, next) => {
    try {
        const { name, plan, settings } = req.body;
        const [updated] = await db('tenants')
            .where({ id: req.params.id })
            .update({ name, plan, settings, updated_at: db.fn.now() })
            .returning('*');
        if (!updated) return res.status(404).json({ error: 'Tenant not found' });
        res.json({ tenant: updated });
    } catch (err) { next(err); }
});

// PATCH /tenants/:id/status
router.patch('/:id/status', async (req, res, next) => {
    try {
        const { status } = req.body;
        if (!['active', 'suspended', 'trial'].includes(status)) return res.status(400).json({ error: 'Invalid status' });
        const [updated] = await db('tenants')
            .where({ id: req.params.id })
            .update({ status, updated_at: db.fn.now() })
            .returning('*');
        if (!updated) return res.status(404).json({ error: 'Tenant not found' });
        res.json({ tenant: updated });
    } catch (err) { next(err); }
});

module.exports = router;
