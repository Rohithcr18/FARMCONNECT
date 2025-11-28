const mongoose = require('mongoose');
require('dotenv').config();

async function testConnection() {
    try {
        console.log('🔍 Testing MongoDB connection...');
        console.log('Connection string:', process.env.MONGOLINK || 'mongodb://127.0.0.1:27017/landrentaldb');
        
        // Connection options
        const options = {
            serverSelectionTimeoutMS: 5000,
            socketTimeoutMS: 45000,
        };
        
        // Test connection
        await mongoose.connect(process.env.MONGOLINK || 'mongodb://127.0.0.1:27017/landrentaldb', options);
        console.log('✅ MongoDB Connected successfully!');
        
        // Test database operations
        const testCollection = mongoose.connection.db.collection('test');
        
        // Insert a test document
        const result = await testCollection.insertOne({ 
            test: 'connection', 
            timestamp: new Date() 
        });
        console.log('✅ Test document inserted:', result.insertedId);
        
        // Read the test document
        const doc = await testCollection.findOne({ _id: result.insertedId });
        console.log('✅ Test document retrieved:', doc.test);
        
        // Clean up - delete test document
        await testCollection.deleteOne({ _id: result.insertedId });
        console.log('✅ Test document cleaned up');
        
        // List all databases
        const admin = mongoose.connection.db.admin();
        const dbs = await admin.listDatabases();
        console.log('📚 Available databases:');
        dbs.databases.forEach(db => {
            console.log(`  - ${db.name} (${db.sizeOnDisk} bytes)`);
        });
        
        console.log('🎉 Database connection test completed successfully!');
        
    } catch (error) {
        console.error('❌ Database connection failed:');
        console.error('Error:', error.message);
        console.error('Full error:', error);
        
        // Suggest fixes
        console.log('\n💡 Possible solutions:');
        console.log('1. Make sure MongoDB is running');
        console.log('2. Check if port 27017 is available');
        console.log('3. Try connecting to: mongodb://127.0.0.1:27017/landrentaldb');
        console.log('4. Check Windows Services for MongoDB');
        
    } finally {
        // Close the connection
        if (mongoose.connection.readyState === 1) {
            await mongoose.connection.close();
            console.log('🔌 Database connection closed');
        }
    }
}

// Run the test
testConnection();
