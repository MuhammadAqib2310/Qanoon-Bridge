const authService = require('../services/auth.service');

class AuthController {
    async register(req, res, next) {
        try {
            const user = await authService.register(req.body);
            res.status(201).json({ message: 'User registered successfully', user });
        } catch (error) {
            next(error);
        }
    }

    async login(req, res, next) {
        try {
            const { email, password } = req.body;
            const ipAddress = req.ip || req.connection.remoteAddress || 'unknown';
            const result = await authService.login(email, password, ipAddress);
            res.json(result);
        } catch (error) {
            next(error);
        }
    }

    async refreshToken(req, res, next) {
        try {
            const { refreshToken } = req.body;
            const result = await authService.refreshToken(refreshToken);
            res.json(result);
        } catch (error) {
            next(error);
        }
    }

    async getCurrentUser(req, res, next) {
        try {
            const user = await authService.getCurrentUser(req.userId);
            res.json({ user });
        } catch (error) {
            next(error);
        }
    }

    async forgotPassword(req, res, next) {
        try {
            // TODO: Implement forgot password logic
            res.json({ message: 'Password reset email sent' });
        } catch (error) {
            next(error);
        }
    }

    async resetPassword(req, res, next) {
        try {
            // TODO: Implement reset password logic
            res.json({ message: 'Password reset successfully' });
        } catch (error) {
            next(error);
        }
    }
}

module.exports = new AuthController();
