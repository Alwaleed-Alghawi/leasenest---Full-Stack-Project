require('dotenv').config();
const express = require('express');
const cors = require('cors');
const connectDB = require('./config/db');
const authRoutes = require('./routes/authRoutes');
const propertyRoutes = require('./routes/propertyRoutes');
const leaseRoutes = require('./routes/leaseRoutes');

const app = express();

app.use(cors());
app.use(express.json());

// Simple route to check that the server is running
app.get('/api/health', (req, res) => {
  res.json({ status: 'LeaseNest server is running', studentId: process.env.STUDENT_ID });
});

app.use('/api/auth', authRoutes);
app.use('/api/properties', propertyRoutes);
app.use('/api/leases', leaseRoutes);

// Handles any route that does not exist
app.use((req, res) => {
  res.status(404).json({ message: 'Route not found' });
});

const PORT = process.env.PORT || 5001;

// Connects to the database first, then starts listening for requests
const startServer = async () => {
  await connectDB();
  app.listen(PORT, () => {
    console.log(`LeaseNest server running on port ${PORT}`);
  });
};

startServer();
