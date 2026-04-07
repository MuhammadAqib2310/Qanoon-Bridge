const bcrypt = require('bcryptjs');

exports.seed = async function (knex) {
    // Delete existing users
    await knex('users').del();

    // Get default tenant and super_admin role
    const tenant = await knex('tenants').where({ slug: 'default' }).first();
    const superAdminRole = await knex('roles').where({ name: 'super_admin' }).first();

    if (!tenant || !superAdminRole) {
        console.log('Tenant or super_admin role not found. Run previous seeds first.');
        return;
    }

    // Hash password
    const adminEmail = process.env.SUPER_ADMIN_EMAIL || 'admin@example.com';
    const adminPassword = process.env.SUPER_ADMIN_PASSWORD || 'temporary-local-only';
    const passwordHash = await bcrypt.hash(adminPassword, 12);

    // Insert super admin user
    await knex('users').insert([
        {
            tenant_id: tenant.id,
            email: adminEmail,
            password_hash: passwordHash,
            full_name: 'Super Admin',
            phone: '+92-300-1234567',
            role_id: superAdminRole.id,
            is_verified: true,
            is_active: true,
        },
    ]);

    console.log(`Super Admin created: ${adminEmail} / ${adminPassword}`);
};
