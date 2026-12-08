require('dotenv').config();
const mongoose = require('mongoose');
const bcrypt = require('bcrypt');
const Hub = require('./models/Hub');
const Customer = require('./models/Customer');

const seedData = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log('Connected to MongoDB for seeding...');

    // Seed at least 3 hubs (one with isOperational: false)
    const hubs = [
      { name: 'Anand Central Hub', city: 'Anand', pincode: '388001', isOperational: true },
      { name: 'Ahmedabad West Hub', city: 'Ahmedabad', pincode: '380015', isOperational: true },
      { name: 'Vadodara South Hub', city: 'Vadodara', pincode: '390001', isOperational: true },
      { name: 'Surat Maintenance Hub', city: 'Surat', pincode: '395003', isOperational: false },
    ];

    for (const hub of hubs) {
      await Hub.findOneAndUpdate({ name: hub.name }, hub, { upsert: true, new: true });
    }
    console.log('Seeded 4 hubs (1 non-operational).');

    // Seed an agent account (since register always creates 'customer')
    const agentEmail = 'agent@swiftparcel.com';
    const existingAgent = await Customer.findOne({ email: agentEmail });
    if (!existingAgent) {
      const hashedPassword = await bcrypt.hash('agent123', 10);
      await Customer.create({
        name: 'SwiftParcel Agent',
        email: agentEmail,
        password: hashedPassword,
        phone: '9876543210',
        role: 'agent',
      });
      console.log('Seeded agent account: agent@swiftparcel.com / agent123');
    } else {
      console.log('Agent account already exists.');
    }

    // Seed a sample customer account for quick testing
    const customerEmail = 'customer@swiftparcel.com';
    const existingCustomer = await Customer.findOne({ email: customerEmail });
    if (!existingCustomer) {
      const hashedPassword = await bcrypt.hash('customer123', 10);
      await Customer.create({
        name: 'Test Customer',
        email: customerEmail,
        password: hashedPassword,
        phone: '9123456789',
        role: 'customer',
      });
      console.log('Seeded customer account: customer@swiftparcel.com / customer123');
    } else {
      console.log('Customer account already exists.');
    }

    await mongoose.disconnect();
    console.log('Seeding complete.');
    process.exit(0);
  } catch (err) {
    console.error('Seeding failed:', err.message);
    process.exit(1);
  }
};

seedData();
