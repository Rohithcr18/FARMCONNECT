const axios = require('axios');

async function testCurrentAPI() {
    try {
        console.log('🧪 Testing Current API Endpoints...\n');
        
        // Test get all lands
        console.log('1. Testing GET /api/lands');
        const landsResponse = await axios.get('http://localhost:5000/api/lands');
        console.log('✅ Success!');
        console.log('Response structure:', {
            success: landsResponse.data.success,
            totalLands: landsResponse.data.data.lands.length,
            pagination: landsResponse.data.data.pagination
        });
        console.log('First land structure:');
        if (landsResponse.data.data.lands.length > 0) {
            const firstLand = landsResponse.data.data.lands[0];
            console.log({
                id: firstLand._id,
                title: firstLand.title,
                type: firstLand.type,
                location: firstLand.location,
                price: firstLand.price,
                size: firstLand.size,
                status: firstLand.status,
                availability: firstLand.availability
            });
        }
        console.log();
        
        // Test specific land by ID
        if (landsResponse.data.data.lands.length > 0) {
            const landId = landsResponse.data.data.lands[0]._id;
            console.log(`2. Testing GET /api/lands/${landId}`);
            const landResponse = await axios.get(`http://localhost:5000/api/lands/${landId}`);
            console.log('✅ Success!');
            console.log('Land details fetched:', {
                title: landResponse.data.data.land.title,
                views: landResponse.data.data.land.views
            });
        }
        console.log();
        
        // Test adding a new land (need to login first)
        console.log('3. Testing POST /api/auth/login');
        try {
            const loginData = {
                email: 'yoks2005@gmail.com',
                password: 'yoks123',
                userType: 'owner'
            };
            const loginResponse = await axios.post('http://localhost:5000/api/auth/login', loginData);
            console.log('✅ Login Success!');
            console.log('User:', loginResponse.data.data.user.name, 'Type:', loginResponse.data.data.user.userType);
            
            const token = loginResponse.data.data.token;
            
            // Now test adding land
            console.log('4. Testing POST /api/lands (Add new land)');
            const newLand = {
                title: 'Test Frontend Land',
                description: 'Land added from frontend test',
                type: 'agricultural',
                size: {
                    value: 10,
                    unit: 'acres'
                },
                location: {
                    address: 'Test Address, Test Village',
                    city: 'Chennai',
                    state: 'Tamil Nadu',
                    zipCode: '600001'
                },
                price: {
                    amount: 75000,
                    period: 'per_month',
                    currency: 'INR'
                },
                amenities: ['Water Supply', 'Electricity', 'Road Access'],
                soilType: 'loamy',
                waterSource: 'Bore Well',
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
            
            const createResponse = await axios.post('http://localhost:5000/api/lands', newLand, {
                headers: { 'Authorization': `Bearer ${token}` }
            });
            console.log('✅ Land created successfully!');
            console.log('New land ID:', createResponse.data.data.land._id);
            console.log('New land title:', createResponse.data.data.land.title);
            
        } catch (authError) {
            console.log('⚠️ Auth test skipped - may need to register user first');
            console.log('Error:', authError.response?.data?.message || authError.message);
        }
        
        // Re-test get all lands to see if new land was added
        console.log('\n5. Re-testing GET /api/lands after adding');
        const finalLandsResponse = await axios.get('http://localhost:5000/api/lands');
        console.log('✅ Success!');
        console.log('Total lands now:', finalLandsResponse.data.data.lands.length);
        
        console.log('\n🎉 API testing completed!');
        
    } catch (error) {
        console.error('❌ API test failed:', error.response?.data || error.message);
    }
}

testCurrentAPI();
