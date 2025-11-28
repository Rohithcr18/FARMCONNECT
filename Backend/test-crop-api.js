const axios = require('axios');

const BASE_URL = 'http://localhost:5000/api';

// Test functions
const testCropOptions = async () => {
    try {
        console.log('🧪 Testing Crop Options API...');
        const response = await axios.get(`${BASE_URL}/crops/options`);
        console.log('✅ Crop Options Response:', response.data);
        return response.data;
    } catch (error) {
        console.error('❌ Crop Options Error:', error.response?.data || error.message);
        return null;
    }
};

const testCropRecommendation = async () => {
    try {
        console.log('\n🌾 Testing Crop Recommendation API...');
        const testData = {
            nitrogen: 90,
            phosphorous: 42,
            potassium: 43,
            ph: 6.5,
            district: 'Chennai',
            // Optional weather data - leave empty to use automatic weather
            temperature: 25,
            humidity: 80,
            rainfall: 200
        };

        const response = await axios.post(`${BASE_URL}/crops/recommend`, testData);
        console.log('✅ Crop Recommendation Response:', response.data);
        return response.data;
    } catch (error) {
        console.error('❌ Crop Recommendation Error:', error.response?.data || error.message);
        return null;
    }
};

const testYieldPrediction = async (options) => {
    try {
        console.log('\n📊 Testing Yield Prediction API...');
        
        if (!options || !options.data) {
            console.log('❌ No options available for yield prediction test');
            return null;
        }

        const testData = {
            district: options.data.districts[0] || 'ARIYALUR',
            crop: options.data.crops[0] || 'Rice',
            season: options.data.seasons[0] || 'Kharif',
            area: 100,
            year: 2024
        };

        console.log('Using test data:', testData);
        const response = await axios.post(`${BASE_URL}/crops/predict-yield`, testData);
        console.log('✅ Yield Prediction Response:', response.data);
        return response.data;
    } catch (error) {
        console.error('❌ Yield Prediction Error:', error.response?.data || error.message);
        return null;
    }
};

const testCropStatistics = async () => {
    try {
        console.log('\n📈 Testing Crop Statistics API...');
        
        // Test overall statistics
        const response1 = await axios.get(`${BASE_URL}/crops/statistics`);
        console.log('✅ Overall Statistics Response:', response1.data);
        
        // Test specific crop statistics
        const response2 = await axios.get(`${BASE_URL}/crops/statistics/Rice`);
        console.log('✅ Rice Statistics Response:', response2.data);
        
        return response1.data;
    } catch (error) {
        console.error('❌ Crop Statistics Error:', error.response?.data || error.message);
        return null;
    }
};

const runAllTests = async () => {
    console.log('🚀 Starting Crop AI API Tests...\n');
    
    try {
        // Test 1: Get available options
        const options = await testCropOptions();
        
        // Test 2: Test crop recommendation
        await testCropRecommendation();
        
        // Test 3: Test yield prediction
        await testYieldPrediction(options);
        
        // Test 4: Test crop statistics
        await testCropStatistics();
        
        console.log('\n🎉 All tests completed!');
        
    } catch (error) {
        console.error('💥 Test suite failed:', error.message);
    }
};

// Check if server is running
const checkServerStatus = async () => {
    try {
        console.log('🔍 Checking server status...');
        const response = await axios.get(`${BASE_URL}/lands`);
        console.log('✅ Server is running and responding');
        return true;
    } catch (error) {
        console.log('❌ Server is not responding. Please start the backend server first:');
        console.log('   cd Backend');
        console.log('   npm start');
        return false;
    }
};

// Main execution
const main = async () => {
    const serverRunning = await checkServerStatus();
    if (serverRunning) {
        await runAllTests();
    }
};

main();
