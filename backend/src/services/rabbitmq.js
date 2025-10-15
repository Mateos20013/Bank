const amqp = require('amqplib');
const axios = require('axios');

let connection = null;
let channel = null;

// Kong Configuration
const KONG_PROXY_URL = 'https://kong-1104233a0aussmorp.kongcloud.dev';

const connectRabbitMQ = async () => {
  try {
    if (connection && channel) {
      return { connection, channel };
    }
    
    console.log('Attempting to connect to RabbitMQ:', process.env.RABBITMQ_URL);
    connection = await amqp.connect(process.env.RABBITMQ_URL);
    channel = await connection.createChannel();
    
    // Declare the transfers queue
    await channel.assertQueue('transfers', {
      durable: true
    });
    
    console.log('✅ RabbitMQ connection established');
    return { connection, channel };
  } catch (error) {
    console.error('❌ Failed to connect to RabbitMQ:', error.message);
    throw error;
  }
};

const publishTransfer = async (transferData) => {
  try {
    // Initialize RabbitMQ connection only when needed
    if (!channel) {
      await connectRabbitMQ();
    }

    // Send to Kong first
    console.log('🔄 Sending transfer to Kong:', KONG_PROXY_URL);
    try {
      await axios.post(`${KONG_PROXY_URL}/api/transfers`, transferData, {
        headers: {
          'Content-Type': 'application/json'
        },
        timeout: 5000
      });
      console.log('✅ Transfer sent to Kong successfully');
    } catch (kongError) {
      console.log('⚠️ Kong transfer failed, continuing with RabbitMQ:', kongError.message);
    }
    
    const message = JSON.stringify(transferData);
    
    channel.sendToQueue('transfers', Buffer.from(message), {
      persistent: true,
      messageId: transferData.transactionId,
      timestamp: Date.now()
    });
    
    console.log('📤 Transfer message published:', transferData.transactionId);
    return true;
  } catch (error) {
    console.error('❌ Failed to publish transfer:', error);
    throw error;
  }
};

const getChannel = () => channel;
const getConnection = () => connection;

// Graceful shutdown
process.on('SIGINT', async () => {
  if (channel) await channel.close();
  if (connection) await connection.close();
  process.exit(0);
});

module.exports = {
  connectRabbitMQ,
  publishTransfer,
  getChannel,
  getConnection
};
