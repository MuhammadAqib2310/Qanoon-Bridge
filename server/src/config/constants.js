module.exports = {
    // User roles
    ROLES: {
        SUPER_ADMIN: 'super_admin',
        ADMIN: 'admin',
        LAWYER: 'lawyer',
        CITIZEN: 'citizen',
    },

    // Case statuses
    CASE_STATUS: {
        SUBMITTED: 'submitted',
        UNDER_REVIEW: 'under_review',
        VALIDATED: 'validated',
        ASSIGNED: 'assigned',
        IN_PROGRESS: 'in_progress',
        AGGREGATED: 'aggregated',
        RESOLVED: 'resolved',
        CLOSED: 'closed',
        REJECTED: 'rejected',
    },

    // Case categories
    CASE_CATEGORIES: [
        'fraud',
        'cybercrime',
        'harassment',
        'labour',
        'family',
        'property',
        'criminal',
        'civil',
        'consumer',
        'tax',
        'environmental',
        'other',
    ],

    // Case priorities
    CASE_PRIORITIES: ['low', 'medium', 'high', 'critical'],

    // Tenant plans
    TENANT_PLANS: ['free', 'basic', 'premium'],

    // Tenant statuses
    TENANT_STATUS: ['active', 'suspended', 'trial'],

    // Lawyer verification statuses
    VERIFICATION_STATUS: ['pending', 'verified', 'rejected'],

    // Notification types
    NOTIFICATION_TYPES: ['info', 'success', 'warning', 'error'],

    // Pakistan provinces
    PROVINCES: [
        'Punjab',
        'Sindh',
        'Khyber Pakhtunkhwa',
        'Balochistan',
        'Islamabad Capital Territory',
        'Azad Jammu & Kashmir',
        'Gilgit-Baltistan',
    ],

    // Pagination defaults
    PAGINATION: {
        DEFAULT_PAGE: 1,
        DEFAULT_LIMIT: 20,
        MAX_LIMIT: 100,
    },
};
