/**
 * AI Legal Assistant Routes
 * Future-based endpoints for AI-powered features
 */
const express = require('express');
const router = express.Router();
const authenticate = require('../middleware/auth');
const {
  analyzeCaseWithAI,
  smartLawyerMatch,
  generateCaseSummary,
  predictCaseOutcome,
} = require('../services/ai.service');
const db = require('../config/db');

/**
 * POST /api/v1/ai/analyze-case
 * Analyze a case with AI and get legal advice
 */
router.post('/analyze-case', authenticate, async (req, res) => {
  try {
    const { title, description, category, caseId } = req.body;

    let caseData = { title, description, category };

    // If caseId provided, fetch from DB
    if (caseId) {
      const existing = await db('cases')
        .where({ id: caseId, tenant_id: req.user.tenantId })
        .first();
      if (existing) caseData = existing;
    }

    const result = await analyzeCaseWithAI(caseData);
    res.json(result);
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

/**
 * POST /api/v1/ai/match-lawyers
 * Get AI-ranked lawyer recommendations for a case
 */
router.post('/match-lawyers', authenticate, async (req, res) => {
  try {
    const { caseId, category, location_city, location_province, description } = req.body;

    let caseData = { category, location_city, location_province, description };

    if (caseId) {
      const existing = await db('cases')
        .where({ id: caseId, tenant_id: req.user.tenantId })
        .first();
      if (existing) caseData = existing;
    }

    // Fetch verified lawyers
    const lawyers = await db('lawyer_profiles as lp')
      .join('users as u', 'u.id', 'lp.user_id')
      .where('lp.verification_status', 'verified')
      .where('lp.tenant_id', req.user.tenantId)
      .select(
        'lp.user_id',
        'u.full_name',
        'lp.specialization',
        'lp.experience_years',
        'lp.service_city',
        'lp.service_province',
        'lp.rating',
        'lp.cases_handled',
        'lp.max_radius_km'
      );

    const result = await smartLawyerMatch(caseData, lawyers);
    res.json(result);
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

/**
 * GET /api/v1/ai/case-summary/:caseId
 * Get AI-generated summary for a case
 */
router.get('/case-summary/:caseId', authenticate, async (req, res) => {
  try {
    const caseData = await db('cases')
      .where({ id: req.params.caseId, tenant_id: req.user.tenantId })
      .first();

    if (!caseData) return res.status(404).json({ error: 'Case not found' });

    const summary = await generateCaseSummary(caseData);
    res.json({ success: true, summary });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

/**
 * GET /api/v1/ai/predict-outcome/:caseId
 * Predict case outcome probability
 */
router.get('/predict-outcome/:caseId', authenticate, async (req, res) => {
  try {
    const caseData = await db('cases')
      .where({ id: req.params.caseId, tenant_id: req.user.tenantId })
      .first();

    if (!caseData) return res.status(404).json({ error: 'Case not found' });

    let lawyerData = null;
    if (caseData.assigned_lawyer) {
      lawyerData = await db('lawyer_profiles').where({ user_id: caseData.assigned_lawyer }).first();
    }

    const prediction = await predictCaseOutcome(caseData, lawyerData);
    res.json({ success: true, prediction });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

/**
 * GET /api/v1/ai/legal-tips/:category
 * Get AI legal tips for a category
 */
router.get('/legal-tips/:category', authenticate, async (req, res) => {
  try {
    const { category } = req.params;
    const tips = {
      Criminal: [
        'Always exercise your right to remain silent until a lawyer is present',
        'Keep copies of all FIR documents and police reports',
        'Note down names and badge numbers of all officers involved',
        'Contact a lawyer within 24 hours of arrest',
      ],
      Family: [
        'Keep all nikah nama and marriage documents safe',
        'Document all financial transactions during marriage',
        'Mediation is often faster and less expensive than court',
        'Children\'s welfare is the primary consideration in custody cases',
      ],
      Civil: [
        'Always get agreements in writing',
        'Send a legal notice before filing a civil suit',
        'Keep all receipts, invoices, and correspondence',
        'Limitation period for civil cases is typically 3 years',
      ],
      Corporate: [
        'Register your business properly with SECP',
        'Keep separate business and personal accounts',
        'Document all business decisions in writing',
        'Consult a lawyer before signing major contracts',
      ],
      Labor: [
        'Keep copies of your employment contract and salary slips',
        'Document any workplace harassment or violations',
        'You have the right to file a complaint with NIRC',
        'Gratuity is mandatory after 5 years of service',
      ],
    };

    res.json({
      success: true,
      category,
      tips: tips[category] || ['Consult a qualified lawyer for specific legal advice'],
    });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

module.exports = router;
