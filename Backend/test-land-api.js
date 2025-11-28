const axios = require('axios');

const API_BASE = 'http://localhost:5000/api';

// Test user credentials
const testUser = {
  name: 'Test Owner',
  email: 'testowner@example.com',
  password: 'testpass123',
  userType: 'owner'
};

// Test land data
const testLand = {
  title: 'Test Agricultural Land',
  description: 'Beautiful agricultural land perfect for farming',
  type: 'agricultural',
  size: {
    value: 5.0,
    unit: 'acres'
  },
  location: {
    address: 'Rural Road, Test Village',
    city: 'TestCity',
    state: 'TestState',
    zipCode: '123456'
  },
  price: {
    amount: 50000,
    period: 'per_month',
    currency: 'INR'
  },
  amenities: ['Irrigation', 'Road Access', 'Electricity'],
  soilType: 'loamy',
  waterSource: 'Irrigation Available',
  accessibility: {
    roadAccess: true,
    publicTransport: false,
    nearbyFacilities: ['Market', 'Bank']
  },
  availability: {
    isAvailable: true,
    availableFrom: new Date(),
    availableTo: null
  },
  status: 'active'
};

async function testAPI() {
  try {
    console.log('🧪 Testing Land Rental API...\n');

    // Test 1: Check server health
    try {
      const healthCheck = await axios.get(`${API_BASE}/lands`);
      console.log('✅ Server is running and accessible');
    } catch (error) {
      console.log('❌ Server is not accessible:', error.message);
      return;
    }

    // Test 2: Register test user
    let token = null;
    try {
      const registerResponse = await axios.post(`${API_BASE}/auth/register`, testUser);
      token = registerResponse.data.data.token;
      console.log('✅ Test user registered successfully');
    } catch (error) {
      if (error.response?.status === 400 && error.response?.data?.message?.includes('already exists')) {
        // User already exists, try to login
        try {
          const loginResponse = await axios.post(`${API_BASE}/auth/login`, {
            email: testUser.email,
            password: testUser.password,
            userType: testUser.userType
          });
          token = loginResponse.data.data.token;
          console.log('✅ Test user logged in successfully');
        } catch (loginError) {
          console.log('❌ Failed to login test user:', loginError.response?.data?.message || loginError.message);
          return;
        }
      } else {
        console.log('❌ Failed to register test user:', error.response?.data?.message || error.message);
        return;
      }
    }

    if (!token) {
      console.log('❌ No authentication token available');
      return;
    }

    // Test 3: Create land listing
    try {
      const landResponse = await axios.post(`${API_BASE}/lands`, testLand, {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });
      console.log('✅ Land listing created successfully');
      console.log('   Land ID:', landResponse.data.data.land._id);
      console.log('   Title:', landResponse.data.data.land.title);
      console.log('   Location:', landResponse.data.data.land.location.city + ', ' + landResponse.data.data.land.location.state);
    } catch (error) {
      console.log('❌ Failed to create land listing:', error.response?.data?.message || error.message);
      if (error.response?.data?.errors) {
        console.log('   Validation errors:', error.response.data.errors);
      }
      return;
    }

    // Test 4: Get all lands
    try {
      const landsResponse = await axios.get(`${API_BASE}/lands`);
      console.log('✅ Retrieved lands successfully');
      console.log(`   Total lands: ${landsResponse.data.data.lands.length}`);
    } catch (error) {
      console.log('❌ Failed to retrieve lands:', error.response?.data?.message || error.message);
    }

    // Test 5: Get user's lands
    try {
      const userLandsResponse = await axios.get(`${API_BASE}/lands/user/my-lands`, {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });
      console.log('✅ Retrieved user lands successfully');
      console.log(`   User's lands: ${userLandsResponse.data.data.lands.length}`);
    } catch (error) {
      console.log('❌ Failed to retrieve user lands:', error.response?.data?.message || error.message);
    }

    console.log('\n🎉 API Test completed successfully!');
    
  } catch (error) {
    console.log('❌ Unexpected error during testing:', error.message);
  }
}

// Run the test
if (require.main === module) {
  testAPI();
}

module.exports = { testAPI };
