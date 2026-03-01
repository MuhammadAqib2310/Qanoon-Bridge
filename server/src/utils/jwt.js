const jwt = require('jsonwebtoken');
const env = require('../config/env');

const generateAccessToken = (payload) => {
    return jwt.sign(payload, env.jwt.secret, { expiresIn: env.jwt.expiresIn });
};

const generateRefreshToken = (payload) => {
    return jwt.sign(payload, env.jwt.refreshSecret, { expiresIn: env.jwt.refreshExpiresIn });
};

const verifyAccessToken = (token) => {
    try {
        return jwt.verify(token, env.jwt.secret);
    } catch (error) {
        throw new Error('Invalid or expired access token');
    }
};

const verifyRefreshToken = (token) => {
    try {
        return jwt.verify(token, env.jwt.refreshSecret);
    } catch (error) {
        throw new Error('Invalid or expired refresh token');
    }
};

module.exports = {
    generateAccessToken,
    generateRefreshToken,
    verifyAccessToken,
    verifyRefreshToken,
};
