const express = require('express');
const Usuario = require('../models/Usuario');
const { authenticateToken } = require('../middleware/auth');
const { validateTransfer } = require('../middleware/validation');
const { publishTransfer } = require('../services/rabbitmq');
const { Double } = require('mongodb');

const router = express.Router();

// Get account balance
router.get('/accounts/balance', authenticateToken, async (req, res) => {
  try {
    console.log(`🔍 Getting balance for user: ${req.user.usuario}`);
    
    const user = await Usuario.findOne({ usuario: req.user.usuario });
    
    if (!user) {
      return res.status(404).json({
        error: 'Account not found',
        message: 'Your account was not found'
      });
    }

    console.log(`💰 Balance for ${req.user.usuario}: $${user.saldo}`);
    
    res.json({
      balance: user.saldo,
      currency: 'USD'
    });

  } catch (error) {
    console.error('Error getting balance:', error);
    res.status(500).json({
      error: 'Failed to get balance',
      message: error.message
    });
  }
});

// Get account transactions
router.get('/accounts/transactions', authenticateToken, async (req, res) => {
  try {
    console.log(`📋 Getting transactions for user: ${req.user.usuario}`);
    
    const user = await Usuario.findOne({ usuario: req.user.usuario });
    
    if (!user) {
      return res.status(404).json({
        error: 'Account not found',
        message: 'Your account was not found'
      });
    }

    // For now, return empty transactions array since we haven't implemented transaction history yet
    console.log(`📊 Returning empty transactions for ${req.user.usuario}`);
    
    res.json({
      transactions: [],
      total: 0
    });

  } catch (error) {
    console.error('Error getting transactions:', error);
    res.status(500).json({
      error: 'Failed to get transactions',
      message: error.message
    });
  }
});

// Create transfer (with RabbitMQ + Kong)
router.post('/create', authenticateToken, validateTransfer, async (req, res) => {
  try {
    const { toUsername, amount, description } = req.body;

    console.log(`🔄 Transfer request: ${amount} from ${req.user.usuario} to ${toUsername}`);

    // Find both users
    const fromUser = await Usuario.findOne({ usuario: req.user.usuario });
    const toUser = await Usuario.findOne({ usuario: toUsername });

    if (!fromUser) {
      return res.status(404).json({
        error: 'Account not found',
        message: 'Your account was not found'
      });
    }

    if (!toUser) {
      return res.status(404).json({
        error: 'Recipient not found',
        message: 'Recipient username does not exist'
      });
    }

    if (fromUser.saldo < amount) {
      return res.status(400).json({
        error: 'Insufficient balance',
        message: `Available balance: $${fromUser.saldo.toFixed(2)}`
      });
    }

    // Check if sender is trying to send to themselves
    if (fromUser.usuario === toUser.usuario) {
      return res.status(400).json({
        error: 'Invalid transfer',
        message: 'Cannot transfer to yourself'
      });
    }

    // Generate transaction ID
    const transactionId = `TX-${Date.now()}-${Math.random().toString(36).substring(2, 15)}`;

    // Prepare transfer data for RabbitMQ
    const transferData = {
      transactionId: transactionId,
      fromUserId: fromUser._id.toString(),
      toUserId: toUser._id.toString(),
      fromUser: fromUser.usuario,
      toUser: toUser.usuario,
      amount: parseFloat(amount),
      description: description || `Transfer from ${fromUser.usuario} to ${toUser.usuario}`,
      timestamp: new Date().toISOString()
    };

    // Publish to RabbitMQ for processing
    await publishTransfer(transferData);

    console.log(`📤 Transfer queued: ${transactionId}`);

    res.status(202).json({
      message: 'Transfer request submitted successfully',
      transactionId: transactionId,
      status: 'pending'
    });

  } catch (error) {
    console.error('Transfer creation error:', error);
    res.status(500).json({
      error: 'Internal server error',
      message: 'Failed to process transfer request'
    });
  }
});

// Get account balance and info
router.get('/balance', authenticateToken, async (req, res) => {
  try {
    const user = await Usuario.findOne({ usuario: req.user.usuario });
    
    if (!user) {
      return res.status(404).json({
        error: 'Account not found',
        message: 'User account not found'
      });
    }

    res.json({
      accountNumber: user.accountNumber,
      balance: user.saldo,
      accountType: 'savings',
      isActive: true,
      nombre: user.nombre,
      apellido: user.apellido,
      usuario: user.usuario
    });

  } catch (error) {
    console.error('Get balance error:', error);
    res.status(500).json({
      error: 'Failed to get balance',
      message: error.message
    });
  }
});

module.exports = router;
