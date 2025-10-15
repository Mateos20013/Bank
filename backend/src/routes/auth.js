const express = require('express');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const Usuario = require('../models/Usuario');
const { validateRegistration, validateLogin } = require('../middleware/validation');
const { authenticateToken } = require('../middleware/auth');
const { Double } = require('mongodb');

const router = express.Router();

// Register endpoint
router.post('/register', validateRegistration, async (req, res) => {
  try {
    const { nombre, apellido, usuario, email, password } = req.body;

    // Check if user already exists
    const existingUser = await Usuario.findOne({ 
      $or: [{ usuario: usuario }, { email: email }] 
    });

    if (existingUser) {
      return res.status(400).json({
        error: 'User already exists',
        message: 'Username or email is already taken'
      });
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(password, 12);

    // Create user document directly for MongoDB
    const userDocument = {
      nombre: nombre,
      apellido: apellido,
      usuario: usuario,
      email: email,
      contrasena: hashedPassword,
      saldo: new Double(100.0)
    };

    // Insert directly using MongoDB driver
    const db = Usuario.db;
    const result = await db.collection('usuarios').insertOne(userDocument);

    console.log(`✅ New user registered: ${usuario} with $100 initial balance`);

    // Get the created user
    const createdUser = await Usuario.findById(result.insertedId);

    // Generate JWT token
    const token = jwt.sign(
      { 
        userId: createdUser._id,
        username: createdUser.usuario
      },
      process.env.JWT_SECRET,
      { expiresIn: '24h' }
    );

    res.status(201).json({
      message: 'User registered successfully',
      token,
      user: {
        _id: createdUser._id,
        nombre: createdUser.nombre,
        apellido: createdUser.apellido,
        usuario: createdUser.usuario,
        email: createdUser.email,
        saldo: createdUser.saldo,
        accountNumber: createdUser.accountNumber
      }
    });

  } catch (error) {
    console.error('Registration error:', error);
    console.error('Error details:', JSON.stringify(error, null, 2));
    res.status(500).json({
      error: 'Registration failed',
      message: error.message
    });
  }
});

// Login endpoint
router.post('/login', validateLogin, async (req, res) => {
  try {
    const { usuario, password } = req.body;

    console.log('Login attempt for usuario:', usuario);

    // Find user by username
    const user = await Usuario.findOne({ usuario: usuario });
    
    console.log('User found:', user ? 'Yes' : 'No');

    if (!user) {
      return res.status(401).json({
        error: 'Invalid credentials',
        message: 'Username or password is incorrect'
      });
    }

    // Check password
    console.log('Checking password...');
    const validPassword = await bcrypt.compare(password, user.contrasena);
    console.log('Password valid:', validPassword);

    if (!validPassword) {
      return res.status(401).json({
        error: 'Invalid credentials',
        message: 'Username or password is incorrect'
      });
    }

    // Generate JWT token
    const token = jwt.sign(
      { 
        userId: user._id.toString(),
        username: user.usuario,
        usuario: user.usuario
      },
      process.env.JWT_SECRET,
      { expiresIn: '7d' }
    );

    console.log(`✅ Login successful for user: ${usuario}`);

    res.json({
      message: 'Login successful',
      user: {
        _id: user._id,
        usuario: user.usuario,
        email: user.email,
        nombre: user.nombre,
        apellido: user.apellido,
        saldo: user.saldo,
        accountNumber: user.accountNumber,
        isActive: true,
        createdAt: new Date(),
        updatedAt: new Date()
      },
      token: token
    });

  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({
      error: 'Login failed',
      message: 'An unexpected error occurred'
    });
  }
});

// Verify token endpoint
router.get('/verify', authenticateToken, async (req, res) => {
  try {
    // If we reach here, the token is valid (middleware passed)
    const user = await Usuario.findOne({ usuario: req.user.usuario });
    
    if (!user) {
      return res.status(404).json({
        error: 'User not found',
        message: 'Token valid but user not found'
      });
    }

    res.json({
      valid: true,
      user: {
        _id: user._id,
        usuario: user.usuario,
        email: user.email,
        nombre: user.nombre,
        apellido: user.apellido,
        saldo: user.saldo,
        accountNumber: user.accountNumber,
        isActive: true,
        createdAt: new Date(),
        updatedAt: new Date()
      }
    });

  } catch (error) {
    console.error('Token verification error:', error);
    res.status(500).json({
      error: 'Verification failed',
      message: 'An unexpected error occurred'
    });
  }
});

module.exports = router;
