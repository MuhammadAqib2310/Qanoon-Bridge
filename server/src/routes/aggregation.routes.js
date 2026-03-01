const express = require('express');
const router = express.Router();
const authMiddleware = require('../middleware/auth');
const tenantResolver = require('../middleware/tenantResolver');

router.use(authMiddleware);
router.use(tenantResolver);

// Placeholder routes
router.post('/', (req, res) => res.json({ message: 'Create aggregation - TODO' }));
router.get('/', (req, res) => res.json({ message: 'List aggregations - TODO' }));
router.patch('/:id/cases', (req, res) => res.json({ message: 'Add/remove cases - TODO' }));

module.exports = router;
