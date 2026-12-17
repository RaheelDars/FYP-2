const mongoose = require('mongoose');

const MessageSchema = new mongoose.Schema({
    room: { type: String, required: true },
    sender: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    unreadFor: { type: String },
    hiddenFor: { type: [String], select: false, default: undefined },
    senderName: { type: String, required: true },
    message: { type: String, required: true },
    time: { type: String, required: true },
}, { timestamps: true });

module.exports = mongoose.model('Message', MessageSchema);
