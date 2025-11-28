// Frontend Debug Script for Add Land Functionality
// This file helps debug and fix common issues with the Add Land form

console.log('🔍 Frontend Debug Information:');
console.log('Current URL:', window.location.href);
console.log('API Base URL:', 'http://localhost:5000/api');

// Test API connectivity from frontend
async function testFrontendAPI() {
    try {
        console.log('\n🧪 Testing API from Frontend...');
        
        // Test basic API connection
        const response = await fetch('http://localhost:5000/api/lands');
        const data = await response.json();
        
        console.log('✅ API Connection:', response.status === 200 ? 'Success' : 'Failed');
        console.log('✅ Data Structure:', {
            success: data.success,
            totalLands: data.data?.lands?.length || 0,
            hasData: !!data.data
        });
        
        // Check localStorage for auth token
        const token = localStorage.getItem('token');
        console.log('🔐 Auth Token:', token ? 'Present' : 'Missing');
        
        if (token) {
            // Test authenticated request
            try {
                const authResponse = await fetch('http://localhost:5000/api/auth/profile', {
                    headers: {
                        'Authorization': `Bearer ${token}`
                    }
                });
                const authData = await authResponse.json();
                console.log('👤 User Info:', {
                    authenticated: authResponse.status === 200,
                    userType: authData.data?.user?.userType,
                    name: authData.data?.user?.name
                });
            } catch (authError) {
                console.log('❌ Auth Check Failed:', authError.message);
            }
        }
        
        return true;
    } catch (error) {
        console.error('❌ Frontend API Test Failed:', error);
        return false;
    }
}

// Test form submission simulation
async function testAddLandForm() {
    console.log('\n📝 Testing Add Land Form Simulation...');
    
    const token = localStorage.getItem('token');
    if (!token) {
        console.log('⚠️ No auth token - user needs to login first');
        return;
    }
    
    const testLandData = {
        title: 'Frontend Test Land',
        description: 'This land was added from frontend debug script',
        type: 'agricultural',
        size: {
            value: 8,
            unit: 'acres'
        },
        location: {
            address: 'Debug Street, Test Village',
            city: 'Coimbatore',
            state: 'Tamil Nadu',
            zipCode: '641001'
        },
        price: {
            amount: 60000,
            period: 'per_month',
            currency: 'INR'
        },
        amenities: ['Irrigation', 'Electricity', 'Road Access'],
        soilType: 'clay',
        waterSource: 'Canal Irrigation',
        accessibility: {
            roadAccess: true,
            publicTransport: false,
            nearbyFacilities: ['Market']
        },
        availability: {
            isAvailable: true,
            availableFrom: new Date(),
            availableTo: null
        },
        status: 'active'
    };
    
    try {
        const response = await fetch('http://localhost:5000/api/lands', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${token}`
            },
            body: JSON.stringify(testLandData)
        });
        
        const result = await response.json();
        
        if (response.ok) {
            console.log('✅ Form Test Success!');
            console.log('New Land ID:', result.data?.land?._id);
            console.log('New Land Title:', result.data?.land?.title);
        } else {
            console.log('❌ Form Test Failed:', result.message);
            if (result.errors) {
                console.log('Validation Errors:', result.errors);
            }
        }
    } catch (error) {
        console.log('❌ Form Submission Error:', error);
    }
}

// Check common frontend issues
function checkCommonIssues() {
    console.log('\n🔧 Checking Common Issues...');
    
    // Check if React Context is working
    if (typeof React !== 'undefined') {
        console.log('✅ React is available');
    } else {
        console.log('⚠️ React not available in this context');
    }
    
    // Check if fetch is available
    if (typeof fetch !== 'undefined') {
        console.log('✅ Fetch API available');
    } else {
        console.log('❌ Fetch API not available');
    }
    
    // Check CORS
    console.log('🌐 CORS should be handled by backend');
    
    // Check if running on correct port
    if (window.location.port === '5176') {
        console.log('✅ Frontend running on correct port (5176)');
    } else {
        console.log('⚠️ Frontend port:', window.location.port);
    }
}

// Run all tests
async function runAllTests() {
    console.log('🚀 Starting Frontend Debugging...\n');
    
    checkCommonIssues();
    const apiWorking = await testFrontendAPI();
    
    if (apiWorking) {
        await testAddLandForm();
    }
    
    console.log('\n📋 Debug Summary:');
    console.log('1. Open browser DevTools (F12)');
    console.log('2. Go to Console tab');
    console.log('3. Paste this script and run it');
    console.log('4. Check Network tab when submitting forms');
    console.log('5. Verify API calls are going to http://localhost:5000');
}

// Auto-run if in browser
if (typeof window !== 'undefined') {
    runAllTests();
} else {
    console.log('This script should be run in the browser console');
}
