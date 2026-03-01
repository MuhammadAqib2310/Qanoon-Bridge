const express = require('express');
const router = express.Router();
const authMiddleware = require('../middleware/auth');
const tenantResolver = require('../middleware/tenantResolver');

// All case routes require authentication and tenant context
router.use(authMiddleware);
router.use(tenantResolver);

// Placeholder routes - to be implemented
router.post('/', (req, res) => res.json({ message: 'Create case - TODO' }));
router.get('/', (req, res) => res.json({ message: 'List cases - TODO' }));
router.get('/my', (req, res) => res.json({ message: 'My cases - TODO' }));
router.get('/:id', (req, res) => res.json({ message: 'Get case details - TODO' }));
router.patch('/:id/status', (req, res) => res.json({ message: 'Update case status - TODO' }));
router.patch('/:id/assign', (req, res) => res.json({ message: 'Assign lawyer - TODO' }));
router.post('/:id/comments', (req, res) => res.json({ message: 'Add comment - TODO' }));
router.post('/:id/documents', (req, res) => res.json({ message: 'Upload document - TODO' }));

module.exports = router;
