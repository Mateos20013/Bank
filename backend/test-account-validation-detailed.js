const mongoose = require('mongoose');
const { Double } = require('mongodb');
require('dotenv').config();

const testAccountValidation = async () => {
  try {
    // Connect directly to MongoDB
    await mongoose.connect('mongodb+srv://mateo:mateo@clusterudla01.ppkkfmd.mongodb.net/bancoDigital', {
      useNewUrlParser: true,
      useUnifiedTopology: true,
    });
    console.log('✅ Connected to MongoDB');

    // Test the exact account document that Mongoose would create
    const Account = require('./src/models/Account');
    
    // Create an account instance but don't save yet
    const account = new Account({
      usuario: 'testuser789',
      saldo: 100.01,
      movimientos: [{
        tipo: "depósito",
        monto: 100.01,
        fecha: new Date(),
        descripcion: "Depósito inicial"
      }]
    });

    console.log('Account document before save (raw):', account.toObject());
    console.log('Account document before save (JSON):', JSON.stringify(account.toObject(), null, 2));

    // Try to save
    await account.save();
    console.log('✅ Account saved successfully');

    // Clean up
    await Account.deleteOne({ usuario: 'testuser789' });
    console.log('✅ Test account cleaned up');

  } catch (error) {
    console.error('❌ Error:', error);
    if (error.errInfo && error.errInfo.details) {
      console.error('❌ Validation details:', JSON.stringify(error.errInfo.details, null, 2));
    }
  } finally {
    await mongoose.connection.close();
  }
};

testAccountValidation();
