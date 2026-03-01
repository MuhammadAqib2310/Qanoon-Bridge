const express = require('express');
const router = express.Router();
const authMiddleware = require('../middleware/auth');
const tenantResolver = require('../middleware/tenantResolver');

router.use(authMiddleware);
router.use(tenantResolver);

// Placeholder routes
router.get('/', (req, res) => res.json({ message: 'List lawyers - TODO' }));
router.get('/pending', (req, res) => res.json({ message: 'Pending verification - TODO' }));
router.patch('/:id/verify', (req, res) => res.json({ message: 'Verify lawyer - TODO' }));
router.get('/:id/cases', (req, res) => res.json({ message: 'Lawyer cases - TODO' }));
router.post('/:id/service-areas', (req, res) => res.json({ message: 'Add service area - TODO' }));
router.get('/:id/service-areas', (req, res) => res.json({ message: 'Get service areas - TODO' }));

module.exports = router;
