const express = require('express');
const Account = require('../models/Account');
const User = require('../models/User');
const { authenticateToken } = require('../middleware/auth');
const { validateTransfer } = require('../middleware/validation');
const { Double } = require('mongodb');

const router = express.Router();

// Create transfer (WORKING VERSION - Direct processing)
router.post('/create', authenticateToken, validateTransfer, async (req, res) => {
  try {
    const { toUsername, amount, description = "Transfer" } = req.body;

    console.log(`🔄 Direct transfer: ${amount} from ${req.user.usuario} to ${toUsername}`);

    // Find both accounts
    const fromAccount = await Account.findOne({ usuario: req.user.usuario });
    const toAccount = await Account.findOne({ usuario: toUsername });

    if (!fromAccount) {
      return res.status(404).json({ error: 'Your account not found' });
    }

    if (!toAccount) {
      return res.status(404).json({ error: 'Recipient account not found' });
    }

    if (fromAccount.saldo < amount) {
      return res.status(400).json({ error: 'Insufficient balance' });
    }

    // Check if sender is trying to send to themselves
    if (fromAccount.usuario === toAccount.usuario) {
      return res.status(400).json({ error: 'Cannot transfer to yourself' });
    }

    const timestamp = new Date();
    const transactionId = `TX-${Date.now()}-${Math.random().toString(36).substring(2, 15)}`;

    // Step 1: Add movements to both accounts
    fromAccount.movimientos.push({
      tipo: "transferencia_salida",
      monto: new Double(parseFloat(amount)),
      fecha: timestamp,
      descripcion: `${description} -> ${toUsername}`
    });

    toAccount.movimientos.push({
      tipo: "transferencia_entrada",
      monto: new Double(parseFloat(amount)),
      fecha: timestamp,
      descripcion: `${description} <- ${req.user.usuario}`
    });

    // Step 2: Update balances
    fromAccount.saldo = new Double(fromAccount.saldo - amount);
    toAccount.saldo = new Double(toAccount.saldo + amount);

    // Step 3: Save both accounts
    await fromAccount.save();
    await toAccount.save();

    // Step 4: Send notification to Kong (optional)
    try {
      const transferData = {
        transactionId,
        fromUser: req.user.usuario,
        toUser: toUsername,
        amount: parseFloat(amount),
        description,
        timestamp: timestamp.toISOString(),
        status: 'completed'
      };

      console.log('🔄 Sending transfer to Kong:', 'https://kong-1104233a0aussmorp.kongcloud.dev');
      const axios = require('axios');
      await axios.post('https://kong-1104233a0aussmorp.kongcloud.dev/api/transfers', transferData, {
        headers: { 'Content-Type': 'application/json' },
        timeout: 5000
      });
      console.log('✅ Transfer sent to Kong successfully');
    } catch (kongError) {
      console.log('⚠️ Kong notification failed (continuing):', kongError.message);
    }

    console.log(`✅ Transfer completed: $${amount} from ${req.user.usuario} to ${toUsername}`);

    res.json({
      message: 'Transfer completed successfully',
      transactionId: transactionId,
      status: 'completed',
      fromBalance: fromAccount.saldo,
      toUsername: toUsername,
      amount: amount
    });

  } catch (error) {
    console.error('Transfer error:', error);
    res.status(500).json({
      error: 'Transfer failed',
      message: error.message
    });
  }
});

// Get user's transfers
router.get('/history', authenticateToken, async (req, res) => {
  try {
    const account = await Account.findOne({ usuario: req.user.usuario });
    if (!account) {
      return res.status(404).json({
        error: 'Account not found',
        message: 'User account not found'
      });
    }

    // Filtrar movimientos de transferencia
    const transfers = account.movimientos.filter(mov => 
      mov.tipo === 'transferencia_entrada' || mov.tipo === 'transferencia_salida'
    ).sort((a, b) => new Date(b.fecha) - new Date(a.fecha));

    res.json({
      transfers: transfers.map(transfer => ({
        id: transfer._id,
        type: transfer.tipo,
        amount: parseFloat(transfer.monto),
        description: transfer.descripcion,
        date: transfer.fecha,
        status: 'completed'
      }))
    });

  } catch (error) {
    console.error('Transfer history error:', error);
    res.status(500).json({
      error: 'Internal server error',
      message: 'Failed to retrieve transfer history'
    });
  }
});

// Get pending transfers
router.get('/pending', authenticateToken, async (req, res) => {
  try {
    // En esta implementación, asumimos que las transferencias se procesan inmediatamente
    // En una implementación real, tendrías una tabla de transferencias pendientes
    res.json({
      pendingTransfers: []
    });

  } catch (error) {
    console.error('Pending transfers error:', error);
    res.status(500).json({
      error: 'Internal server error',
      message: 'Failed to retrieve pending transfers'
    });
  }
});

module.exports = router;
