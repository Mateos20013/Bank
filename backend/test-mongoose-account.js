const mongoose = require('mongoose');

// Connect to MongoDB
const connectMongoDB = async () => {
  try {
    const mongoURI = "mongodb+srv://mateo:mateo@clusterudla01.ppkkfmd.mongodb.net/bancoDigital";
    await mongoose.connect(mongoURI);
    console.log('✅ Connected to MongoDB');
  } catch (error) {
    console.error('❌ MongoDB connection error:', error);
    process.exit(1);
  }
};

const testMongooseAccount = async () => {
  await connectMongoDB();

  try {
    // Create account schema exactly like the working version
    const movimientoSchema = new mongoose.Schema({
      tipo: {
        type: String,
        required: true,
        enum: ["depósito", "transferencia_entrada", "transferencia_salida"]
      },
      monto: {
        type: Number,
        required: true,
        min: [0.01, 'Monto debe ser mayor a 0']
      },
      fecha: {
        type: Date,
        required: true,
        default: Date.now
      },
      descripcion: {
        type: String,
        required: true
      }
    }, { _id: false });

    const accountSchema = new mongoose.Schema({
      usuario: {
        type: String,
        required: true,
        unique: true
      },
      saldo: {
        type: Number,
        required: true,
        default: 100.00,
        min: [0, 'Saldo no puede ser negativo']
      },
      movimientos: {
        type: [movimientoSchema],
        required: true,
        default: function() {
          return [{
            tipo: "depósito",
            monto: 100.01,
            fecha: new Date(),
            descripcion: "Depósito inicial"
          }];
        }
      }
    }, {
      collection: 'cuentas',
      strict: true,
      versionKey: false
    });

    const TestAccount = mongoose.model('TestAccount', accountSchema);

    // Test data
    const accountData = {
      usuario: "testmongoose123",
      saldo: 100.01,
      movimientos: [{
        tipo: "depósito",
        monto: 100.01,
        fecha: new Date(),
        descripcion: "Depósito inicial"
      }]
    };

    console.log('Testing Mongoose account creation...');
    console.log('Account data:', JSON.stringify(accountData, null, 2));

    const account = new TestAccount(accountData);
    console.log('Account before save:', JSON.stringify(account.toObject(), null, 2));
    
    await account.save();
    console.log('✅ Account created successfully with Mongoose!');

    // Clean up
    await TestAccount.deleteOne({ usuario: "testmongoose123" });
    console.log('✅ Test data cleaned up');

  } catch (error) {
    console.error('❌ Mongoose account test failed:', error);
  } finally {
    await mongoose.connection.close();
    console.log('✅ MongoDB connection closed');
  }
};

testMongooseAccount();
