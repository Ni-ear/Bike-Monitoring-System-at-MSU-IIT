const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
require('dotenv').config();

const studentRoutes = require('./routes/studentRoutes');
const authRoutes = require('./routes/authRoutes');

const app = express();

// Middleware
app.use(cors());
app.use(express.json());

// Routes
app.use('/api/students', studentRoutes);
app.use('/api/auth', authRoutes);

// MongoDB connection and active Index Cleaning
mongoose.connect(process.env.MONGODB_URI)
  .then(async () => {
    console.log('Successfully connected to MongoDB');
    try {
      // Force Mongoose to sync and clear old ghost collection settings
      await mongoose.model('Student').cleanIndexes();
      console.log('Database collection indexes sync completed.');
    } catch (err) {
      console.warn('Index clean warning (safe to ignore if collection is new):', err.message);
    }
  })
  .catch(err => console.error('Could not connect to MongoDB:', err));

// Start server
const PORT = process.env.PORT || 5001;
app.listen(PORT, () => console.log(`Server is running on port ${PORT}`));
