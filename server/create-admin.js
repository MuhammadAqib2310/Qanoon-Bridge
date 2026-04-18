const db = require('./src/config/db');
const { hashPassword } = require('./src/utils/hash');
const readline = require('readline');

const rl = readline.createInterface({
    input: process.stdin,
    output: process.stdout
});

function askQuestion(question) {
    return new Promise((resolve) => {
        rl.question(question, (answer) => {
            resolve(answer);
        });
    });
}

async function createAdmin() {
    console.log('🔐 Creating Production Admin User...\n');

    try {
        // Get admin details
        const email = await askQuestion('Admin Email: ');
        const password = await askQuestion('Admin Password (min 8 chars, must include uppercase, lowercase, number, special char): ');
        const fullName = await askQuestion('Admin Full Name: ');
        const phone = await askQuestion('Admin Phone (+92xxxxxxxxxx): ');

        // Validate password strength
        const passwordRegex = /^(?=.*[a-z])(?=.*[A-Z])(?=.*[0-9])(?=.*[!@#\$%\^&\*])/;
        if (password.length < 8 || !passwordRegex.test(password)) {
            console.log('❌ Password does not meet security requirements!');
            console.log('Requirements: min 8 chars, uppercase, lowercase, number, special character');
            process.exit(1);
        }

        // Get default tenant
        const tenant = await db('tenants').where({ slug: 'default' }).first();
        if (!tenant) {
            console.log('❌ Default tenant not found!');
            process.exit(1);
        }

        // Get admin role
        const adminRole = await db('roles').where({ name: 'admin' }).first();
        if (!adminRole) {
            console.log('❌ Admin role not found!');
            process.exit(1);
        }

        // Check if admin already exists
        const existingAdmin = await db('users').where({ email }).first();
        if (existingAdmin) {
            console.log('❌ User with this email already exists!');
            process.exit(1);
        }

        // Hash password
        const password_hash = await hashPassword(password);

        // Create admin user
        const [admin] = await db('users')
            .insert({
                tenant_id: tenant.id,
                email,
                password_hash,
                full_name: fullName,
                phone,
                role_id: adminRole.id,
                is_verified: true, // Admin is pre-verified
                is_active: true,
                failed_login_attempts: 0,
                email_verified_at: db.fn.now(),
            })
            .returning('*');

        // Log admin creation
        await db('audit_logs').insert({
            tenant_id: tenant.id,
            user_id: admin.id,
            action: 'admin_created',
            details: { email, created_by: 'system' },
            created_at: db.fn.now(),
        });

        console.log('\n✅ Production Admin User Created Successfully!');
        console.log('📧 Email:', email);
        console.log('👤 Name:', fullName);
        console.log('📱 Phone:', phone);
        console.log('🔑 Role: Admin');
        console.log('✅ Status: Verified & Active');
        console.log('\n🚀 You can now login with these credentials!');

    } catch (error) {
        console.error('❌ Failed to create admin:', error.message);
    } finally {
        await db.destroy();
        rl.close();
    }
}

createAdmin();