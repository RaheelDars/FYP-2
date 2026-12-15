const Meeting = require('../models/Meeting');

module.exports = async function canAccessRoom(room, userId) {
    if (typeof room !== 'string' || !room.trim() || room.length > 100) return false;
    if (/^[a-f0-9]{24}_[a-f0-9]{24}$/i.test(room)) return room.split('_').includes(userId);
    if (/^[a-f0-9]{24}$/i.test(room)) {
        return Boolean(await Meeting.exists({ _id: room, $or: [{ learner: userId }, { mentor: userId }] }));
    }
    // Named rooms are shared by signed-in users.
    return true;
};
