const express = require('express');
const router = express.Router();
const authMiddleware = require('../middleware/auth');
const tenantResolver = require('../middleware/tenantResolver');
const db = require('../config/db');

router.use(authMiddleware);
router.use(tenantResolver);

// GET /aggregations
router.get('/', async (req, res, next) => {
    try {
        const aggregations = await db('case_aggregations')
            .where({ tenant_id: req.tenantId })
            .orderBy('created_at', 'desc');
        res.json({ aggregations });
    } catch (err) { next(err); }
});

// POST /aggregations
router.post('/', async (req, res, next) => {
    try {
        const { title, category, description } = req.body;
        if (!title || !category) return res.status(400).json({ error: 'title and category are required' });
        const [agg] = await db('case_aggregations').insert({
            tenant_id: req.tenantId,
            title, category, description,
        }).returning('*');
        res.status(201).json({ aggregation: agg });
    } catch (err) { next(err); }
});

// PATCH /aggregations/:id/cases — add a case to aggregation
router.patch('/:id/cases', async (req, res, next) => {
    try {
        const { case_id, action } = req.body; // action: 'add' | 'remove'
        if (action === 'add') {
            await db('cases').where({ id: case_id, tenant_id: req.tenantId })
                .update({ aggregation_id: req.params.id, status: 'aggregated', updated_at: db.fn.now() });
            await db('case_aggregations').where({ id: req.params.id })
                .increment('case_count', 1);
        } else {
            await db('cases').where({ id: case_id, tenant_id: req.tenantId })
                .update({ aggregation_id: null, updated_at: db.fn.now() });
            await db('case_aggregations').where({ id: req.params.id })
                .decrement('case_count', 1);
        }
        const agg = await db('case_aggregations').where({ id: req.params.id }).first();
        res.json({ aggregation: agg });
    } catch (err) { next(err); }
});

module.exports = router;
