const mongoose = require('mongoose');
const { Double } = require('mongodb');

// Connect to MongoDB
const connectMongoDB = async () => {
  try {
    const mongoURI = "mongodb+srv://mateo:mateo@clusterudla01.ppkkfmd.mongodb.net/bancoDigital";
    console.log('Connecting to:', mongoURI);
    
    await mongoose.connect(mongoURI);
    console.log('✅ Connected to MongoDB');
  } catch (error) {
    console.error('❌ MongoDB connection error:', error);
    process.exit(1);
  }
};

const testAccountCreation = async () => {
  await connectMongoDB();

  try {
    // Import models
    const Account = require('./src/models/Account');

    // Test account data using exactly the same format that worked in our previous tests
    const accountData = {
      usuario: "testaccount123",
      saldo: 150.01, // Using decimal value that worked before
      movimientos: [{
        tipo: "depósito",
        monto: 150.01, // Using decimal value that worked before
        fecha: new Date(),
        descripcion: "Depósito inicial"
      }]
    };

    console.log('Testing account creation with decimal values...');
    console.log('Account data:', JSON.stringify(accountData, null, 2));

    // Create account
    const account = new Account(accountData);
    console.log('Account before save:', JSON.stringify(account.toObject(), null, 2));
    
    await account.save();
    console.log('✅ Account created successfully!');

    // Clean up test data
    await Account.deleteOne({ usuario: "testaccount123" });
    console.log('✅ Test data cleaned up');

  } catch (error) {
    console.error('❌ Account creation test failed:', error);
  } finally {
    await mongoose.connection.close();
    console.log('✅ MongoDB connection closed');
  }
};

testAccountCreation();
