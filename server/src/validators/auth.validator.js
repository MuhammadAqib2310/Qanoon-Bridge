const Joi = require('joi');

const registerSchema = Joi.object({
    email: Joi.string().email().required(),
    password: Joi.string().min(8).required(),
    full_name: Joi.string().min(2).max(100).required(),
    phone: Joi.string().pattern(/^\+?[0-9]{10,15}$/),
    cnic: Joi.string().pattern(/^[0-9]{13}$/),
    role: Joi.string().valid('citizen', 'lawyer').required(),
    // Lawyer-specific fields
    bar_license_no: Joi.when('role', { is: 'lawyer', then: Joi.string().required() }),
    specialization: Joi.when('role', { is: 'lawyer', then: Joi.string().required() }),
    experience_years: Joi.when('role', { is: 'lawyer', then: Joi.number().min(0) }),
    bio: Joi.when('role', { is: 'lawyer', then: Joi.string().max(1000) }),
    service_city: Joi.when('role', { is: 'lawyer', then: Joi.string().required() }),
    service_district: Joi.when('role', { is: 'lawyer', then: Joi.string().required() }),
    service_province: Joi.when('role', { is: 'lawyer', then: Joi.string().required() }),
});

const loginSchema = Joi.object({
    email: Joi.string().email().required(),
    password: Joi.string().required(),
});

const refreshTokenSchema = Joi.object({
    refreshToken: Joi.string().required(),
});

const forgotPasswordSchema = Joi.object({
    email: Joi.string().email().required(),
});

const resetPasswordSchema = Joi.object({
    token: Joi.string().required(),
    newPassword: Joi.string().min(8).required(),
});

module.exports = {
    registerSchema,
    loginSchema,
    refreshTokenSchema,
    forgotPasswordSchema,
    resetPasswordSchema,
};
