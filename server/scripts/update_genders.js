const dns = require('dns');
dns.setServers(['8.8.8.8', '1.1.1.1']);
require('dotenv').config();
const mongoose = require('mongoose');
const User = require('../models/User');

const femaleEmails = [
  'sarahjohnson@university.edu',
  'emily.rodriguez@university.edu',
  'jessica.williams@university.edu'
];

async function updateGenders() {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log('Connected to MongoDB Atlas');

    // Update female mentors
    for (const email of femaleEmails) {
      const res = await User.updateOne({ email }, { $set: { gender: 'female' } });
      console.log('Updated female:', email, res.modifiedCount);
    }

    // Update remaining users without gender to male
    const resOthers = await User.updateMany(
      { 
        email: { $nin: femaleEmails }, 
        $or: [{ gender: { $exists: false } }, { gender: null }] 
      }, 
      { $set: { gender: 'male' } }
    );
    console.log('Updated other users to male:', resOthers.modifiedCount);

    // Verify
    const allUsers = await User.find({}).lean();
    console.log('\n--- VERIFICATION OF USERS IN DB ---');
    allUsers.forEach(u => console.log(`${u.name} | ${u.email} | role: ${u.role} | gender: ${u.gender}`));
    console.log('------------------------------------\n');
    process.exit(0);
  } catch (err) {
    console.error('Update error:', err);
    process.exit(1);
  }
}

updateGenders();

