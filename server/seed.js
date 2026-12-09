require('dotenv').config();
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const connectDB = require('./config/db');
const Property = require('./models/Property');
const Lease = require('./models/Lease');
const User = require('./models/User');
const calculateLease = require('./utils/calculateLease');

// Sample properties (Muscat area)
const properties = [
  { title: 'Seaview Apartment', address: 'Shatti Al Qurum, Building 12', city: 'Muscat', type: 'Apartment', monthlyRent: 350, bedrooms: 2, isFurnished: true, amenities: ['Parking', 'Gym', 'Air conditioning'], availableFrom: '2026-01-01', latitude: 23.613, longitude: 58.472 },
  { title: 'Al Khuwair Studio', address: 'Al Khuwair, Street 24', city: 'Muscat', type: 'Studio', monthlyRent: 180, bedrooms: 1, isFurnished: true, amenities: ['Air conditioning'], availableFrom: '2026-03-01', latitude: 23.588, longitude: 58.415 },
  { title: 'Qurum Villa', address: 'Qurum Heights, Villa 7', city: 'Muscat', type: 'Villa', monthlyRent: 900, bedrooms: 4, isFurnished: false, amenities: ['Parking', 'Pool', 'Gym', 'Air conditioning'], availableFrom: '2026-02-01', latitude: 23.605, longitude: 58.46 },
  { title: 'Seeb Family Flat', address: 'Al Seeb, Block 5', city: 'Seeb', type: 'Apartment', monthlyRent: 270, bedrooms: 3, isFurnished: false, amenities: ['Parking', 'Air conditioning'], availableFrom: '2026-04-01', latitude: 23.67, longitude: 58.189 },
  { title: 'Mutrah Corniche Flat', address: 'Mutrah Corniche, Building 3', city: 'Muttrah', type: 'Apartment', monthlyRent: 300, bedrooms: 2, isFurnished: true, amenities: ['Air conditioning'], availableFrom: '2026-06-01', latitude: 23.62, longitude: 58.565 },
  { title: 'Bawshar Townhouse', address: 'Bawshar, Street 9', city: 'Bawshar', type: 'Villa', monthlyRent: 520, bedrooms: 3, isFurnished: false, amenities: ['Parking', 'Pool'], availableFrom: '2026-05-01', latitude: 23.574, longitude: 58.399 },
];

// Sample leases (property title, tenant, dates, deposit, active or not)
const leases = [
  { propertyTitle: 'Seaview Apartment', tenantName: 'Ahmed Al Balushi', tenantPhone: '+968 9123 4567', startDate: '2026-01-01', endDate: '2026-12-31', deposit: 150, isActive: false },
  { propertyTitle: 'Al Khuwair Studio', tenantName: 'Fatma Al Harthy', tenantPhone: '+968 9234 5678', startDate: '2026-09-01', endDate: '2027-02-28', deposit: 100, isActive: true },
  { propertyTitle: 'Mutrah Corniche Flat', tenantName: 'Salim Al Rawahi', tenantPhone: '+968 9345 6789', startDate: '2026-06-01', endDate: '2027-05-31', deposit: 300, isActive: true },
  { propertyTitle: 'Qurum Villa', tenantName: 'Maryam Al Lawati', tenantPhone: '+968 9456 7890', startDate: '2025-02-01', endDate: '2026-01-31', deposit: 900, isActive: false },
  { propertyTitle: 'Seeb Family Flat', tenantName: 'Khalid Al Siyabi', tenantPhone: '+968 9567 8901', startDate: '2026-04-01', endDate: '2026-09-30', deposit: 200, isActive: false },
];

// Clears the old demo data and adds the sample properties, leases and the demo user
const seedDatabase = async () => {
  await connectDB();

  // The demo user owns all the sample data
  let demoUser = await User.findOne({ email: 'demo@leasenest.com' });
  if (!demoUser) {
    const hashedPassword = await bcrypt.hash('demo1234', 10);
    demoUser = await User.create({ name: 'Demo Manager', email: 'demo@leasenest.com', password: hashedPassword });
  }

  // Remove the old demo data (and any old data that has no owner)
  const oldData = { $or: [{ owner: demoUser._id }, { owner: { $exists: false } }] };
  await Lease.deleteMany(oldData);
  await Property.deleteMany(oldData);

  const propertiesWithOwner = properties.map((item) => ({ ...item, owner: demoUser._id }));
  const savedProperties = await Property.insertMany(propertiesWithOwner);

  for (const item of leases) {
    const property = savedProperties.find((p) => p.title === item.propertyTitle);
    const { months, totalAmount } = calculateLease(item.startDate, item.endDate, property.monthlyRent, item.deposit);

    await Lease.create({
      tenantName: item.tenantName,
      tenantPhone: item.tenantPhone,
      property: property._id,
      startDate: item.startDate,
      endDate: item.endDate,
      monthlyRent: property.monthlyRent,
      deposit: item.deposit,
      months,
      totalAmount,
      isActive: item.isActive,
      owner: demoUser._id,
    });

    // Properties with an active lease are rented
    if (item.isActive) {
      property.isAvailable = false;
      await property.save();
    }
  }

  console.log('Seed done: 6 properties, 5 leases (owned by the demo user)');
  console.log('Demo login -> email: demo@leasenest.com | password: demo1234');
  await mongoose.disconnect();
};

seedDatabase();
