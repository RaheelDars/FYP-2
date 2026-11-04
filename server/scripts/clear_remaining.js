require('dotenv').config({ path: require('path').join(__dirname, '../.env') });
const dns = require('dns');
dns.setServers(['8.8.8.8', '1.1.1.1']);
const mongoose = require('mongoose');

const MONGO_URI = process.env.MONGO_URI;

async function clearRemaining() {
    try {
        await mongoose.connect(MONGO_URI);
        console.log('✅ Connected!\n');

        const User = require('../models/User');
        const MentorProfile = require('../models/MentorProfile');

        // Remove Sarah Johnson (remaining seed user)
        const sarah = await User.findOne({ email: 'sarahjohnson@university.edu' });
        if (sarah) {
            await MentorProfile.deleteMany({ user: sarah._id });
            await User.deleteOne({ _id: sarah._id });
            console.log('🗑️  Deleted Sarah Johnson and her mentor profile');
        }

        // Final state
        const remaining = await User.find({}).select('name email role gender');
        console.log(`\n✅ Final DB state (${remaining.length} users):`);
        remaining.forEach(u => console.log(`   - ${u.name} (${u.email}) [${u.role}] [${u.gender}]`));

        const profiles = await MentorProfile.find({}).populate('user', 'name email');
        console.log(`\n✅ Mentor profiles (${profiles.length}):`);
        profiles.forEach(p => console.log(`   - ${p.user?.name} (${p.user?.email})`));

        console.log('\n🎉 All seed data removed!');
        process.exit(0);
    } catch (err) {
        console.error('❌ Error:', err.message);
        process.exit(1);
    }
}

clearRemaining();

