const db = require('./src/config/db');
const { comparePassword } = require('./src/utils/hash');

async function debugUser() {
    try {
        console.log('🔍 Debugging user authentication...');
        
        const email = 'jawadahmad9938@gmail.com';
        const user = await db('users').where({ email }).first();
        
        if (!user) {
            console.log('❌ User not found in database');
            return;
        }
        
        console.log('✅ User found:');
        console.log('- ID:', user.id);
        console.log('- Email:', user.email);
        console.log('- Full Name:', user.full_name);
        console.log('- Is Active:', user.is_active);
        console.log('- Is Verified:', user.is_verified);
        console.log('- Failed Attempts:', user.failed_login_attempts);
        console.log('- Account Locked Until:', user.account_locked_until);
        console.log('- Password Hash Length:', user.password_hash?.length || 'No hash');
        
        // Test password comparison
        const testPassword = 'Jawadahmad9938@';
        const wrongPassword = 'wrongpassword';
        
        console.log('\n🧪 Testing password comparison:');
        
        if (user.password_hash) {
            const correctResult = await comparePassword(testPassword, user.password_hash);
            const wrongResult = await comparePassword(wrongPassword, user.password_hash);
            
            console.log('- Correct password result:', correctResult);
            console.log('- Wrong password result:', wrongResult);
        } else {
            console.log('❌ No password hash found!');
        }
        
    } catch (error) {
        console.error('❌ Debug failed:', error.message);
    } finally {
        await db.destroy();
    }
}

debugUser();