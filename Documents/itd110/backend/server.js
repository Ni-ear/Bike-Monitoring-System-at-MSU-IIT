const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors'); 
const studentRoutes = require('./routes/studentRoutes');

const app = express();

app.use(cors()); 
app.use(express.json());

app.use('/api/students', studentRoutes);

mongoose.connect('mongodb://127.0.0.1:27017/itd110_db')
    .then(() => console.log('Successfully connected to MongoDB'))
    .catch(err => console.error('Could not connect to MongoDB:', err));

const PORT = 5001;
app.listen(PORT, () => console.log(`Server is running on port ${PORT}`));