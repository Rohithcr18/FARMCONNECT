const mongoose = require('mongoose');

const connectDB = async () => {
    try {
        const MONGO_URI = process.env.MONGOLINK || 'mongodb://127.0.0.1:27017/landrentaldb';
        
        // Connection options for better compatibility
        const options = {
            serverSelectionTimeoutMS: 10000, // Timeout after 10s
            socketTimeoutMS: 45000, // Close sockets after 45s of inactivity
            maxPoolSize: 10, // Maintain up to 10 socket connections
            // bufferMaxEntries removed (deprecated)
            bufferCommands: false, // Disable mongoose buffering
        };
        
        // Add connection event listeners
        mongoose.connection.on('connected', () => {
            console.log('✅ Mongoose connected to MongoDB');
        });
        
        mongoose.connection.on('error', (err) => {
            console.error('❌ Mongoose connection error:', err);
        });
        
        mongoose.connection.on('disconnected', () => {
            console.log('⚠️ Mongoose disconnected');
        });
        
        await mongoose.connect(MONGO_URI, options);
        console.log(`✅ MongoDB Connected Successfully: ${MONGO_URI}`);
        console.log(`📊 Database Name: ${mongoose.connection.name}`);
        console.log(`🔗 Connection State: ${mongoose.connection.readyState === 1 ? 'Connected' : 'Not Connected'}`);
        
        // Test the connection with a simple query
        const collections = await mongoose.connection.db.listCollections().toArray();
        console.log(`📋 Available Collections: ${collections.length > 0 ? collections.map(c => c.name).join(', ') : 'None yet'}`);
        
    } catch (error) {
        console.error('❌ Database connection failed:', error.message);
        console.error('💡 Troubleshooting:');
        console.error('   - Make sure MongoDB is installed and running');
        console.error('   - Check if MongoDB service is started');
        console.error('   - Verify connection string in .env file');
        console.error('   - Try: net start MongoDB (Windows) or brew services start mongodb (Mac)');
        process.exit(1);
    }
};

module.exports = connectDB;