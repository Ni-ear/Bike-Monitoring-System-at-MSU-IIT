const express = require('express');
const router = express.Router();
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const User = require('../models/User');

// --- REGISTER ROUTE ---
router.post('/register', async (req, res) => {
  try {
    const { username, password, role, serialCode } = req.body;

    // Check if registering as Security Personnel
    if (role === 'Admin') {
      const actualAdminCode = process.env.ADMIN_SERIAL_CODE || 'admin12345';
      
      if (serialCode !== actualAdminCode) {
        return res.status(401).json({ message: 'Invalid Admin Serial Code!' });
      }
    }

    const existingUser = await User.findOne({ username });
    if (existingUser) {
      return res.status(400).json({ message: 'Username already exists' });
    }

    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    const newUser = new User({
      username,
      password: hashedPassword,
      role: role // Saves as 'Admin' or 'User'
    });

    await newUser.save();
    res.status(201).json({ message: 'User registered successfully!' });

  } catch (err) {
    console.error("Registration Error:", err);
    res.status(500).json({ message: 'Server error during registration' });
  }
});

// --- LOGIN ROUTE ---
router.post('/login', async (req, res) => {
  try {
    const { username, password } = req.body;
    const user = await User.findOne({ username });

    if (!user) return res.status(401).json({ message: 'Invalid credentials' });

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) return res.status(401).json({ message: 'Invalid credentials' });

    const tokenSecret = process.env.JWT_SECRET || 'fallbackSecretKey';
    const token = jwt.sign(
      { id: user._id, role: user.role }, 
      tokenSecret, 
      { expiresIn: '24h' }
    );

    res.json({ 
      token, 
      role: user.role, 
      username: user.username 
    });
  } catch (err) {
    res.status(500).json({ message: 'Server error during login' });
  }
});

module.exports = router;