const amqp = require('amqplib');
const mongoose = require('mongoose');
const Usuario = require('../models/Usuario');
const Transaction = require('../models/Transaction');
const { Double } = require('mongodb');
const axios = require('axios');

// Conectar a MongoDB
const connectDB = async () => {
  try {
    const mongoUri = `${process.env.MONGO_URI}/${process.env.DB_NAME}?retryWrites=true&w=majority`;
    console.log('🔄 Connecting to MongoDB...');
    await mongoose.connect(mongoUri);
    console.log('✅ Connected to MongoDB');
  } catch (error) {
    console.error('❌ MongoDB connection error:', error);
    process.exit(1);
  }
};

class TransferProcessor {
  constructor() {
    this.connection = null;
    this.channel = null;
  }

  async connect() {
    try {
      console.log('🔄 Connecting transfer processor to RabbitMQ...');
      this.connection = await amqp.connect(process.env.RABBITMQ_URL);
      this.channel = await this.connection.createChannel();
      
      await this.channel.assertQueue('transfers', {
        durable: true
      });
      
      console.log('✅ Transfer processor connected to RabbitMQ');
      return true;
    } catch (error) {
      console.error('❌ Failed to connect transfer processor:', error.message);
      return false;
    }
  }

  async startProcessing() {
    try {
      const connected = await this.connect();
      if (!connected) {
        console.log('⏳ Transfer processor will retry connection later...');
        return;
      }

      await this.channel.prefetch(1);
      
      console.log('👂 Waiting for transfer messages...');
      
      await this.channel.consume('transfers', async (msg) => {
        if (msg !== null) {
          try {
            const transferData = JSON.parse(msg.content.toString());
            console.log('📥 Processing transfer:', transferData.transactionId);
            console.log('📊 Transfer data received:', JSON.stringify(transferData, null, 2));
            
            await this.processTransfer(transferData);
            this.channel.ack(msg);
            
          } catch (error) {
            console.error('❌ Error processing transfer:', error);
            this.channel.nack(msg, false, false); // Don't requeue failed messages
          }
        }
      });
      
    } catch (error) {
      console.error('❌ Error starting transfer processor:', error);
    }
  }

  async processTransfer(transferData) {
    const { fromUserId, toUserId, amount, description, transactionId } = transferData;

    try {
      // Get both users
      const fromUser = await Usuario.findById(fromUserId);
      if (!fromUser) {
        throw new Error('Sender not found');
      }

      if (fromUser.saldo < amount) {
        throw new Error('Insufficient balance');
      }

      const toUser = await Usuario.findById(toUserId);
      if (!toUser) {
        throw new Error('Recipient not found');
      }

      // Update balances using BSON Double
      fromUser.saldo = new Double(fromUser.saldo - amount);
      toUser.saldo = new Double(toUser.saldo + amount);

      // Save both users
      await fromUser.save();
      await toUser.save();

      console.log(`💸 Transfer completed: $${amount} from ${transferData.fromUser} to ${transferData.toUser}`);
      console.log(`💰 New balances - ${transferData.fromUser}: $${fromUser.saldo}, ${transferData.toUser}: $${toUser.saldo}`);

      // Create transaction records for both sender and recipient
      try {
        // Get account IDs - assuming account ID is the same as user ID for simplicity
        const fromAccountId = fromUserId;
        const toAccountId = toUserId;

        // Create outgoing transaction for sender
        const outgoingTransaction = new Transaction({
          transactionId: transactionId,
          fromAccountId: fromAccountId,
          toAccountId: toAccountId,
          fromUserId: fromUserId,
          toUserId: toUserId,
          amount: amount,
          type: 'transferencia_salida',
          description: description || `Transfer to ${transferData.toUser}`,
          status: 'completed',
          createdAt: new Date()
        });

        // Create incoming transaction for recipient
        const incomingTransaction = new Transaction({
          transactionId: transactionId + '_in',
          fromAccountId: fromAccountId,
          toAccountId: toAccountId,
          fromUserId: fromUserId,
          toUserId: toUserId,
          amount: amount,
          type: 'transferencia_entrada',
          description: description || `Transfer from ${transferData.fromUser}`,
          status: 'completed',
          createdAt: new Date()
        });

        await outgoingTransaction.save();
        await incomingTransaction.save();

        console.log(`✅ Transaction records created: ${transactionId}`);
      } catch (transactionError) {
        console.error('❌ Error creating transaction records:', transactionError);
        // Don't fail the transfer if transaction recording fails
      }

      // Send notification to Kong
      try {
        const kongData = {
          transactionId: transactionId,
          routeId: '8f4b089f-0707-40f9-8a12-6a3b40a7c7ed', // Tu ID de ruta Kong
          fromUser: transferData.fromUser,
          toUser: transferData.toUser,
          amount: amount,
          description: description,
          status: 'completed',
          timestamp: new Date().toISOString(),
          newBalances: {
            sender: fromUser.saldo,
            recipient: toUser.saldo
          },
          metadata: {
            processedBy: 'BankCore-RabbitMQ',
            source: 'transfer-processor',
            userAgent: 'BankCore/1.0'
          }
        };

        console.log('🔄 Sending transfer notification to Kong...');
        const kongUrl = process.env.KONG_PROXY_URL || 'https://kong-1104233a0aussmorp.kongcloud.dev/core';
        console.log(`🎯 Kong URL: ${kongUrl}/api/transfers/completed`);
        
        const response = await axios.post(`${kongUrl}/api/transfers/completed`, kongData, {
          headers: { 
            'Content-Type': 'application/json',
            'X-Kong-Route-Id': '8f4b089f-0707-40f9-8a12-6a3b40a7c7ed',
            'User-Agent': 'BankCore-TransferProcessor/1.0'
          },
          timeout: 10000
        });
        
        console.log('✅ Kong notification sent successfully');
        console.log(`📈 Kong response status: ${response.status}`);
        console.log(`📊 Kong response headers:`, response.headers);
      } catch (kongError) {
        console.log('⚠️ Kong notification failed (transfer still completed):', kongError.message);
        if (kongError.response) {
          console.log(`❌ Kong error status: ${kongError.response.status}`);
          console.log(`❌ Kong error data:`, kongError.response.data);
        }
      }

    } catch (error) {
      console.error('❌ Error processing transfer:', error);
      throw error;
    }
  }

  async close() {
    if (this.channel) await this.channel.close();
    if (this.connection) await this.connection.close();
    await mongoose.connection.close();
  }
}

module.exports = TransferProcessor;

// Ejecutar el procesador si este archivo se ejecuta directamente
if (require.main === module) {
  console.log('🚀 Starting Transfer Processor...');
  
  const processor = new TransferProcessor();
  
  const start = async () => {
    try {
      // Primero conectar a MongoDB
      await connectDB();
      
      const connected = await processor.connect();
      if (connected) {
        await processor.startProcessing();
        console.log('🔄 Transfer processor is now listening for transfers...');
      } else {
        console.error('❌ Failed to start transfer processor');
        process.exit(1);
      }
    } catch (error) {
      console.error('❌ Error starting transfer processor:', error);
      process.exit(1);
    }
  };
  
  // Manejo graceful shutdown
  process.on('SIGTERM', async () => {
    console.log('🛑 Received SIGTERM, shutting down gracefully...');
    await processor.close();
    process.exit(0);
  });
  
  process.on('SIGINT', async () => {
    console.log('🛑 Received SIGINT, shutting down gracefully...');
    await processor.close();
    process.exit(0);
  });
  
  start();
}
