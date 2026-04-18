const db = require('./src/config/db');

async function verifyUser() {
    try {
        console.log('🔐 Verifying user account...');
        
        const email = 'jawadahmad9938@gmail.com';
        
        // Update user to verified status
        const result = await db('users')
            .where({ email })
            .update({ 
                is_verified: true,
                email_verified_at: db.fn.now()
            });
        
        if (result > 0) {
            console.log('✅ User account verified successfully!');
            console.log('   Email:', email);
            console.log('   Status: Verified & Active');
            console.log('🚀 You can now login with your credentials!');
        } else {
            console.log('❌ User not found');
        }
        
    } catch (error) {
        console.error('❌ Verification failed:', error.message);
    } finally {
        await db.destroy();
    }
}

verifyUser();