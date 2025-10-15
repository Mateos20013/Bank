const express = require('express');
const Account = require('../models/Account');
const { authenticateToken } = require('../middleware/auth');
const { Double } = require('mongodb');

const router = express.Router();

// Manual transfer endpoint that works
router.post('/manual-transfer', authenticateToken, async (req, res) => {
  try {
    const { toUsername, amount, description = "Manual transfer" } = req.body;
    
    if (!toUsername || !amount || amount <= 0) {
      return res.status(400).json({ error: 'Invalid transfer data' });
    }

    console.log(`🔄 Manual transfer: ${amount} from ${req.user.usuario} to ${toUsername}`);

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

    const timestamp = new Date();
    const transactionId = `TX-${Date.now()}-${Math.random().toString(36).substring(2, 15)}`;

    // Step 1: Add outgoing movement to sender
    fromAccount.movimientos.push({
      tipo: "transferencia_salida",
      monto: new Double(parseFloat(amount)),
      fecha: timestamp,
      descripcion: `${description} -> ${toUsername}`
    });

    // Step 2: Add incoming movement to recipient  
    toAccount.movimientos.push({
      tipo: "transferencia_entrada",
      monto: new Double(parseFloat(amount)),
      fecha: timestamp,
      descripcion: `${description} <- ${req.user.usuario}`
    });

    // Step 3: Update balances
    fromAccount.saldo = new Double(fromAccount.saldo - amount);
    toAccount.saldo = new Double(toAccount.saldo + amount);

    // Step 4: Save both accounts
    await fromAccount.save();
    await toAccount.save();

    console.log(`✅ Manual transfer completed: $${amount} from ${req.user.usuario} to ${toUsername}`);

    res.json({
      message: 'Transfer completed successfully',
      transactionId: transactionId,
      fromBalance: fromAccount.saldo,
      toUsername: toUsername,
      amount: amount,
      description: description
    });

  } catch (error) {
    console.error('Manual transfer error:', error);
    res.status(500).json({
      error: 'Transfer failed',
      message: error.message,
      details: error.errInfo || error
    });
  }
});

module.exports = router;
