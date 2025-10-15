const mongoose = require('mongoose');
require('dotenv').config();

const testDirectMongoDB = async () => {
  try {
    // Connect directly to MongoDB
    await mongoose.connect('mongodb+srv://mateo:mateo@clusterudla01.ppkkfmd.mongodb.net/bancoDigital', {
      useNewUrlParser: true,
      useUnifiedTopology: true,
    });
    console.log('✅ Connected to MongoDB');

    // Test the exact document that Mongoose would create
    const User = require('./src/models/User');
    
    // Create a user instance but don't save yet
    const user = new User({
      usuario: 'testuser456',
      clave: 'password123'
    });

    console.log('Document before save (raw):', user.toObject());
    console.log('Document before save (JSON):', JSON.stringify(user.toObject(), null, 2));

    // Try to save
    await user.save();
    console.log('✅ User saved successfully');

    // Clean up
    await User.deleteOne({ usuario: 'testuser456' });
    console.log('✅ Test user cleaned up');

  } catch (error) {
    console.error('❌ Error:', error);
    if (error.errInfo && error.errInfo.details) {
      console.error('❌ Validation details:', JSON.stringify(error.errInfo.details, null, 2));
    }
  } finally {
    await mongoose.connection.close();
  }
};

testDirectMongoDB();
