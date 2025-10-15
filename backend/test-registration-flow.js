const mongoose = require('mongoose');
const { Double } = require('mongodb');
require('dotenv').config();

// Connect to MongoDB
const connectMongoDB = async () => {
  try {
    const mongoURI = "mongodb+srv://mateo:mateo@clusterudla01.ppkkfmd.mongodb.net/bancoDigital";
    console.log('Connecting to:', mongoURI);
    
    await mongoose.connect(mongoURI, {
      useNewUrlParser: true,
      useUnifiedTopology: true,
    });
    console.log('✅ Connected to MongoDB');
  } catch (error) {
    console.error('❌ MongoDB connection error:', error);
    process.exit(1);
  }
};

const testRegistration = async () => {
  await connectMongoDB();

  try {
    // Import models
    const User = require('./src/models/User');
    const Account = require('./src/models/Account');

    // Test user data
    const randomUser = `testuser${Date.now()}`;
    const userData = {
      usuario: randomUser,
      clave: "password123"
    };

    console.log('Testing user registration with new schema...');
    console.log('User data:', userData);

    // Create user
    const user = new User(userData);
    console.log('User before save:', user);
    await user.save();
    console.log('✅ User created successfully:', user.toJSON());

    // Create account for user
    const accountData = {
      usuario: user.usuario,
      saldo: 100.01, // Use the same decimal value that worked
      movimientos: [{
        tipo: "depósito",
        monto: 100.01, // Use the same decimal value that worked
        fecha: new Date(),
        descripcion: "Depósito inicial"
      }]
    };

    const account = new Account(accountData);
    await account.save();
    console.log('✅ Account created successfully:', account.toJSON());

    console.log('\n🎉 Registration flow completed successfully!');

    // Clean up test data
    await User.deleteOne({ usuario: randomUser });
    await Account.deleteOne({ usuario: randomUser });
    console.log('✅ Test data cleaned up');

  } catch (error) {
    console.error('❌ Registration test failed:', error);
  } finally {
    await mongoose.connection.close();
    console.log('✅ MongoDB connection closed');
  }
};

testRegistration();
