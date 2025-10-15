const { MongoClient, Double } = require('mongodb');

const testDirectInsert = async () => {
  const uri = "mongodb+srv://mateo:mateo@clusterudla01.ppkkfmd.mongodb.net/bancoDigital";
  const client = new MongoClient(uri);

  try {
    await client.connect();
    console.log('✅ Connected to MongoDB');

    const db = client.db('bancoDigital');
    const collection = db.collection('cuentas');

    // Test data that should work based on our validation tests
    const accountDoc = {
      usuario: "testdirect123",
      saldo: 100.01, // Decimal value
      movimientos: [{
        tipo: "depósito",
        monto: 100.01, // Decimal value
        fecha: new Date(),
        descripcion: "Depósito inicial"
      }]
    };

    console.log('Testing direct MongoDB insert...');
    console.log('Document:', JSON.stringify(accountDoc, null, 2));

    const result = await collection.insertOne(accountDoc);
    console.log('✅ Document inserted:', result.insertedId);

    // Clean up
    await collection.deleteOne({ _id: result.insertedId });
    console.log('✅ Test data cleaned up');

  } catch (error) {
    console.error('❌ Insert failed:', error);
  } finally {
    await client.close();
    console.log('✅ MongoDB connection closed');
  }
};

testDirectInsert();
