const mongoose = require('mongoose');

// A property (apartment, villa or studio) that can be rented
const propertySchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true },
    address: { type: String, required: true, trim: true },
    city: { type: String, required: true, trim: true },
    type: { type: String, enum: ['Apartment', 'Villa', 'Studio'], required: true },
    monthlyRent: { type: Number, required: true, min: 1 },
    bedrooms: { type: Number, required: true, min: 0 },
    isFurnished: { type: Boolean, default: false },
    amenities: { type: [String], default: [] },
    availableFrom: { type: Date, default: Date.now },
    isAvailable: { type: Boolean, default: true },
    latitude: { type: Number, min: -90, max: 90 },
    longitude: { type: Number, min: -180, max: 180 },
    imageUrl: { type: String, default: '', maxlength: 500 },
    owner: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Property', propertySchema);
