const mongoose = require('mongoose');

// Connects the app to the MongoDB Atlas database (database name uses the student ID)
const connectDB = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI, {
      dbName: `leasenest_${process.env.STUDENT_ID}`,
    });
    console.log('MongoDB connected');
  } catch (error) {
    console.log('MongoDB connection failed:', error.message);
    process.exit(1);
  }
};

module.exports = connectDB;
