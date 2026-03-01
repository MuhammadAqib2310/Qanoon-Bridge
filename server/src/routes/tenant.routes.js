const express = require('express');
const router = express.Router();
const authMiddleware = require('../middleware/auth');

router.use(authMiddleware);

// Placeholder routes
router.post('/', (req, res) => res.json({ message: 'Create tenant - TODO' }));
router.get('/', (req, res) => res.json({ message: 'List tenants - TODO' }));
router.get('/:id', (req, res) => res.json({ message: 'Get tenant details - TODO' }));
router.patch('/:id', (req, res) => res.json({ message: 'Update tenant - TODO' }));
router.patch('/:id/status', (req, res) => res.json({ message: 'Update tenant status - TODO' }));

module.exports = router;
