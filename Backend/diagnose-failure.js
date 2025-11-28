const axios = require('axios');

async function diagnoseFailure() {
    console.log('🔍 Diagnosing API Request Failures...\n');
    
    const API_BASE = 'http://localhost:5000/api';
    
    // Test 1: Basic connection test
    console.log('1. Testing basic API connection...');
    try {
        const response = await axios.get(`${API_BASE}/lands`, {
            timeout: 5000
        });
        console.log('✅ Basic connection: SUCCESS');
        console.log('   Status:', response.status);
        console.log('   Data structure:', {
            success: response.data.success,
            lands_count: response.data.data?.lands?.length || 0
        });
    } catch (error) {
        console.log('❌ Basic connection: FAILED');
        console.log('   Error:', error.code || error.message);
        if (error.response) {
            console.log('   HTTP Status:', error.response.status);
            console.log('   Response:', error.response.data);
        }
        return;
    }
    
    // Test 2: Test user registration (to ensure we have a valid user)
    console.log('\n2. Testing user registration...');
    const testUser = {
        name: 'Debug User',
        email: `debug${Date.now()}@example.com`,
        password: 'debug123',
        userType: 'owner'
    };
    
    let authToken = null;
    
    try {
        const regResponse = await axios.post(`${API_BASE}/auth/register`, testUser);
        console.log('✅ Registration: SUCCESS');
        authToken = regResponse.data.data.token;
        console.log('   Token received:', !!authToken);
    } catch (error) {
        console.log('⚠️ Registration failed (user may already exist)');
        
        // Try to login instead
        try {
            const loginResponse = await axios.post(`${API_BASE}/auth/login`, {
                email: 'yoks2005@gmail.com',
                password: 'yoks123',
                userType: 'owner'
            });
            console.log('✅ Login with existing user: SUCCESS');
            authToken = loginResponse.data.data.token;
        } catch (loginError) {
            console.log('❌ Login also failed:', loginError.response?.data?.message || loginError.message);
        }
    }
    
    if (!authToken) {
        console.log('\n❌ No auth token available - cannot test authenticated endpoints');
        return;
    }
    
    // Test 3: Test adding land
    console.log('\n3. Testing land creation...');
    const landData = {
        title: 'Diagnostic Test Land',
        description: 'Land created for debugging API failures',
        type: 'agricultural',
        size: {
            value: 7,
            unit: 'acres'
        },
        location: {
            address: 'Debug Road, Test Village',
            city: 'Diagnostic City',
            state: 'Test State',
            zipCode: '000001'
        },
        price: {
            amount: 45000,
            period: 'per_month',
            currency: 'INR'
        },
        amenities: ['Testing', 'Debug Mode'],
        soilType: 'test',
        waterSource: 'Debug Well',
        accessibility: {
            roadAccess: true,
            publicTransport: false,
            nearbyFacilities: []
        },
        availability: {
            isAvailable: true,
            availableFrom: new Date(),
            availableTo: null
        },
        status: 'active'
    };
    
    try {
        const createResponse = await axios.post(`${API_BASE}/lands`, landData, {
            headers: {
                'Authorization': `Bearer ${authToken}`,
                'Content-Type': 'application/json'
            },
            timeout: 10000
        });
        console.log('✅ Land creation: SUCCESS');
        console.log('   Land ID:', createResponse.data.data?.land?._id);
        console.log('   Land Title:', createResponse.data.data?.land?.title);
    } catch (error) {
        console.log('❌ Land creation: FAILED');
        console.log('   Status:', error.response?.status);
        console.log('   Error:', error.response?.data?.message || error.message);
        if (error.response?.data?.errors) {
            console.log('   Validation errors:', error.response.data.errors);
        }
        console.log('   Full error data:', error.response?.data);
        
        // Test if it's a validation issue
        console.log('\n🔍 Testing minimal land data...');
        const minimalData = {
            title: 'Minimal Test',
            description: 'Minimal test land',
            type: 'agricultural',
            size: { value: 1, unit: 'acres' },
            location: {
                address: 'Test',
                city: 'Test',
                state: 'Test',
                zipCode: '123456'
            },
            price: { amount: 1000, period: 'per_month', currency: 'INR' }
        };
        
        try {
            const minResponse = await axios.post(`${API_BASE}/lands`, minimalData, {
                headers: {
                    'Authorization': `Bearer ${authToken}`,
                    'Content-Type': 'application/json'
                }
            });
            console.log('✅ Minimal land creation: SUCCESS');
        } catch (minError) {
            console.log('❌ Even minimal land creation failed:', minError.response?.data || minError.message);
        }
    }
    
    // Test 4: Check current lands count
    console.log('\n4. Checking final lands count...');
    try {
        const finalResponse = await axios.get(`${API_BASE}/lands`);
        console.log('✅ Final check: SUCCESS');
        console.log('   Total lands:', finalResponse.data.data.lands.length);
        
        // Show all land titles
        finalResponse.data.data.lands.forEach((land, index) => {
            console.log(`   ${index + 1}. ${land.title} (${land.location.city})`);
        });
    } catch (error) {
        console.log('❌ Final check failed:', error.message);
    }
    
    // Test 5: Check if frontend can connect
    console.log('\n5. Testing CORS and frontend connectivity...');
    try {
        const corsResponse = await axios.get(`${API_BASE}/lands`, {
            headers: {
                'Origin': 'http://localhost:5176',
                'Access-Control-Request-Method': 'GET'
            }
        });
        console.log('✅ CORS test: SUCCESS');
        console.log('   CORS headers present:', !!corsResponse.headers['access-control-allow-origin']);
    } catch (corsError) {
        console.log('❌ CORS test failed:', corsError.message);
    }
    
    console.log('\n📋 Diagnosis completed!');
    console.log('\nPossible issues to check:');
    console.log('1. Frontend running on wrong port (should be 5176)');
    console.log('2. API base URL mismatch in frontend code');
    console.log('3. Authentication token not being sent correctly');
    console.log('4. CORS configuration issues');
    console.log('5. Network connectivity between frontend and backend');
}

diagnoseFailure();
