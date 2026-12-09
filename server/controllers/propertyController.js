const Property = require('../models/Property');
const Lease = require('../models/Lease');
const sendError = require('../utils/sendError');

const propertyTypes = ['Apartment', 'Villa', 'Studio'];

// Takes only the property fields we allow from the request and cleans them
const getPropertyData = (body) => {
  const hasLatitude = body.latitude !== '' && body.latitude !== null && body.latitude !== undefined;
  const hasLongitude = body.longitude !== '' && body.longitude !== null && body.longitude !== undefined;

  return {
    title: String(body.title || '').trim(),
    address: String(body.address || '').trim(),
    city: String(body.city || '').trim(),
    type: body.type,
    monthlyRent: Number(body.monthlyRent),
    bedrooms: Number(body.bedrooms),
    isFurnished: body.isFurnished === true || body.isFurnished === 'true',
    amenities: Array.isArray(body.amenities) ? body.amenities.map(String) : [],
    availableFrom: body.availableFrom ? new Date(body.availableFrom) : new Date(),
    latitude: hasLatitude ? Number(body.latitude) : undefined,
    longitude: hasLongitude ? Number(body.longitude) : undefined,
    imageUrl: String(body.imageUrl || '').trim(),
  };
};

// Checks the property data and returns an error message (or null if everything is fine)
const validateProperty = (data) => {
  if (!data.title) return 'Title is required';
  if (!data.address) return 'Address is required';
  if (!data.city) return 'City is required';
  if (!propertyTypes.includes(data.type)) return 'Please choose a valid property type';
  if (isNaN(data.monthlyRent) || data.monthlyRent <= 0) return 'Monthly rent must be greater than 0';
  if (!Number.isInteger(data.bedrooms) || data.bedrooms < 0) return 'Bedrooms must be a whole number (0 or more)';
  if (isNaN(data.availableFrom.getTime())) return 'Available from date is not valid';
  if (data.latitude !== undefined && (isNaN(data.latitude) || data.latitude < -90 || data.latitude > 90)) {
    return 'Latitude must be between -90 and 90';
  }
  if (data.longitude !== undefined && (isNaN(data.longitude) || data.longitude < -180 || data.longitude > 180)) {
    return 'Longitude must be between -180 and 180';
  }
  if (data.imageUrl.length > 500) return 'Image link is too long';
  if (data.imageUrl && !/^https?:\/\//i.test(data.imageUrl)) return 'Image link must start with http:// or https://';
  return null;
};

// Gets all properties of the logged in manager
const getProperties = async (req, res) => {
  try {
    const properties = await Property.find({ owner: req.userId }).sort({ createdAt: -1 });
    res.json(properties);
  } catch (error) {
    sendError(res, error);
  }
};

// Gets one property of the logged in manager by its id
const getProperty = async (req, res) => {
  try {
    const property = await Property.findOne({ _id: req.params.id, owner: req.userId });
    if (!property) {
      return res.status(404).json({ message: 'Property not found' });
    }
    res.json(property);
  } catch (error) {
    sendError(res, error);
  }
};

// Creates a new property
const createProperty = async (req, res) => {
  try {
    const data = getPropertyData(req.body);
    const errorMessage = validateProperty(data);
    if (errorMessage) {
      return res.status(400).json({ message: errorMessage });
    }

    const property = await Property.create({ ...data, owner: req.userId });
    res.status(201).json(property);
  } catch (error) {
    sendError(res, error);
  }
};

// Updates an existing property
const updateProperty = async (req, res) => {
  try {
    const property = await Property.findOne({ _id: req.params.id, owner: req.userId });
    if (!property) {
      return res.status(404).json({ message: 'Property not found' });
    }

    const data = getPropertyData(req.body);
    const errorMessage = validateProperty(data);
    if (errorMessage) {
      return res.status(400).json({ message: errorMessage });
    }

    // Availability is controlled by leases, so it is not changed here
    Object.assign(property, data);
    await property.save();
    res.json(property);
  } catch (error) {
    sendError(res, error);
  }
};

// Deletes a property (not allowed while it has an active lease)
const deleteProperty = async (req, res) => {
  try {
    const property = await Property.findOne({ _id: req.params.id, owner: req.userId });
    if (!property) {
      return res.status(404).json({ message: 'Property not found' });
    }

    const activeLease = await Lease.findOne({ property: property._id, isActive: true });
    if (activeLease) {
      return res.status(400).json({ message: 'This property has an active lease. End or delete the lease first.' });
    }

    // Remove the old (ended) leases of this property, then the property itself
    await Lease.deleteMany({ property: property._id });
    await property.deleteOne();
    res.json({ message: 'Property deleted' });
  } catch (error) {
    sendError(res, error);
  }
};

module.exports = { getProperties, getProperty, createProperty, updateProperty, deleteProperty };
