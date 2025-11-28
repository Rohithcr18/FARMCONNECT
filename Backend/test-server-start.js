const express = require('express');
const dotenv = require('dotenv');
const connectDB = require('./config/db');

// Load environment variables
dotenv.config();

console.log('🚀 Starting server test...');

// Test database connection
connectDB().then(() => {
    console.log('✅ Database connection successful!');
    
    // Test Express app
    const app = express();
    
    // Simple test route
    app.get('/test', (req, res) => {
        res.json({ 
            success: true, 
            message: 'Server is working!', 
            database: 'Connected',
            timestamp: new Date()
        });
    });
    
    const PORT = process.env.PORT || 5000;
    const server = app.listen(PORT, () => {
        console.log(`✅ Server started on port ${PORT}`);
        console.log(`🌐 Test URL: http://localhost:${PORT}/test`);
        console.log('🎉 Everything is working correctly!');
        
        // Close server after test
        setTimeout(() => {
            server.close();
            process.exit(0);
        }, 2000);
    });
    
}).catch(err => {
    console.error('❌ Server test failed:', err.message);
    process.exit(1);
});
