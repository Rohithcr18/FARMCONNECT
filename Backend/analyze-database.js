const mongoose = require('mongoose');
require('dotenv').config();

// Import models
const User = require('./models/User');
const Land = require('./models/Land');

async function analyzeDatabase() {
    try {
        console.log('🔍 Analyzing Database Structure...\n');
        
        // Connect to database
        await mongoose.connect(process.env.MONGOLINK || 'mongodb://127.0.0.1:27017/landrentaldb');
        console.log('✅ Connected to MongoDB\n');
        
        // Analyze collections
        const collections = await mongoose.connection.db.listCollections().toArray();
        console.log('📊 Available Collections:');
        collections.forEach(col => {
            console.log(`  - ${col.name}`);
        });
        console.log();
        
        // Check Users collection
        const userCount = await User.countDocuments();
        console.log(`👥 Users Collection: ${userCount} documents`);
        if (userCount > 0) {
            const sampleUser = await User.findOne().select('-password');
            console.log('   Sample User:', JSON.stringify(sampleUser, null, 2));
        }
        console.log();
        
        // Check Lands collection
        const landCount = await Land.countDocuments();
        console.log(`🏞️  Lands Collection: ${landCount} documents`);
        if (landCount > 0) {
            const sampleLand = await Land.findOne().populate('owner', 'name email');
            console.log('   Sample Land:', JSON.stringify(sampleLand, null, 2));
            
            // Check land by status
            const activeLands = await Land.countDocuments({ status: 'active' });
            const availableLands = await Land.countDocuments({ 'availability.isAvailable': true });
            console.log(`   - Active lands: ${activeLands}`);
            console.log(`   - Available lands: ${availableLands}`);
        }
        console.log();
        
        // Check other collections
        const db = mongoose.connection.db;
        
        const favoritesCount = await db.collection('favorites').countDocuments();
        console.log(`❤️  Favorites Collection: ${favoritesCount} documents`);
        
        const equipmentCount = await db.collection('equipment').countDocuments();
        console.log(`🚜 Equipment Collection: ${equipmentCount} documents`);
        
        const contactsCount = await db.collection('contacts').countDocuments();
        console.log(`📞 Contacts Collection: ${contactsCount} documents`);
        
        // Check indexes
        console.log('\n🔍 Land Collection Indexes:');
        const indexes = await Land.collection.getIndexes();
        Object.keys(indexes).forEach(indexName => {
            console.log(`   - ${indexName}:`, indexes[indexName]);
        });
        
        console.log('\n✅ Database analysis completed!');
        
    } catch (error) {
        console.error('❌ Database analysis failed:', error);
    } finally {
        await mongoose.connection.close();
    }
}

analyzeDatabase();
