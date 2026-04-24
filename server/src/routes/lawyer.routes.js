const express = require('express');
const router = express.Router();
const authMiddleware = require('../middleware/auth');
const tenantResolver = require('../middleware/tenantResolver');
const db = require('../config/db');

router.use(authMiddleware);
router.use(tenantResolver);

// GET /lawyers — list verified lawyers
router.get('/', async (req, res, next) => {
    try {
        const { city, province, specialization, page = 1, limit = 20 } = req.query;
        let query = db('lawyer_profiles')
            .where({ 'lawyer_profiles.tenant_id': req.tenantId, 'lawyer_profiles.verification_status': 'verified' })
            .join('users', 'lawyer_profiles.user_id', 'users.id')
            .select(
                'lawyer_profiles.*',
                'users.full_name', 'users.email', 'users.phone'
            )
            .orderBy('lawyer_profiles.rating', 'desc')
            .limit(Number(limit))
            .offset((Number(page) - 1) * Number(limit));

        if (city) query = query.where('lawyer_profiles.service_city', 'ilike', `%${city}%`);
        if (province) query = query.where('lawyer_profiles.service_province', 'ilike', `%${province}%`);
        if (specialization) query = query.where('lawyer_profiles.specialization', 'ilike', `%${specialization}%`);

        const lawyers = await query;
        res.json({ lawyers });
    } catch (err) { next(err); }
});

// GET /lawyers/pending — pending verification queue (admin)
router.get('/pending', async (req, res, next) => {
    try {
        const lawyers = await db('lawyer_profiles')
            .where({ 'lawyer_profiles.tenant_id': req.tenantId, 'lawyer_profiles.verification_status': 'pending' })
            .join('users', 'lawyer_profiles.user_id', 'users.id')
            .select('lawyer_profiles.*', 'users.full_name', 'users.email', 'users.created_at as registered_at')
            .orderBy('users.created_at', 'asc');
        res.json({ lawyers });
    } catch (err) { next(err); }
});

// GET /lawyers/:id — lawyer profile
router.get('/:id', async (req, res, next) => {
    try {
        const lawyer = await db('lawyer_profiles')
            .where({ 'lawyer_profiles.user_id': req.params.id })
            .join('users', 'lawyer_profiles.user_id', 'users.id')
            .select('lawyer_profiles.*', 'users.full_name', 'users.email', 'users.phone')
            .first();
        if (!lawyer) return res.status(404).json({ error: 'Lawyer not found' });

        const serviceAreas = await db('lawyer_service_areas').where({ lawyer_id: req.params.id });
        res.json({ lawyer: { ...lawyer, service_areas: serviceAreas } });
    } catch (err) { next(err); }
});

// PATCH /lawyers/:id/verify — approve or reject (admin)
router.patch('/:id/verify', async (req, res, next) => {
    try {
        const { action } = req.body; // 'approve' | 'reject'
        if (!['approve', 'reject'].includes(action)) return res.status(400).json({ error: 'action must be approve or reject' });

        const status = action === 'approve' ? 'verified' : 'rejected';
        const [updated] = await db('lawyer_profiles')
            .where({ user_id: req.params.id })
            .update({ verification_status: status, verified_by: req.userId, verified_at: db.fn.now() })
            .returning('*');

        if (!updated) return res.status(404).json({ error: 'Lawyer not found' });

        // Also mark user as verified if approved
        if (action === 'approve') {
            await db('users').where({ id: req.params.id }).update({ is_verified: true, updated_at: db.fn.now() });
        }

        res.json({ lawyer: updated });
    } catch (err) { next(err); }
});

// PATCH /lawyers/:id — update own profile
router.patch('/:id', async (req, res, next) => {
    try {
        const { bio, specialization, experience_years, service_city, service_district, service_province, max_radius_km } = req.body;
        const [updated] = await db('lawyer_profiles')
            .where({ user_id: req.params.id })
            .update({ bio, specialization, experience_years, service_city, service_district, service_province, max_radius_km })
            .returning('*');
        if (!updated) return res.status(404).json({ error: 'Lawyer profile not found' });
        res.json({ lawyer: updated });
    } catch (err) { next(err); }
});

// GET /lawyers/:id/cases — lawyer's assigned cases
router.get('/:id/cases', async (req, res, next) => {
    try {
        const cases = await db('cases')
            .where({ assigned_lawyer: req.params.id, tenant_id: req.tenantId })
            .join('users as submitter', 'cases.submitted_by', 'submitter.id')
            .select('cases.*', 'submitter.full_name as submitter_name')
            .orderBy('cases.submitted_at', 'desc');
        res.json({ cases });
    } catch (err) { next(err); }
});

// POST /lawyers/:id/service-areas
router.post('/:id/service-areas', async (req, res, next) => {
    try {
        const { city, district, province, is_primary } = req.body;
        if (!city || !province) return res.status(400).json({ error: 'city and province are required' });
        const [area] = await db('lawyer_service_areas').insert({
            lawyer_id: req.params.id,
            tenant_id: req.tenantId,
            city, district, province,
            is_primary: is_primary || false,
        }).returning('*');
        res.status(201).json({ area });
    } catch (err) { next(err); }
});

// GET /lawyers/:id/service-areas
router.get('/:id/service-areas', async (req, res, next) => {
    try {
        const areas = await db('lawyer_service_areas').where({ lawyer_id: req.params.id });
        res.json({ areas });
    } catch (err) { next(err); }
});

module.exports = router;
