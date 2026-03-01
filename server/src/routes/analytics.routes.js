const express = require('express');
const router = express.Router();
const authMiddleware = require('../middleware/auth');
const tenantResolver = require('../middleware/tenantResolver');

router.use(authMiddleware);
router.use(tenantResolver);

// Placeholder routes
router.get('/dashboard', (req, res) => res.json({ message: 'Dashboard stats - TODO' }));
router.get('/cases', (req, res) => res.json({ message: 'Case analytics - TODO' }));
router.get('/platform', (req, res) => res.json({ message: 'Platform analytics - TODO' }));

module.exports = router;
