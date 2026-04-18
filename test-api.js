const axios = require('axios');

const API_BASE = 'http://localhost:5000/api/v1';

async function testAPI() {
  console.log('🧪 Testing QanoonBridge API...\n');

  try {
    // Test 1: Health check
    console.log('📋 Test 1: Health Check');
    const health = await axios.get('http://localhost:5000/health');
    console.log('✅ Health check passed:', health.data);

    // Test 2: Register a test user
    console.log('\n📋 Test 2: User Registration');
    const registerData = {
      email: 'test@example.com',
      password: 'Test123!@#',
      full_name: 'Test User',
      phone: '+923001234567',
      role: 'citizen'
    };

    try {
      const register = await axios.post(`${API_BASE}/auth/register`, registerData);
      console.log('✅ Registration successful:', register.data.message);
    } catch (error) {
      if (error.response?.status === 400 && error.response.data.message?.includes('already exists')) {
        console.log('✅ User already exists (expected for repeat tests)');
      } else {
        throw error;
      }
    }

    // Test 3: Login
    console.log('\n📋 Test 3: User Login');
    const login = await axios.post(`${API_BASE}/auth/login`, {
      email: 'test@example.com',
      password: 'Test123!@#'
    });
    console.log('✅ Login successful');
    
    const token = login.data.accessToken;
    console.log('🔑 Access token received');

    // Test 4: Get current user
    console.log('\n📋 Test 4: Get Current User');
    const me = await axios.get(`${API_BASE}/auth/me`, {
      headers: { Authorization: `Bearer ${token}` }
    });
    console.log('✅ User profile retrieved:', me.data.user.full_name);

    // Test 5: Get cases (should be empty initially)
    console.log('\n📋 Test 5: Get Cases');
    const cases = await axios.get(`${API_BASE}/cases`, {
      headers: { Authorization: `Bearer ${token}` }
    });
    console.log('✅ Cases endpoint working, count:', cases.data.cases?.length || 0);

    console.log('\n🎉 All API tests passed! Backend is working correctly.');
    console.log('\n📝 You can now:');
    console.log('1. Open http://localhost:3000 for the frontend');
    console.log('2. Register/login through the web interface');
    console.log('3. Test all features end-to-end');

  } catch (error) {
    console.error('\n❌ API test failed:', error.response?.data || error.message);
    console.log('\n🔧 Make sure:');
    console.log('1. Backend server is running (npm run dev)');
    console.log('2. Database is set up and migrations are run');
    console.log('3. No firewall blocking port 5000');
  }
}

// Only run if called directly
if (require.main === module) {
  testAPI();
}

module.exports = testAPI;