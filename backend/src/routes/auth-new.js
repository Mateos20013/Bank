const express = require('express');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const Usuario = require('../models/Usuario');
const { validateRegistration, validateLogin } = require('../middleware/validation');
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

    // Create new user with initial balance
    const newUser = new Usuario({
      nombre: nombre,
      apellido: apellido,
      usuario: usuario,
      email: email,
      contrasena: hashedPassword,
      saldo: new Double(100.0) // Todos empiezan con $100
    });

    await newUser.save();

    console.log(`✅ New user registered: ${usuario} with $100 initial balance`);

    res.status(201).json({
      message: 'User registered successfully',
      user: {
        _id: newUser._id,
        nombre: newUser.nombre,
        apellido: newUser.apellido,
        usuario: newUser.usuario,
        email: newUser.email,
        saldo: newUser.saldo,
        accountNumber: newUser.accountNumber
      }
    });

  } catch (error) {
    console.error('Registration error:', error);
    res.status(500).json({
      error: 'Registration failed',
      message: error.message
    });
  }
});

// Login endpoint
router.post('/login', validateLogin, async (req, res) => {
  try {
    const { username, password } = req.body;

    console.log('Login attempt for username:', username);

    // Find user by username
    const user = await Usuario.findOne({ usuario: username });
    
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

    console.log(`✅ Login successful for user: ${username}`);

    res.json({
      message: 'Login successful',
      user: {
        _id: user._id,
        username: user.usuario,
        email: user.email,
        firstName: user.nombre,
        lastName: user.apellido,
        isActive: true,
        createdAt: new Date(),
        updatedAt: new Date()
      },
      account: {
        accountNumber: user.accountNumber,
        balance: user.saldo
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

module.exports = router;
