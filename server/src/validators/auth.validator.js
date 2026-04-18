const Joi = require('joi');

// Strong password requirements for production
const passwordSchema = Joi.string()
    .min(8)
    .max(128)
    .pattern(new RegExp('^(?=.*[a-z])(?=.*[A-Z])(?=.*[0-9])(?=.*[!@#\$%\^&\*])'))
    .required()
    .messages({
        'string.pattern.base': 'Password must contain at least one lowercase letter, one uppercase letter, one number, and one special character (!@#$%^&*)',
        'string.min': 'Password must be at least 8 characters long',
        'string.max': 'Password must not exceed 128 characters'
    });

const registerSchema = Joi.object({
    email: Joi.string().email().required().messages({
        'string.email': 'Please provide a valid email address'
    }),
    password: passwordSchema,
    full_name: Joi.string().min(2).max(100).required().messages({
        'string.min': 'Full name must be at least 2 characters',
        'string.max': 'Full name must not exceed 100 characters'
    }),
    phone: Joi.string().pattern(/^\+92[0-9]{10}$/).required().messages({
        'string.pattern.base': 'Phone number must be in Pakistani format (+92xxxxxxxxxx)'
    }),
    cnic: Joi.string().pattern(/^[0-9]{5}-[0-9]{7}-[0-9]{1}$/).required().messages({
        'string.pattern.base': 'CNIC must be in format: 12345-1234567-1'
    }),
    role: Joi.string().valid('citizen', 'lawyer').required(),
    // Lawyer-specific fields
    bar_license_no: Joi.when('role', { 
        is: 'lawyer', 
        then: Joi.string().required().messages({
            'any.required': 'Bar license number is required for lawyers'
        })
    }),
    specialization: Joi.when('role', { 
        is: 'lawyer', 
        then: Joi.string().required().messages({
            'any.required': 'Specialization is required for lawyers'
        })
    }),
    experience_years: Joi.when('role', { 
        is: 'lawyer', 
        then: Joi.number().min(0).max(50).messages({
            'number.min': 'Experience years cannot be negative',
            'number.max': 'Experience years cannot exceed 50'
        })
    }),
    bio: Joi.when('role', { 
        is: 'lawyer', 
        then: Joi.string().max(1000).messages({
            'string.max': 'Bio must not exceed 1000 characters'
        })
    }),
    service_city: Joi.when('role', { 
        is: 'lawyer', 
        then: Joi.string().required().messages({
            'any.required': 'Service city is required for lawyers'
        })
    }),
    service_district: Joi.when('role', { 
        is: 'lawyer', 
        then: Joi.string().required().messages({
            'any.required': 'Service district is required for lawyers'
        })
    }),
    service_province: Joi.when('role', { 
        is: 'lawyer', 
        then: Joi.string().required().messages({
            'any.required': 'Service province is required for lawyers'
        })
    }),
});

const loginSchema = Joi.object({
    email: Joi.string().email().required().messages({
        'string.email': 'Please provide a valid email address'
    }),
    password: Joi.string().required().messages({
        'any.required': 'Password is required'
    }),
});

const refreshTokenSchema = Joi.object({
    refreshToken: Joi.string().required().messages({
        'any.required': 'Refresh token is required'
    }),
});

const forgotPasswordSchema = Joi.object({
    email: Joi.string().email().required().messages({
        'string.email': 'Please provide a valid email address'
    }),
});

const resetPasswordSchema = Joi.object({
    token: Joi.string().required().messages({
        'any.required': 'Reset token is required'
    }),
    newPassword: passwordSchema,
});

module.exports = {
    registerSchema,
    loginSchema,
    refreshTokenSchema,
    forgotPasswordSchema,
    resetPasswordSchema,
};
