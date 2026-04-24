const db = require('../config/db');
const { hashPassword, comparePassword } = require('../utils/hash');
const { generateAccessToken, generateRefreshToken, verifyRefreshToken } = require('../utils/jwt');

class AuthService {
    async register(userData) {
        const { email, password, full_name, phone, cnic, role, ...lawyerData } = userData;

        // Check if user already exists in default tenant
        const tenant = await db('tenants').where({ slug: 'default' }).first();
        if (!tenant) {
            throw new Error('Default tenant not found. Please run database migrations first.');
        }

        const existingUser = await db('users').where({ email, tenant_id: tenant.id }).first();
        if (existingUser) {
            throw new Error('User with this email already exists');
        }

        // Get role
        const roleRecord = await db('roles').where({ name: role }).first();
        if (!roleRecord) {
            throw new Error('Invalid role');
        }

        // Hash password with higher cost for production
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
                is_verified: false, // All users need verification in production
                failed_login_attempts: 0,
                account_locked_until: null,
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

        // Log registration
        await db('audit_logs').insert({
            tenant_id: tenant.id,
            user_id: user.id,
            action: 'user_registered',
            resource_type: 'user',
            resource_id: user.id,
            new_values: { email, role },
            ip_address: 'system',
            created_at: db.fn.now(),
        });

        return { id: user.id, email: user.email, full_name: user.full_name, role };
    }

    async login(email, password, ipAddress = 'unknown') {
        // Find user
        const user = await db('users').where({ email }).first();
        if (!user) {
            // Log failed attempt
            await this.logFailedLogin(email, ipAddress, 'user_not_found');
            throw new Error('Invalid credentials');
        }

        // Check if account is locked
        if (user.account_locked_until && new Date(user.account_locked_until) > new Date()) {
            const lockTime = new Date(user.account_locked_until).toLocaleString();
            throw new Error(`Account is locked until ${lockTime}. Too many failed login attempts.`);
        }

        // Check password
        const isPasswordValid = await comparePassword(password, user.password_hash);
        if (!isPasswordValid) {
            await this.handleFailedLogin(user.id, ipAddress);
            throw new Error('Invalid credentials');
        }

        // Check if user is active
        if (!user.is_active) {
            await this.logFailedLogin(email, ipAddress, 'account_inactive');
            throw new Error('Account is inactive. Please contact support.');
        }

        // Check if user is verified
        // Super admin and admin bypass verification check
        const roleRecord2 = await db('roles').where({ id: user.role_id }).first();
        const bypassVerification = roleRecord2 && ['super_admin', 'admin'].includes(roleRecord2.name);
        if (!user.is_verified && !bypassVerification) {
            await this.logFailedLogin(email, ipAddress, 'account_not_verified');
            throw new Error('Account is not verified. Please contact your administrator.');
        }

        // Reset failed login attempts on successful login
        await db('users').where({ id: user.id }).update({ 
            failed_login_attempts: 0,
            account_locked_until: null,
            last_login: db.fn.now()
        });

        // Get role name (reuse roleRecord2)
        const role = roleRecord2;

        // Generate tokens
        const accessToken = generateAccessToken({
            userId: user.id,
            email: user.email,
            role: role.name,
            tenantId: user.tenant_id,
        });

        const refreshToken = generateRefreshToken({
            userId: user.id,
            tenantId: user.tenant_id,
        });

        // Log successful login
        await db('audit_logs').insert({
            tenant_id: user.tenant_id,
            user_id: user.id,
            action: 'user_login',
            resource_type: 'user',
            resource_id: user.id,
            new_values: { ip: ipAddress },
            ip_address: ipAddress,
            created_at: db.fn.now(),
        });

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

    async handleFailedLogin(userId, ipAddress) {
        const user = await db('users').where({ id: userId }).first();
        const newFailedAttempts = (user.failed_login_attempts || 0) + 1;
        
        let updateData = { failed_login_attempts: newFailedAttempts };
        
        // Lock account after 5 failed attempts for 30 minutes
        if (newFailedAttempts >= 5) {
            const lockUntil = new Date();
            lockUntil.setMinutes(lockUntil.getMinutes() + 30);
            updateData.account_locked_until = lockUntil;
        }
        
        await db('users').where({ id: userId }).update(updateData);
        
        // Log failed attempt
        await db('audit_logs').insert({
            tenant_id: user.tenant_id,
            user_id: userId,
            action: 'failed_login',
            resource_type: 'user',
            resource_id: userId,
            new_values: { 
                ip: ipAddress, 
                attempt_number: newFailedAttempts,
                locked: newFailedAttempts >= 5
            },
            ip_address: ipAddress,
            created_at: db.fn.now(),
        });
    }

    async logFailedLogin(email, ipAddress, reason) {
        await db('audit_logs').insert({
            action: 'failed_login_attempt',
            resource_type: 'user',
            new_values: { email, ip: ipAddress, reason },
            ip_address: ipAddress,
            created_at: db.fn.now(),
        });
    }

    async refreshToken(refreshToken) {
        const decoded = verifyRefreshToken(refreshToken);

        const user = await db('users').where({ id: decoded.userId }).first();
        if (!user || !user.is_active || !user.is_verified) {
            throw new Error('Invalid refresh token');
        }

        const role = await db('roles').where({ id: user.role_id }).first();

        const accessToken = generateAccessToken({
            userId: user.id,
            email: user.email,
            role: role.name,
            tenantId: user.tenant_id,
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
