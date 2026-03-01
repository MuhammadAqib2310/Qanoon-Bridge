const express = require('express');
const router = express.Router();
const authMiddleware = require('../middleware/auth');
const tenantResolver = require('../middleware/tenantResolver');

router.use(authMiddleware);
router.use(tenantResolver);

// Placeholder routes
router.get('/nearby-lawyers', (req, res) => res.json({ message: 'Get nearby lawyers - TODO' }));
router.get('/suggest/:caseId', (req, res) => res.json({ message: 'Suggest lawyers for case - TODO' }));
router.get('/zones', (req, res) => res.json({ message: 'Get geographic zones - TODO' }));
router.get('/coverage', (req, res) => res.json({ message: 'Get coverage map - TODO' }));

module.exports = router;
