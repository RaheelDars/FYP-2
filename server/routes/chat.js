const express = require('express');
const router = express.Router();
const Message = require('../models/Message');
const auth = require('../middleware/auth');

const canAccessRoom = require('../services/chatAccess');
const User = require('../models/User');

router.get('/inbox', auth, async (req, res) => {
    try {
        const id = req.user.id;
        const rooms = await Message.aggregate([
            { $match: { room: { $regex: '^(' + id + '_[a-f0-9]{24}|[a-f0-9]{24}_' + id + ')$' } } },
            { $sort: { createdAt: -1 } },
            { $group: { _id: '$room', last: { $first: '$createdAt' } } },
            { $sort: { last: -1 } }
        ]);
        const peer = room => room._id.split('_').find(value => value !== id);
        const users = await User.find({ _id: { $in: rooms.map(peer).filter(Boolean) } }).select('name');
        const names = new Map(users.map(user => [user.id, user.name]));
        res.json(rooms.map(room => ({ room: room._id, name: names.get(peer(room)) || 'Former user' })));
    } catch {
        res.sendStatus(500);
    }
});

// @route   GET api/chat/history/:room
// @desc    Get chat history for a room
// @access  Private
router.get('/history/:room', auth, async (req, res) => {
    try {
        if (!await canAccessRoom(req.params.room, req.user.id)) return res.sendStatus(403);
        const messages = await Message.find({ room: req.params.room })
            .sort({ createdAt: -1, _id: -1 })
            .limit(50);
        res.json(messages.reverse());
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server Error');
    }
});

module.exports = router;
