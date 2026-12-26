const bcrypt = require('bcryptjs');

exports.seed = async function (knex) {
    const tenant = await knex('tenants').where({ slug: 'default' }).first();
    if (!tenant) { console.log('No tenant found, skipping test users.'); return; }

    const roles = await knex('roles').select('id', 'name');
    const roleMap = Object.fromEntries(roles.map(r => [r.name, r.id]));

    const password = await bcrypt.hash('Test@12345', 12);

    const testUsers = [
        {
            tenant_id: tenant.id,
            email: 'admin@test.com',
            password_hash: password,
            full_name: 'Admin User',
            phone: '+92-300-1111111',
            role_id: roleMap['admin'],
            is_verified: true,
            is_active: true,
        },
        {
            tenant_id: tenant.id,
            email: 'lawyer@test.com',
            password_hash: password,
            full_name: 'Adv. Test Lawyer',
            phone: '+92-300-2222222',
            role_id: roleMap['lawyer'],
            is_verified: true,
            is_active: true,
        },
        {
            tenant_id: tenant.id,
            email: 'citizen@test.com',
            password_hash: password,
            full_name: 'Test Citizen',
            phone: '+92-300-3333333',
            role_id: roleMap['citizen'],
            is_verified: true,
            is_active: true,
        },
    ];

    for (const u of testUsers) {
        const exists = await knex('users').where({ email: u.email, tenant_id: tenant.id }).first();
        if (!exists) {
            await knex('users').insert(u);
            console.log(`Created: ${u.email}`);
        } else {
            await knex('users').where({ email: u.email }).update({
                password_hash: password,
                is_verified: true,
                is_active: true,
            });
            console.log(`Updated: ${u.email}`);
        }
    }

    // Lawyer profile bhi banao
    const lawyerUser = await knex('users').where({ email: 'lawyer@test.com' }).first();
    if (lawyerUser) {
        const profileExists = await knex('lawyer_profiles').where({ user_id: lawyerUser.id }).first();
        if (!profileExists) {
            await knex('lawyer_profiles').insert({
                user_id: lawyerUser.id,
                tenant_id: tenant.id,
                bar_license_no: 'PBC-2024-TEST',
                specialization: 'Criminal',
                experience_years: 5,
                bio: 'Test lawyer for development',
                service_city: 'Lahore',
                service_district: 'Lahore',
                service_province: 'Punjab',
                verification_status: 'verified',
                max_radius_km: 50,
                cases_handled: 0,
                rating: 4.5,
            });
            console.log('Lawyer profile created');
        }
    }

    console.log('\n✅ Test Users Ready:');
    console.log('  super_admin → admin@qanoonbridge.com / Admin@123456');
    console.log('  admin       → admin@test.com        / Test@12345');
    console.log('  lawyer      → lawyer@test.com       / Test@12345');
    console.log('  citizen     → citizen@test.com      / Test@12345');
};
