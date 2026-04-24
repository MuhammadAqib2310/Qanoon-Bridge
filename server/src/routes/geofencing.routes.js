const express = require('express');
const router = express.Router();
const authMiddleware = require('../middleware/auth');
const tenantResolver = require('../middleware/tenantResolver');
const db = require('../config/db');

router.use(authMiddleware);
router.use(tenantResolver);

// Haversine distance formula (km)
function haversineDistance(lat1, lon1, lat2, lon2) {
    const R = 6371;
    const dLat = (lat2 - lat1) * Math.PI / 180;
    const dLon = (lon2 - lon1) * Math.PI / 180;
    const a = Math.sin(dLat / 2) ** 2 +
        Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) * Math.sin(dLon / 2) ** 2;
    return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

// GET /geofencing/nearby-lawyers?latitude=&longitude=&radius_km=&specialization=
router.get('/nearby-lawyers', async (req, res, next) => {
    try {
        const { latitude, longitude, radius_km = 50, specialization } = req.query;

        if (!latitude || !longitude) {
            // Fallback: return all verified lawyers if no coords
            let query = db('lawyer_profiles')
                .where({ 'lawyer_profiles.tenant_id': req.tenantId, 'lawyer_profiles.verification_status': 'verified' })
                .join('users', 'lawyer_profiles.user_id', 'users.id')
                .select('lawyer_profiles.*', 'users.full_name', 'users.email', 'users.phone')
                .limit(20);
            if (specialization) query = query.where('lawyer_profiles.specialization', 'ilike', `%${specialization}%`);
            const lawyers = await query;
            return res.json({ lawyers });
        }

        const lat = parseFloat(latitude);
        const lon = parseFloat(longitude);
        const radius = parseFloat(radius_km);

        // Get all verified lawyers with coordinates
        let query = db('lawyer_profiles')
            .where({ 'lawyer_profiles.tenant_id': req.tenantId, 'lawyer_profiles.verification_status': 'verified' })
            .join('users', 'lawyer_profiles.user_id', 'users.id')
            .select('lawyer_profiles.*', 'users.full_name', 'users.email', 'users.phone');

        if (specialization) query = query.where('lawyer_profiles.specialization', 'ilike', `%${specialization}%`);

        const allLawyers = await query;

        // Filter by distance
        const nearby = allLawyers
            .filter(l => {
                if (!l.office_latitude || !l.office_longitude) return true; // include if no coords set
                const dist = haversineDistance(lat, lon, parseFloat(l.office_latitude), parseFloat(l.office_longitude));
                l.distance_km = Math.round(dist * 10) / 10;
                return dist <= Math.min(radius, l.max_radius_km || 50);
            })
            .sort((a, b) => (a.distance_km || 999) - (b.distance_km || 999))
            .slice(0, 20);

        res.json({ lawyers: nearby });
    } catch (err) { next(err); }
});

// GET /geofencing/zones — list geographic zones
router.get('/zones', async (req, res, next) => {
    try {
        const { province, city } = req.query;
        let query = db('geographic_zones').orderBy('province').orderBy('city');
        if (province) query = query.where('province', 'ilike', `%${province}%`);
        if (city) query = query.where('city', 'ilike', `%${city}%`);
        const zones = await query;
        res.json({ zones });
    } catch (err) { next(err); }
});

// GET /geofencing/suggest/:caseId — suggest lawyers for a case
router.get('/suggest/:caseId', async (req, res, next) => {
    try {
        const caseItem = await db('cases').where({ id: req.params.caseId }).first();
        if (!caseItem) return res.status(404).json({ error: 'Case not found' });

        const lawyers = await db('lawyer_profiles')
            .where({
                'lawyer_profiles.tenant_id': req.tenantId,
                'lawyer_profiles.verification_status': 'verified',
            })
            .where(function () {
                if (caseItem.location_city) this.where('service_city', 'ilike', `%${caseItem.location_city}%`);
                else if (caseItem.location_province) this.where('service_province', 'ilike', `%${caseItem.location_province}%`);
            })
            .join('users', 'lawyer_profiles.user_id', 'users.id')
            .select('lawyer_profiles.*', 'users.full_name', 'users.email')
            .limit(5);

        res.json({ lawyers });
    } catch (err) { next(err); }
});

module.exports = router;
