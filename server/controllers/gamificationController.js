const MentorProfile = require('../models/MentorProfile');

// Track lifetime rank separately from the balance that mentors can spend.
exports.creditPoints = async (user, points) => {
    const profile = await MentorProfile.findOneAndUpdate({ user }, [
        { $set: {
            lifetimePoints: { $add: [{ $ifNull: ['$lifetimePoints', '$points'] }, points] },
            points: { $add: ['$points', points] }
        } },
        { $set: { level: { $switch: {
            branches: [[1000, 'Gold'], [900, 'Silver'], [700, 'Bronze']].map(([min, level]) =>
                ({ case: { $gte: ['$lifetimePoints', min] }, then: level })),
            default: 'Rookie'
        } } } }
    ], { new: true });
    if (!profile) throw new Error('Mentor profile not found');
    for (const [min, name, icon] of [[100, 'Rookie Mentor', '\u{1F949}'], [500, 'Expert Mentor', '\u{1F948}'], [1000, 'Master Mentor', '\u{1F947}']]) {
        if (profile.lifetimePoints >= min) {
            await MentorProfile.updateOne({ user, 'badges.name': { $ne: name } },
                { $push: { badges: { name, icon, earnedAt: new Date() } } });
        }
    }
    return MentorProfile.findById(profile.id);
};

exports.awardPoints = async (req, res) => {
    if (req.user.role !== 'admin') return res.sendStatus(403);
    const { userId, points } = req.body;
    if (!Number.isSafeInteger(points) || points <= 0) return res.sendStatus(400);
    try {
        res.json(await exports.creditPoints(userId, points));
    } catch {
        res.sendStatus(500);
    }
};

exports.getLeaderboard = async (req, res) => {
    try {
        const profiles = await MentorProfile.aggregate([
            { $project: { user: 1, points: { $ifNull: ['$lifetimePoints', '$points'] }, level: 1, badges: 1 } },
            { $sort: { points: -1, _id: 1 } },
            { $lookup: { from: 'users', localField: 'user', foreignField: '_id', as: 'user' } },
            { $unwind: '$user' },
            { $match: { 'user.role': 'mentor' } },
            { $limit: 10 },
            { $project: { points: 1, level: 1, badges: 1, 'user.name': 1, 'user._id': 1 } }
        ]);
        res.json(profiles);
    } catch {
        res.sendStatus(500);
    }
};

// Redeem Reward
exports.redeemReward = async (req, res) => {
    try {
        const { rewardType } = req.body;
        const cost = rewardType === 'theme' ? 1500 : 1000;
        if (!['cash', 'badge', 'theme'].includes(rewardType) || req.user.role !== 'mentor') {
            return res.status(400).json({ message: 'Invalid reward or account type.' });
        }
        await MentorProfile.updateOne({ user: req.user.id, lifetimePoints: null },
            [{ $set: { lifetimePoints: '$points' } }]);
        const filter = { user: req.user.id, points: { $gte: cost } };
        const update = { $inc: { points: -cost } };
        if (rewardType === 'cash') {
            update.$inc.totalEarnings = 100;
            update.$inc.availableBalance = 100;
        } else if (rewardType === 'theme') {
            filter.premiumTheme = { $ne: true };
            update.$set = { premiumTheme: true };
        } else {
            filter['badges.name'] = { $ne: 'Elite Mentor' };
            update.$push = { badges: { name: 'Elite Mentor', icon: '\u{1F451}', earnedAt: new Date() } };
        }
        const profile = await MentorProfile.findOneAndUpdate(filter, update, { new: true });
        if (!profile) return res.status(400).json({ message: 'Insufficient points or reward already unlocked.' });
        res.json({ success: true, message: 'Reward redeemed successfully.', profile });
    } catch (err) {
        console.error('Redeem error:', err.message);
        res.status(500).send('Server Error');
    }
};
