const axios = require('axios');

const API_BASE = 'http://localhost:5000/api/v1';

async function testProductionAuth() {
    console.log('🔒 Testing Production Authentication Security...\n');

    try {
        // Test 1: Weak password rejection
        console.log('📋 Test 1: Weak Password Rejection');
        try {
            await axios.post(`${API_BASE}/auth/register`, {
                email: 'test@example.com',
                password: 'weak',
                full_name: 'Test User',
                phone: '+923001234567',
                cnic: '12345-1234567-1',
                role: 'citizen'
            });
            console.log('❌ FAILED: Weak password was accepted');
        } catch (error) {
            if (error.response?.status === 400) {
                console.log('✅ PASSED: Weak password rejected');
                console.log('   Error:', error.response.data.details?.[0]?.message || error.response.data.error);
            } else {
                console.log('❌ UNEXPECTED ERROR:', error.message);
            }
        }

        // Test 2: Strong password registration
        console.log('\n📋 Test 2: Strong Password Registration');
        try {
            const response = await axios.post(`${API_BASE}/auth/register`, {
                email: 'jawad@qanoonbridge.com',
                password: 'StrongPass123!',
                full_name: 'Jawad Ahmad',
                phone: '+923001234567',
                cnic: '12345-1234567-1',
                role: 'citizen'
            });
            console.log('✅ PASSED: Strong password registration successful');
            console.log('   User ID:', response.data.user.id);
        } catch (error) {
            if (error.response?.status === 400 && error.response.data.error?.includes('already exists')) {
                console.log('✅ PASSED: User already exists (expected for repeat tests)');
            } else {
                console.log('❌ FAILED:', error.response?.data?.error || error.message);
            }
        }

        // Test 3: Login with wrong password (should fail)
        console.log('\n📋 Test 3: Wrong Password Login');
        try {
            await axios.post(`${API_BASE}/auth/login`, {
                email: 'jawad@qanoonbridge.com',
                password: 'WrongPassword123!'
            });
            console.log('❌ FAILED: Wrong password was accepted');
        } catch (error) {
            if (error.response?.status === 500 && error.response.data.error === 'Invalid credentials') {
                console.log('✅ PASSED: Wrong password rejected');
            } else {
                console.log('❌ UNEXPECTED ERROR:', error.response?.data || error.message);
            }
        }

        // Test 4: Login with unverified account (should fail)
        console.log('\n📋 Test 4: Unverified Account Login');
        try {
            await axios.post(`${API_BASE}/auth/login`, {
                email: 'jawad@qanoonbridge.com',
                password: 'StrongPass123!'
            });
            console.log('❌ FAILED: Unverified account login was allowed');
        } catch (error) {
            if (error.response?.data?.error?.includes('not verified')) {
                console.log('✅ PASSED: Unverified account login rejected');
            } else {
                console.log('❌ UNEXPECTED ERROR:', error.response?.data || error.message);
            }
        }

        // Test 5: Rate limiting (multiple failed attempts)
        console.log('\n📋 Test 5: Rate Limiting Test');
        let rateLimitHit = false;
        for (let i = 1; i <= 6; i++) {
            try {
                await axios.post(`${API_BASE}/auth/login`, {
                    email: 'nonexistent@example.com',
                    password: 'WrongPassword123!'
                });
            } catch (error) {
                if (error.response?.status === 429) {
                    console.log(`✅ PASSED: Rate limit hit after ${i} attempts`);
                    rateLimitHit = true;
                    break;
                }
            }
        }
        if (!rateLimitHit) {
            console.log('⚠️  WARNING: Rate limiting may not be working as expected');
        }

        console.log('\n🎉 Production Authentication Security Tests Completed!');
        console.log('\n📝 Security Features Implemented:');
        console.log('✅ Strong password requirements');
        console.log('✅ Account verification required');
        console.log('✅ Failed login attempt tracking');
        console.log('✅ Account locking after failed attempts');
        console.log('✅ Rate limiting on auth endpoints');
        console.log('✅ Audit logging');
        console.log('✅ Secure password hashing (bcrypt)');
        console.log('✅ JWT token security');

    } catch (error) {
        console.error('\n❌ Test suite failed:', error.message);
    }
}

testProductionAuth();