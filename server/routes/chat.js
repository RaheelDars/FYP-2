const express = require('express');
const router = express.Router();
const Message = require('../models/Message');
const auth = require('../middleware/auth');

const canAccessRoom = require('../services/chatAccess');
const Meeting = require('../models/Meeting');
const User = require('../models/User');

router.get('/inbox', auth, async (req, res) => {
    try {
        const id = req.user.id;
        const meetings = await Meeting.find({ $or: [{ learner: id }, { mentor: id }] })
            .select('learner mentor subject').lean();
        const byRoom = new Map(meetings.map(m => [String(m._id), m]));
        const rooms = await Message.aggregate([
            { $match: { hiddenFor: { $ne: id }, $or: [
                { room: { $in: [...byRoom.keys()] } },
                { room: { $regex: '^(' + id + '_[a-f0-9]{24}|[a-f0-9]{24}_' + id + ')$' } }
            ] } },
            { $sort: { createdAt: -1, _id: -1 } },
            { $group: {
                _id: '$room',
                last: { $first: '$createdAt' },
                lastId: { $first: '$_id' },
                preview: { $first: { $substrCP: ['$message', 0, 100] } },
                lastSender: { $first: '$sender' },
                unread: { $sum: { $cond: [{ $eq: ['$unreadFor', id] }, 1, 0] } }
            } },
            { $sort: { last: -1 } }
        ]);
        const peer = room => {
            const meeting = byRoom.get(room._id);
            if (meeting) return String(meeting.learner) === id ? String(meeting.mentor) : String(meeting.learner);
            return room._id.split('_').find(value => value !== id);
        };
        const users = await User.find({ _id: { $in: rooms.map(peer).filter(Boolean) } }).select('name');
        const names = new Map(users.map(user => [user.id, user.name]));
        res.json(rooms.map(room => ({
            room: room._id, name: names.get(peer(room)) || 'Former user',
            lastId: room.lastId, unread: room.unread, sentByMe: String(room.lastSender) === id,
            subject: byRoom.get(room._id)?.subject, last: room.last, preview: room.preview
        })));
    } catch {
        res.sendStatus(500);
    }
});

router.post('/read/:room', auth, async (req, res) => {
    try {
        const { room } = req.params;
        const id = req.user.id;
        const through = req.body?.through;
        if (typeof through !== 'string' || !/^[a-f0-9]{24}$/i.test(through)) return res.sendStatus(400);
        if (!await canAccessRoom(room, id)) return res.sendStatus(403);
        const latest = await Message.findOne({ room, _id: through }).select('createdAt');
        if (!latest) return res.sendStatus(404);
        const result = await Message.updateMany({
            room, unreadFor: id,
            $or: [
                { createdAt: { $lt: latest.createdAt } },
                { createdAt: latest.createdAt, _id: { $lte: latest._id } }
            ]
        }, { $unset: { unreadFor: 1 } });
        if (result.modifiedCount) req.app.get('io').to('account:' + id).emit('inbox_read', room);
        res.sendStatus(204);
    } catch {
        res.sendStatus(500);
    }
});

router.delete('/conversations/:room', auth, async (req, res) => {
    try {
        const { room } = req.params;
        const { through } = req.query;
        const id = req.user.id;
        if (typeof through !== 'string' || !/^[a-f0-9]{24}$/i.test(through)) return res.sendStatus(400);
        if (!await canAccessRoom(room, id)) return res.sendStatus(403);
        const last = await Message.findOne({ _id: through, room, hiddenFor: { $ne: id } }).select('createdAt');
        if (!last) return res.sendStatus(409);
        // Preserve messages received while the confirmation dialog was open.
        await Message.updateMany({
            room, hiddenFor: { $ne: id },
            $or: [
                { createdAt: { $lt: last.createdAt } },
                { createdAt: last.createdAt, _id: { $lte: last._id } }
            ]
        }, { $addToSet: { hiddenFor: id } });
        req.app.get('io').to('account:' + id).emit('conversation_deleted', {
            room, through, createdAt: last.createdAt
        });
        res.sendStatus(204);
    } catch {
        res.sendStatus(500);
    }
});

router.delete('/messages/:messageId', auth, async (req, res) => {
    try {
        const { messageId } = req.params;
        const { scope } = req.query;
        const id = req.user.id;
        if (!/^[a-f0-9]{24}$/i.test(messageId) || !['me', 'everyone'].includes(scope)) {
            return res.sendStatus(400);
        }
        const message = await Message.findById(messageId).select('room sender');
        if (!message || !await canAccessRoom(message.room, id)) return res.sendStatus(404);
        const { room } = message;
        const io = req.app.get('io');
        let audience = io.to('account:' + id);
        if (scope === 'everyone') {
            if (String(message.sender) !== id) return res.sendStatus(403);
            audience = audience.to('chat:' + room);
            if (/^[a-f0-9]{24}_[a-f0-9]{24}$/i.test(room)) {
                for (const peer of room.split('_')) audience = audience.to('account:' + peer);
            } else if (/^[a-f0-9]{24}$/i.test(room)) {
                const meeting = await Meeting.findById(room).select('learner mentor');
                if (!meeting) return res.sendStatus(404);
                audience = audience.to('account:' + meeting.learner).to('account:' + meeting.mentor);
            }
            await Message.deleteOne({ _id: messageId, sender: id });
        } else {
            await Message.updateOne({ _id: messageId }, { $addToSet: { hiddenFor: id } });
        }
        audience.emit('message_deleted', { room, messageId, scope });
        res.sendStatus(204);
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
        const messages = await Message.find({ room: req.params.room, hiddenFor: { $ne: req.user.id } })
            .sort({ createdAt: -1, _id: -1 })
            .limit(50);
        res.json(messages.reverse());
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server Error');
    }
});

module.exports = router;
