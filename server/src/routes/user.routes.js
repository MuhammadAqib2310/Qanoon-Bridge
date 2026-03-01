const express = require('express');
const router = express.Router();
const authMiddleware = require('../middleware/auth');
const tenantResolver = require('../middleware/tenantResolver');

router.use(authMiddleware);
router.use(tenantResolver);

// Placeholder routes
router.get('/', (req, res) => res.json({ message: 'List users - TODO' }));
router.get('/:id', (req, res) => res.json({ message: 'Get user details - TODO' }));
router.patch('/:id/status', (req, res) => res.json({ message: 'Update user status - TODO' }));
router.patch('/:id/role', (req, res) => res.json({ message: 'Change user role - TODO' }));

module.exports = router;
