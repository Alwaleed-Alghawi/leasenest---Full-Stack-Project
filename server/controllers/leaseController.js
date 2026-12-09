const Lease = require('../models/Lease');
const Property = require('../models/Property');
const calculateLease = require('../utils/calculateLease');
const sendError = require('../utils/sendError');

// Checks the lease data and returns an error message (or null if everything is fine)
const validateLease = (body) => {
  if (!body.tenantName || !String(body.tenantName).trim()) return 'Tenant name is required';
  if (!body.tenantPhone || !String(body.tenantPhone).trim()) return 'Tenant phone is required';
  if (!body.property) return 'Please choose a property';
  if (!body.startDate || !body.endDate) return 'Start date and end date are required';

  const start = new Date(body.startDate);
  const end = new Date(body.endDate);
  if (isNaN(start.getTime()) || isNaN(end.getTime())) return 'The dates are not valid';
  if (end <= start) return 'End date must be after start date';

  const deposit = Number(body.deposit || 0);
  if (isNaN(deposit) || deposit < 0) return 'Deposit must be 0 or more';

  return null;
};

// Gets all leases of the logged in manager (with the property title and city)
const getLeases = async (req, res) => {
  try {
    const leases = await Lease.find({ owner: req.userId }).populate('property', 'title city').sort({ startDate: -1 });
    res.json(leases);
  } catch (error) {
    sendError(res, error);
  }
};

// Gets one lease by its id
const getLease = async (req, res) => {
  try {
    const lease = await Lease.findOne({ _id: req.params.id, owner: req.userId }).populate('property', 'title city monthlyRent');
    if (!lease) {
      return res.status(404).json({ message: 'Lease not found' });
    }
    res.json(lease);
  } catch (error) {
    sendError(res, error);
  }
};

// Creates a lease: validates, calculates the total, saves it and marks the property as rented
const createLease = async (req, res) => {
  try {
    const errorMessage = validateLease(req.body);
    if (errorMessage) {
      return res.status(400).json({ message: errorMessage });
    }

    const property = await Property.findOne({ _id: String(req.body.property), owner: req.userId });
    if (!property) {
      return res.status(404).json({ message: 'Property not found' });
    }

    const isActive = req.body.isActive === undefined ? true : Boolean(req.body.isActive);
    if (isActive && !property.isAvailable) {
      return res.status(400).json({ message: 'This property is already rented' });
    }

    const deposit = Number(req.body.deposit || 0);
    const { months, totalAmount } = calculateLease(req.body.startDate, req.body.endDate, property.monthlyRent, deposit);

    const lease = await Lease.create({
      tenantName: String(req.body.tenantName).trim(),
      tenantPhone: String(req.body.tenantPhone).trim(),
      property: property._id,
      startDate: req.body.startDate,
      endDate: req.body.endDate,
      monthlyRent: property.monthlyRent,
      deposit,
      months,
      totalAmount,
      isActive,
      owner: req.userId,
    });

    // An active lease means the property is no longer available
    if (isActive) {
      property.isAvailable = false;
      await property.save();
    }

    await lease.populate('property', 'title city');
    res.status(201).json(lease);
  } catch (error) {
    sendError(res, error);
  }
};

// Updates a lease: recalculates the total and keeps the property availability correct
const updateLease = async (req, res) => {
  try {
    const lease = await Lease.findOne({ _id: req.params.id, owner: req.userId });
    if (!lease) {
      return res.status(404).json({ message: 'Lease not found' });
    }

    const errorMessage = validateLease(req.body);
    if (errorMessage) {
      return res.status(400).json({ message: errorMessage });
    }

    const newProperty = await Property.findOne({ _id: String(req.body.property), owner: req.userId });
    if (!newProperty) {
      return res.status(404).json({ message: 'Property not found' });
    }

    const isActive = Boolean(req.body.isActive);
    const propertyChanged = String(lease.property) !== String(newProperty._id);

    // The lease needs a free property if it is moving to a new one or becoming active again
    if (isActive && (propertyChanged || !lease.isActive) && !newProperty.isAvailable) {
      return res.status(400).json({ message: 'This property is already rented' });
    }

    // Free the old property when the lease leaves it or ends
    if (lease.isActive && (propertyChanged || !isActive)) {
      const oldProperty = await Property.findById(lease.property);
      if (oldProperty) {
        oldProperty.isAvailable = true;
        await oldProperty.save();
      }
    }

    // Reserve the property for an active lease
    if (isActive) {
      newProperty.isAvailable = false;
      await newProperty.save();
    }

    // Use the new property's rent only if the property changed
    const monthlyRent = propertyChanged ? newProperty.monthlyRent : lease.monthlyRent;
    const deposit = Number(req.body.deposit || 0);
    const { months, totalAmount } = calculateLease(req.body.startDate, req.body.endDate, monthlyRent, deposit);

    lease.tenantName = String(req.body.tenantName).trim();
    lease.tenantPhone = String(req.body.tenantPhone).trim();
    lease.property = newProperty._id;
    lease.startDate = req.body.startDate;
    lease.endDate = req.body.endDate;
    lease.monthlyRent = monthlyRent;
    lease.deposit = deposit;
    lease.months = months;
    lease.totalAmount = totalAmount;
    lease.isActive = isActive;
    await lease.save();

    await lease.populate('property', 'title city');
    res.json(lease);
  } catch (error) {
    sendError(res, error);
  }
};

// Deletes a lease and makes its property available again
const deleteLease = async (req, res) => {
  try {
    const lease = await Lease.findOne({ _id: req.params.id, owner: req.userId });
    if (!lease) {
      return res.status(404).json({ message: 'Lease not found' });
    }

    if (lease.isActive) {
      const property = await Property.findById(lease.property);
      if (property) {
        property.isAvailable = true;
        await property.save();
      }
    }

    await lease.deleteOne();
    res.json({ message: 'Lease deleted' });
  } catch (error) {
    sendError(res, error);
  }
};

module.exports = { getLeases, getLease, createLease, updateLease, deleteLease };
