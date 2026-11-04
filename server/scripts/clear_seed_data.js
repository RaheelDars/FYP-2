require('dotenv').config({ path: require('path').join(__dirname, '../.env') });
const dns = require('dns');
dns.setServers(['8.8.8.8', '1.1.1.1']);
const mongoose = require('mongoose');

const MONGO_URI = process.env.MONGO_URI;

// Seed user names/emails that were added statically
const SEED_EMAILS = [
    'sarah.johnson@university.edu',
    'michael.chen@university.edu',
    'emily.rodriguez@university.edu',
    'david.kim@university.edu',
    'jessica.williams@university.edu',
    'alex.thompson@university.edu',
    // Also remove test users created during debugging
    'raja@gmail.com',
    'testuser999@gmail.com'
];

async function clearSeedData() {
    try {
        console.log('🔗 Connecting to MongoDB Atlas...');
        await mongoose.connect(MONGO_URI);
        console.log('✅ Connected!\n');

        const User = require('../models/User');
        const MentorProfile = require('../models/MentorProfile');

        // Find seed users
        const seedUsers = await User.find({ email: { $in: SEED_EMAILS } });
        const seedUserIds = seedUsers.map(u => u._id);

        console.log(`🔍 Found ${seedUsers.length} seed users:`);
        seedUsers.forEach(u => console.log(`   - ${u.name} (${u.email}) [${u.role}]`));

        // Delete their mentor profiles first
        const profilesDeleted = await MentorProfile.deleteMany({ user: { $in: seedUserIds } });
        console.log(`\n🗑️  Deleted ${profilesDeleted.deletedCount} mentor profiles`);

        // Delete the seed users
        const usersDeleted = await User.deleteMany({ email: { $in: SEED_EMAILS } });
        console.log(`🗑️  Deleted ${usersDeleted.deletedCount} seed users`);

        // Show remaining users
        const remaining = await User.find({}).select('name email role gender');
        console.log(`\n✅ Remaining users in DB (${remaining.length}):`);
        if (remaining.length === 0) {
            console.log('   (Database is now empty — ready for real users!)');
        } else {
            remaining.forEach(u => console.log(`   - ${u.name} (${u.email}) [${u.role}] [${u.gender}]`));
        }

        // Show remaining mentor profiles
        const remainingProfiles = await MentorProfile.find({}).populate('user', 'name email');
        console.log(`\n✅ Remaining mentor profiles (${remainingProfiles.length}):`);
        if (remainingProfiles.length === 0) {
            console.log('   (No mentor profiles)');
        } else {
            remainingProfiles.forEach(p => console.log(`   - ${p.user?.name} (${p.user?.email})`));
        }

        console.log('\n🎉 Done! Database cleaned successfully.');
        process.exit(0);
    } catch (err) {
        console.error('❌ Error:', err.message);
        process.exit(1);
    }
}

clearSeedData();

