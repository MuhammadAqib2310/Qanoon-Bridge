const express = require('express');
const router = express.Router();
const authMiddleware = require('../middleware/auth');
const tenantResolver = require('../middleware/tenantResolver');
const db = require('../config/db');

router.use(authMiddleware);
router.use(tenantResolver);

// POST /cases — create a new case
router.post('/', async (req, res, next) => {
    try {
        const { title, description, category, sub_category, priority, location_city, location_district, location_province } = req.body;
        if (!title || !description || !category) {
            return res.status(400).json({ error: 'title, description, and category are required' });
        }
        const [newCase] = await db('cases').insert({
            tenant_id: req.tenantId,
            submitted_by: req.userId,
            title,
            description,
            category,
            sub_category,
            priority: priority || 'medium',
            status: 'submitted',
            location_city,
            location_district,
            location_province,
        }).returning('*');
        res.status(201).json({ case: newCase });
    } catch (err) { next(err); }
});

// GET /cases — list all cases (admin/lawyer)
router.get('/', async (req, res, next) => {
    try {
        const { status, category, priority, page = 1, limit = 20 } = req.query;
        let query = db('cases')
            .where({ 'cases.tenant_id': req.tenantId })
            .join('users as submitter', 'cases.submitted_by', 'submitter.id')
            .leftJoin('users as lawyer', 'cases.assigned_lawyer', 'lawyer.id')
            .select(
                'cases.*',
                'submitter.full_name as submitter_name',
                'lawyer.full_name as lawyer_name'
            )
            .orderBy('cases.submitted_at', 'desc')
            .limit(Number(limit))
            .offset((Number(page) - 1) * Number(limit));

        if (status) query = query.where('cases.status', status);
        if (category) query = query.where('cases.category', category);
        if (priority) query = query.where('cases.priority', priority);

        const cases = await query;
        const [{ count }] = await db('cases').where({ tenant_id: req.tenantId }).count('id as count');
        res.json({ cases, total: Number(count), page: Number(page), limit: Number(limit) });
    } catch (err) { next(err); }
});

// GET /cases/my — citizen's own cases
router.get('/my', async (req, res, next) => {
    try {
        const cases = await db('cases')
            .where({ submitted_by: req.userId, tenant_id: req.tenantId })
            .leftJoin('users as lawyer', 'cases.assigned_lawyer', 'lawyer.id')
            .select('cases.*', 'lawyer.full_name as lawyer_name')
            .orderBy('submitted_at', 'desc');
        res.json({ cases });
    } catch (err) { next(err); }
});

// GET /cases/:id — case details
router.get('/:id', async (req, res, next) => {
    try {
        const caseItem = await db('cases')
            .where({ 'cases.id': req.params.id, 'cases.tenant_id': req.tenantId })
            .join('users as submitter', 'cases.submitted_by', 'submitter.id')
            .leftJoin('users as lawyer', 'cases.assigned_lawyer', 'lawyer.id')
            .select('cases.*', 'submitter.full_name as submitter_name', 'submitter.email as submitter_email', 'lawyer.full_name as lawyer_name')
            .first();
        if (!caseItem) return res.status(404).json({ error: 'Case not found' });

        const documents = await db('case_documents').where({ case_id: req.params.id });
        const comments = await db('case_comments')
            .where({ case_id: req.params.id })
            .join('users', 'case_comments.author_id', 'users.id')
            .select('case_comments.*', 'users.full_name as author_name')
            .orderBy('created_at', 'asc');

        res.json({ case: { ...caseItem, documents, comments } });
    } catch (err) { next(err); }
});

// PATCH /cases/:id/status
router.patch('/:id/status', async (req, res, next) => {
    try {
        const { status } = req.body;
        const validStatuses = ['submitted','under_review','validated','assigned','in_progress','aggregated','resolved','closed','rejected'];
        if (!validStatuses.includes(status)) return res.status(400).json({ error: 'Invalid status' });

        const [updated] = await db('cases')
            .where({ id: req.params.id, tenant_id: req.tenantId })
            .update({ status, updated_at: db.fn.now() })
            .returning('*');
        if (!updated) return res.status(404).json({ error: 'Case not found' });
        res.json({ case: updated });
    } catch (err) { next(err); }
});

// PATCH /cases/:id/assign
router.patch('/:id/assign', async (req, res, next) => {
    try {
        const { lawyer_id } = req.body;
        const [updated] = await db('cases')
            .where({ id: req.params.id, tenant_id: req.tenantId })
            .update({ assigned_lawyer: lawyer_id, status: 'assigned', updated_at: db.fn.now() })
            .returning('*');
        if (!updated) return res.status(404).json({ error: 'Case not found' });
        res.json({ case: updated });
    } catch (err) { next(err); }
});

// POST /cases/:id/comments
router.post('/:id/comments', async (req, res, next) => {
    try {
        const { content, is_internal } = req.body;
        if (!content) return res.status(400).json({ error: 'content is required' });
        const [comment] = await db('case_comments').insert({
            case_id: req.params.id,
            tenant_id: req.tenantId,
            author_id: req.userId,
            content,
            is_internal: is_internal || false,
        }).returning('*');
        res.status(201).json({ comment });
    } catch (err) { next(err); }
});

module.exports = router;
