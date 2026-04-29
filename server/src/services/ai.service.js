/**
 * AI Legal Assistant Service
 * Future-based: Case analysis, lawyer matching, legal advice
 * Uses rule-based AI (no external API key needed) + ready for OpenAI integration
 */
const logger = require('../utils/logger');

// ── Legal Categories & Keywords ───────────────────────────────────────────────
const LEGAL_CATEGORIES = {
  Criminal: {
    keywords: ['murder', 'theft', 'robbery', 'assault', 'fraud', 'drug', 'arrest', 'police', 'FIR', 'bail', 'qatl', 'chor', 'dakait', 'giraftari'],
    urgency: 'high',
    description: 'Criminal law matters including FIR, bail, and criminal defense',
  },
  Family: {
    keywords: ['divorce', 'custody', 'marriage', 'khula', 'talaq', 'inheritance', 'nikah', 'mehr', 'child', 'maintenance', 'wirasat'],
    urgency: 'medium',
    description: 'Family law including divorce, custody, and inheritance',
  },
  Civil: {
    keywords: ['property', 'land', 'contract', 'dispute', 'money', 'debt', 'zameen', 'makaan', 'kiraya', 'rent', 'agreement'],
    urgency: 'medium',
    description: 'Civil disputes including property, contracts, and debt recovery',
  },
  Corporate: {
    keywords: ['business', 'company', 'partnership', 'tax', 'registration', 'license', 'trademark', 'copyright', 'karoba'],
    urgency: 'low',
    description: 'Business and corporate legal matters',
  },
  Labor: {
    keywords: ['job', 'employment', 'salary', 'termination', 'workplace', 'naukri', 'mazdoor', 'worker', 'wages', 'EOBI'],
    urgency: 'medium',
    description: 'Employment and labor law disputes',
  },
  Constitutional: {
    keywords: ['rights', 'fundamental', 'government', 'court', 'petition', 'writ', 'habeas corpus', 'haqooq', 'adalat'],
    urgency: 'high',
    description: 'Constitutional rights and writ petitions',
  },
};

// ── Priority Detection ────────────────────────────────────────────────────────
const PRIORITY_KEYWORDS = {
  critical: ['murder', 'death', 'arrested', 'jail', 'emergency', 'urgent', 'giraftari', 'qatl'],
  high: ['assault', 'fraud', 'eviction', 'bail', 'custody', 'FIR'],
  medium: ['dispute', 'contract', 'divorce', 'property'],
  low: ['advice', 'consultation', 'information', 'query'],
};

/**
 * Analyze a legal case using AI (rule-based + ready for LLM)
 */
async function analyzeCaseWithAI(caseData) {
  try {
    const { title = '', description = '', category } = caseData;
    const text = `${title} ${description}`.toLowerCase();

    // Detect category if not provided
    const detectedCategory = category || detectCategory(text);

    // Detect priority
    const priority = detectPriority(text);

    // Generate legal advice
    const advice = generateLegalAdvice(detectedCategory, text);

    // Suggest next steps
    const nextSteps = suggestNextSteps(detectedCategory, priority);

    // Estimate timeline
    const timeline = estimateTimeline(detectedCategory, priority);

    // Risk assessment
    const riskLevel = assessRisk(text, priority);

    return {
      success: true,
      analysis: {
        detectedCategory,
        priority,
        riskLevel,
        advice,
        nextSteps,
        timeline,
        confidence: calculateConfidence(text, detectedCategory),
        aiPowered: true,
        analyzedAt: new Date().toISOString(),
      },
    };
  } catch (error) {
    logger.error('AI case analysis failed:', error);
    return { success: false, error: 'Analysis failed' };
  }
}

/**
 * Smart lawyer matching using AI scoring
 */
async function smartLawyerMatch(caseData, availableLawyers) {
  try {
    const { category, location_city, location_province, description = '' } = caseData;
    const text = description.toLowerCase();

    const scoredLawyers = availableLawyers.map((lawyer) => {
      let score = 0;
      const reasons = [];

      // Specialization match (40 points)
      if (lawyer.specialization === category) {
        score += 40;
        reasons.push('Specialization matches case category');
      } else if (isRelatedSpecialization(lawyer.specialization, category)) {
        score += 20;
        reasons.push('Related specialization');
      }

      // Location match (30 points)
      if (lawyer.service_city?.toLowerCase() === location_city?.toLowerCase()) {
        score += 30;
        reasons.push('Located in same city');
      } else if (lawyer.service_province?.toLowerCase() === location_province?.toLowerCase()) {
        score += 15;
        reasons.push('Located in same province');
      }

      // Experience (15 points)
      if (lawyer.experience_years >= 10) {
        score += 15;
        reasons.push('10+ years experience');
      } else if (lawyer.experience_years >= 5) {
        score += 10;
        reasons.push('5+ years experience');
      } else {
        score += 5;
      }

      // Rating (15 points)
      const rating = parseFloat(lawyer.rating) || 0;
      score += Math.round((rating / 5) * 15);
      if (rating >= 4.5) reasons.push('Highly rated lawyer');

      return {
        ...lawyer,
        aiScore: score,
        matchReasons: reasons,
        matchPercentage: Math.min(score, 100),
      };
    });

    // Sort by AI score
    scoredLawyers.sort((a, b) => b.aiScore - a.aiScore);

    return {
      success: true,
      rankedLawyers: scoredLawyers,
      topMatch: scoredLawyers[0] || null,
      totalMatched: scoredLawyers.length,
    };
  } catch (error) {
    logger.error('Smart lawyer matching failed:', error);
    return { success: false, error: 'Matching failed' };
  }
}

/**
 * Generate AI-powered case summary
 */
async function generateCaseSummary(caseData) {
  const { title, description, category, status, submitted_at } = caseData;

  const categoryInfo = LEGAL_CATEGORIES[category] || {};
  const daysSinceSubmission = Math.floor(
    (Date.now() - new Date(submitted_at).getTime()) / (1000 * 60 * 60 * 24)
  );

  return {
    summary: `This is a ${category || 'general'} law case titled "${title}". ${categoryInfo.description || ''}`,
    keyPoints: extractKeyPoints(description || ''),
    urgencyLevel: categoryInfo.urgency || 'medium',
    daysOpen: daysSinceSubmission,
    statusInsight: getStatusInsight(status, daysSinceSubmission),
  };
}

/**
 * Predict case outcome probability
 */
async function predictCaseOutcome(caseData, lawyerData) {
  const { category, priority, description = '' } = caseData;
  const text = description.toLowerCase();

  let successProbability = 50; // base
  const factors = [];

  // Lawyer experience factor
  if (lawyerData?.experience_years >= 10) {
    successProbability += 15;
    factors.push({ factor: 'Experienced lawyer', impact: '+15%' });
  }

  // Lawyer rating factor
  const rating = parseFloat(lawyerData?.rating) || 0;
  if (rating >= 4.5) {
    successProbability += 10;
    factors.push({ factor: 'Highly rated lawyer', impact: '+10%' });
  }

  // Category-based adjustment
  const categoryBonus = { Criminal: -5, Family: 5, Civil: 10, Corporate: 15, Labor: 5 };
  const bonus = categoryBonus[category] || 0;
  successProbability += bonus;
  if (bonus !== 0) factors.push({ factor: `${category} case type`, impact: `${bonus > 0 ? '+' : ''}${bonus}%` });

  // Evidence keywords
  if (text.includes('evidence') || text.includes('witness') || text.includes('document')) {
    successProbability += 10;
    factors.push({ factor: 'Evidence/witnesses mentioned', impact: '+10%' });
  }

  successProbability = Math.max(10, Math.min(90, successProbability));

  return {
    successProbability,
    confidence: 'moderate',
    factors,
    disclaimer: 'This is an AI estimate only. Actual outcomes depend on many legal factors.',
  };
}

// ── Helper Functions ──────────────────────────────────────────────────────────

function detectCategory(text) {
  let bestMatch = 'Civil';
  let bestScore = 0;

  for (const [category, data] of Object.entries(LEGAL_CATEGORIES)) {
    const score = data.keywords.filter((kw) => text.includes(kw)).length;
    if (score > bestScore) {
      bestScore = score;
      bestMatch = category;
    }
  }
  return bestMatch;
}

function detectPriority(text) {
  for (const [priority, keywords] of Object.entries(PRIORITY_KEYWORDS)) {
    if (keywords.some((kw) => text.includes(kw))) return priority;
  }
  return 'medium';
}

function generateLegalAdvice(category, text) {
  const advice = {
    Criminal: [
      'Immediately contact a criminal defense lawyer',
      'Do not make any statements to police without legal counsel',
      'Document all evidence and witness information',
      'Apply for bail if applicable',
    ],
    Family: [
      'Gather all relevant documents (nikah nama, property records)',
      'Consider mediation before court proceedings',
      'Document all communications with the other party',
      'Consult a family law specialist',
    ],
    Civil: [
      'Collect all contracts, agreements, and correspondence',
      'Send a legal notice before filing a case',
      'Calculate exact damages or claims',
      'Consider alternative dispute resolution',
    ],
    Corporate: [
      'Review all business agreements and registrations',
      'Consult a corporate lawyer for compliance',
      'Document all business transactions',
      'Check regulatory requirements',
    ],
    Labor: [
      'Document all employment records and communications',
      'File a complaint with NIRC or Labor Court',
      'Gather evidence of workplace violations',
      'Calculate dues including EOBI and gratuity',
    ],
  };

  return advice[category] || advice.Civil;
}

function suggestNextSteps(category, priority) {
  const steps = ['Submit your case with complete details', 'Wait for lawyer assignment'];

  if (priority === 'critical' || priority === 'high') {
    steps.unshift('⚠️ Seek immediate legal consultation');
  }

  steps.push('Prepare all relevant documents', 'Attend scheduled hearings', 'Follow lawyer instructions');

  return steps;
}

function estimateTimeline(category, priority) {
  const timelines = {
    Criminal: { min: '2 weeks', max: '2 years', note: 'Depends on bail, trial complexity' },
    Family: { min: '3 months', max: '3 years', note: 'Mediation can reduce timeline' },
    Civil: { min: '6 months', max: '5 years', note: 'Settlement can speed up resolution' },
    Corporate: { min: '1 month', max: '2 years', note: 'Depends on regulatory complexity' },
    Labor: { min: '2 months', max: '1 year', note: 'NIRC cases typically faster' },
  };

  return timelines[category] || { min: '3 months', max: '2 years', note: 'Varies by case complexity' };
}

function assessRisk(text, priority) {
  const riskMap = { critical: 'Very High', high: 'High', medium: 'Medium', low: 'Low' };
  return riskMap[priority] || 'Medium';
}

function calculateConfidence(text, category) {
  const keywords = LEGAL_CATEGORIES[category]?.keywords || [];
  const matches = keywords.filter((kw) => text.includes(kw)).length;
  if (matches >= 3) return 'High';
  if (matches >= 1) return 'Medium';
  return 'Low';
}

function isRelatedSpecialization(lawyerSpec, caseCategory) {
  const related = {
    Criminal: ['Constitutional'],
    Family: ['Civil'],
    Civil: ['Corporate', 'Labor'],
    Corporate: ['Civil', 'Labor'],
    Labor: ['Civil', 'Corporate'],
  };
  return related[caseCategory]?.includes(lawyerSpec) || false;
}

function extractKeyPoints(description) {
  const sentences = description.split(/[.!?]/).filter((s) => s.trim().length > 20);
  return sentences.slice(0, 3).map((s) => s.trim());
}

function getStatusInsight(status, daysOpen) {
  const insights = {
    submitted: daysOpen > 3 ? 'Awaiting review — follow up recommended' : 'Recently submitted, under review soon',
    under_review: 'Being reviewed by admin team',
    assigned: 'Lawyer assigned — expect contact soon',
    in_progress: `Active case — ${daysOpen} days in progress`,
    resolved: 'Case successfully resolved',
    closed: 'Case closed',
    rejected: 'Case rejected — consider resubmitting with more details',
  };
  return insights[status] || 'Status unknown';
}

module.exports = {
  analyzeCaseWithAI,
  smartLawyerMatch,
  generateCaseSummary,
  predictCaseOutcome,
};
