const MentorProfile = require('../models/MentorProfile');
const User = require('../models/User');
const Withdrawal = require('../models/Withdrawal');

// Get Current User Profile

// requestWithdrawal
exports.requestWithdrawal = async (req, res) => {
    try {
        const { amount, currency, method, details } = req.body;
        if (currency !== 'PKR') return res.status(400).json({ message: 'Refresh Earnings and enter your withdrawal in PKR.' });
        const fields = { paypal: ['paypalEmail'], bank: ['accountName', 'accountNumber', 'ifsc'], b2c: ['businessId'] };
        if (req.user.role !== 'mentor' || !Number.isFinite(amount) || amount <= 0 ||
            Number(amount.toFixed(2)) !== amount || !Object.hasOwn(fields, method) ||
            !fields[method].every(key => typeof details?.[key] === 'string' && details[key].trim())) {
            return res.status(400).json({ message: 'Enter a positive amount and complete the payment details.' });
        }
        const profile = await MentorProfile.findOneAndUpdate(
            { user: req.user.id, availableBalance: { $gte: amount } },
            [{ $set: { availableBalance: { $round: [{ $subtract: ['$availableBalance', amount] }, 2] } } }],
            { new: true }
        );
        if (!profile) return res.status(400).json({ message: 'Insufficient available balance' });

        let withdrawal;
        try {
            withdrawal = await Withdrawal.create({
                mentor: req.user.id, amount, currency, method,
                details: Object.fromEntries(fields[method].map(key => [key, details[key].trim()]))
            });
        } catch (err) {
            await MentorProfile.updateOne({ _id: profile.id }, { $inc: { availableBalance: amount } });
            throw err;
        }
        const { _id, status, requestedAt } = withdrawal;
        res.json({ success: true, message: 'Withdrawal request submitted successfully', profile,
            withdrawal: { _id, status, requestedAt, method, amount, currency } });
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server Error');
    }
};
exports.getMe = async (req, res) => {
    try {
        const user = await User.findById(req.user.id).select('-password');
        if (!user) {
            return res.status(404).json({ message: 'User not found' });
        }

        let profile = null;

        if (user.role === 'mentor') {
            profile = await MentorProfile.findOne({ user: req.user.id });
        }

        const withdrawals = profile ? await Withdrawal.find({ mentor: user.id })
            .select('requestedAt amount currency method status').sort({ requestedAt: -1 }).limit(5) : [];
        res.json({ user, profile, withdrawals });
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server Error');
    }
};

// Create or Update Mentor Profile
exports.updateProfile = async (req, res) => {
    const { skills, bio, university, degree, availability } = req.body;

    if (req.user.role !== 'mentor') return res.status(403).json({ message: 'Mentor account required.' });
    if (!Array.isArray(skills) && typeof skills !== 'string') {
        return res.status(400).json({ message: 'Please supply skills.' });
    }
    const profileFields = {
        user: req.user.id,
        skills: Array.isArray(skills) ? skills : skills.split(',').map(skill => skill.trim()),
        bio,
        university,
        degree,
        availability
    };

    try {
        let profile = await MentorProfile.findOne({ user: req.user.id });

        if (profile) {
            // Update
            profile = await MentorProfile.findOneAndUpdate(
                { user: req.user.id },
                { $set: profileFields },
                { new: true }
            );
            return res.json(profile);
        }

        // Create
        profile = new MentorProfile(profileFields);
        await profile.save();
        res.json(profile);

    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server Error');
    }
};

// Get All Mentors
exports.getAllMentors = async (req, res) => {
    try {
        const profiles = await MentorProfile.find().select('-totalEarnings -availableBalance -verificationDocuments').populate('user', ['name', 'avatar']);
        res.json(profiles);
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server Error');
    }
};
