const MentorProfile = require('../models/MentorProfile');
const { syncAllMentorProfiles } = require('../services/mentorService');

// Find mentors based on skills and availability
exports.findMentors = async (req, res) => {
    try {
        const { skill, day, gender } = req.query;

        // Auto-sync any mentor user in the database who doesn't have a MentorProfile yet
        await syncAllMentorProfiles();

        // Fetch all mentor profiles and populate the user details
        const mentors = await MentorProfile.find({}).select('-availableBalance -totalEarnings -verificationDocuments')
            .populate({
                path: 'user',
                select: 'name avatar gender role'
            })
            .sort({ rating: -1, points: -1 });

        // Ensure we only return profiles that have an active associated user with role 'mentor'
        let filteredMentors = mentors.filter(m => m.user && m.user.role === 'mentor');

        // Filter by gender if provided
        if (gender && gender !== 'any' && gender !== 'all') {
            const targetGender = gender.toLowerCase().trim();
            filteredMentors = filteredMentors.filter(m =>
                m.user && m.user.gender && m.user.gender.toLowerCase() === targetGender
            );
        }

        // Filter by skill if provided
        if (skill && skill.trim()) {
            const query = skill.trim().toLowerCase();
            filteredMentors = filteredMentors.filter(m =>
                Array.isArray(m.skills) && m.skills.some(s => s && s.toLowerCase().includes(query))
            );
        }

        // Filter by day if provided
        if (day && day.trim()) {
            const query = day.trim().toLowerCase();
            filteredMentors = filteredMentors.filter(m =>
                Array.isArray(m.availability) && m.availability.some(a => a && a.day && a.day.toLowerCase().includes(query))
            );
        }

        res.json(filteredMentors);
    } catch (err) {
        console.error('❌ findMentors Error:', err.message);
        res.status(500).json({ message: 'Server Error', error: err.message });
    }
};

// Get a specific mentor by ID (supports MentorProfile ID or User ID)
exports.getMentorById = async (req, res) => {
    try {
        let mentor = null;

        if (req.params.id.match(/^[0-9a-fA-F]{24}$/)) {
            mentor = await MentorProfile.findById(req.params.id).select('-availableBalance -totalEarnings -verificationDocuments')
                .populate('user', ['name', 'avatar', 'gender', 'role']);

            // Fallback: check if the id provided was actually the User ID
            if (!mentor) {
                mentor = await MentorProfile.findOne({ user: req.params.id }).select('-availableBalance -totalEarnings -verificationDocuments')
                    .populate('user', ['name', 'avatar', 'gender', 'role']);
            }
        }

        if (!mentor) {
            return res.status(404).json({ message: 'Mentor not found' });
        }

        res.json(mentor);
    } catch (err) {
        console.error('❌ Get mentor by ID error:', err.message);
        res.status(500).json({ message: 'Server Error' });
    }
};
