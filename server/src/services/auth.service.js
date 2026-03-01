const db = require('../config/db');
const { hashPassword, comparePassword } = require('../utils/hash');
const { generateAccessToken, generateRefreshToken, verifyRefreshToken } = require('../utils/jwt');

class AuthService {
    async register(userData) {
        const { email, password, full_name, phone, cnic, role, ...lawyerData } = userData;

        // Check if user already exists
        const existingUser = await db('users').where({ email }).first();
        if (existingUser) {
            throw new Error('User with this email already exists');
        }

        // Get default tenant
        const tenant = await db('tenants').where({ slug: 'default' }).first();
        if (!tenant) {
            throw new Error('Default tenant not found');
        }

        // Get role
        const roleRecord = await db('roles').where({ name: role }).first();
        if (!roleRecord) {
            throw new Error('Invalid role');
        }

        // Hash password
        const password_hash = await hashPassword(password);

        // Create user
        const [user] = await db('users')
            .insert({
                tenant_id: tenant.id,
                email,
                password_hash,
                full_name,
                phone,
                cnic,
                role_id: roleRecord.id,
                is_verified: role === 'citizen', // Citizens auto-verified, lawyers need admin approval
            })
            .returning('*');

        // If lawyer, create lawyer profile
        if (role === 'lawyer') {
            await db('lawyer_profiles').insert({
                user_id: user.id,
                tenant_id: tenant.id,
                bar_license_no: lawyerData.bar_license_no,
                specialization: lawyerData.specialization,
                experience_years: lawyerData.experience_years || 0,
                bio: lawyerData.bio,
                service_city: lawyerData.service_city,
                service_district: lawyerData.service_district,
                service_province: lawyerData.service_province,
                verification_status: 'pending',
            });
        }

        return { id: user.id, email: user.email, full_name: user.full_name, role };
    }

    async login(email, password) {
        // Find user
        const user = await db('users').where({ email }).first();
        if (!user) {
            throw new Error('Invalid credentials');
        }

        // Check password
        const isPasswordValid = await comparePassword(password, user.password_hash);
        if (!isPasswordValid) {
            throw new Error('Invalid credentials');
        }

        // Check if user is active
        if (!user.is_active) {
            throw new Error('Account is inactive');
        }

        // Get role name
        const role = await db('roles').where({ id: user.role_id }).first();

        // Generate tokens
        const accessToken = generateAccessToken({
            userId: user.id,
            tenantId: user.tenant_id,
            roleId: user.role_id,
            roleName: role.name,
        });

        const refreshToken = generateRefreshToken({
            userId: user.id,
            tenantId: user.tenant_id,
        });

        // Update last login
        await db('users').where({ id: user.id }).update({ last_login: db.fn.now() });

        return {
            accessToken,
            refreshToken,
            user: {
                id: user.id,
                email: user.email,
                full_name: user.full_name,
                role: role.name,
                is_verified: user.is_verified,
            },
        };
    }

    async refreshToken(refreshToken) {
        const decoded = verifyRefreshToken(refreshToken);

        const user = await db('users').where({ id: decoded.userId }).first();
        if (!user || !user.is_active) {
            throw new Error('Invalid refresh token');
        }

        const role = await db('roles').where({ id: user.role_id }).first();

        const accessToken = generateAccessToken({
            userId: user.id,
            tenantId: user.tenant_id,
            roleId: user.role_id,
            roleName: role.name,
        });

        return { accessToken };
    }

    async getCurrentUser(userId) {
        const user = await db('users')
            .where({ 'users.id': userId })
            .join('roles', 'users.role_id', 'roles.id')
            .select('users.id', 'users.email', 'users.full_name', 'users.phone', 'users.cnic', 'users.avatar_url', 'users.is_verified', 'roles.name as role')
            .first();

        if (!user) {
            throw new Error('User not found');
        }

        // If lawyer, get profile
        if (user.role === 'lawyer') {
            const lawyerProfile = await db('lawyer_profiles').where({ user_id: userId }).first();
            user.lawyer_profile = lawyerProfile;
        }

        return user;
    }
}

module.exports = new AuthService();
