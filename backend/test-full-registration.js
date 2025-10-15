const mongoose = require('mongoose');
require('dotenv').config();

const testFullRegistration = async () => {
  try {
    // Connect directly to MongoDB
    await mongoose.connect('mongodb+srv://mateo:mateo@clusterudla01.ppkkfmd.mongodb.net/bancoDigital', {
      useNewUrlParser: true,
      useUnifiedTopology: true,
    });
    console.log('✅ Connected to MongoDB');

    const User = require('./src/models/User');
    const Account = require('./src/models/Account');
    
    const username = 'fulltest123';
    const password = 'password123';

    // Test full registration flow
    console.log('🔄 Testing full registration flow...');

    // 1. Create user
    const user = new User({
      usuario: username,
      clave: password,
      fecha_creacion: new Date()
    });

    console.log('About to save user document:', JSON.stringify(user.toObject(), null, 2));
    await user.save();
    console.log('✅ User saved successfully');

    // 2. Create account
    const account = new Account({
      usuario: username,
      saldo: 100.01,
      movimientos: [{
        tipo: "depósito",
        monto: 100.01,
        fecha: new Date(),
        descripcion: "Depósito inicial"
      }]
    });

    console.log('About to save account document:', JSON.stringify(account.toObject(), null, 2));
    await account.save();
    console.log('✅ Account saved successfully');

    console.log('\n🎉 FULL REGISTRATION FLOW COMPLETED SUCCESSFULLY!');
    console.log('User ID:', user._id);
    console.log('Account Number:', account.accountNumber);
    console.log('Balance:', account.saldo);

    // Clean up
    await User.deleteOne({ usuario: username });
    await Account.deleteOne({ usuario: username });
    console.log('✅ Test data cleaned up');

  } catch (error) {
    console.error('❌ Error:', error);
    if (error.errInfo && error.errInfo.details) {
      console.error('❌ Validation details:', JSON.stringify(error.errInfo.details, null, 2));
    }
  } finally {
    await mongoose.connection.close();
    console.log('✅ MongoDB connection closed');
  }
};

testFullRegistration();
