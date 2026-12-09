const mongoose = require('mongoose');

// A lease is the rental agreement between a tenant and one property
const leaseSchema = new mongoose.Schema(
  {
    tenantName: { type: String, required: true, trim: true },
    tenantPhone: { type: String, required: true, trim: true },
    property: { type: mongoose.Schema.Types.ObjectId, ref: 'Property', required: true },
    startDate: { type: Date, required: true },
    endDate: { type: Date, required: true },
    monthlyRent: { type: Number, required: true },
    deposit: { type: Number, default: 0, min: 0 },
    months: { type: Number, required: true },
    totalAmount: { type: Number, required: true },
    isActive: { type: Boolean, default: true },
    owner: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Lease', leaseSchema);
