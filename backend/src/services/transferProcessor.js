const amqp = require('amqplib');
const Account = require('../models/Account');
const { Double } = require('mongodb');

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
      
      // Declare the transfers queue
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
    if (!this.channel) {
      const connected = await this.connect();
      if (!connected) return;
    }

    console.log('🔄 Starting transfer processing...');
    
    // Set prefetch to process one message at a time
    await this.channel.prefetch(1);

    // Start consuming messages
    await this.channel.consume('transfers', async (message) => {
      if (message !== null) {
        try {
          const transferData = JSON.parse(message.content.toString());
          console.log('📥 Processing transfer:', transferData.transactionId);
          console.log('📊 Transfer data received:', JSON.stringify(transferData, null, 2));
          
          await this.processTransfer(transferData);
          
          // Acknowledge the message
          this.channel.ack(message);
          console.log('✅ Transfer processed successfully:', transferData.transactionId);
          
        } catch (error) {
          console.error('❌ Error processing transfer:', error);
          // Reject and requeue the message for retry
          this.channel.nack(message, false, true);
        }
      }
    });

    console.log('🎯 Transfer processor is now listening for messages...');
  }

  async processTransfer(transferData) {
    const { fromAccountId, toAccountId, amount, description, transactionId } = transferData;

    try {
      // Get both accounts directly
      const fromAccount = await Account.findById(fromAccountId);
      if (!fromAccount) {
        throw new Error('Sender account not found');
      }

      if (fromAccount.saldo < amount) {
        throw new Error('Insufficient balance');
      }

      const toAccount = await Account.findById(toAccountId);
      if (!toAccount) {
        throw new Error('Recipient account not found');
      }

      // Update balances using simple save operations (proven to work)
      const timestamp = new Date();
      
      // Step 1: Add movements to both accounts
      fromAccount.movimientos.push({
        tipo: "transferencia_salida",
        monto: new Double(parseFloat(amount)),
        fecha: timestamp,
        descripcion: description || `Transfer to ${transferData.toUser}`
      });

      toAccount.movimientos.push({
        tipo: "transferencia_entrada", 
        monto: new Double(parseFloat(amount)),
        fecha: timestamp,
        descripcion: description || `Transfer from ${transferData.fromUser}`
      });

      // Step 2: Update balances
      fromAccount.saldo = new Double(fromAccount.saldo - amount);
      toAccount.saldo = new Double(toAccount.saldo + amount);

      // Step 3: Save accounts individually (without session to avoid validation issues)
      await fromAccount.save();
      await toAccount.save();

      console.log(`💸 Transfer completed: $${amount} from ${transferData.fromUser} to ${transferData.toUser}`);
    } catch (error) {
      console.error('❌ Error processing transfer:', error);
      if (error.code === 121) {
        console.error('📋 Schema validation details:', JSON.stringify(error.errInfo, null, 2));
      }
      throw error;
    }
  }

  async close() {
    if (this.channel) await this.channel.close();
    if (this.connection) await this.connection.close();
  }
}

module.exports = TransferProcessor;
