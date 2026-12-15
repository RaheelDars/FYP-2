const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const crypto = require('node:crypto');
const bcrypt = require('bcryptjs');
const User = require('../models/User');
const authController = require('../controllers/authController');

// @route   POST api/auth/register
// @desc    Register user
// @access  Public
router.post('/register', authController.register);

// @route   POST api/auth/login
// @desc    Login user
// @access  Public
router.post('/login', authController.login);

// @route   GET api/auth/check-user/:email
// @desc    Check if user exists in database
// @access  Public
router.get('/check-user/:email', authController.checkUser);
router.get('/check-user', authController.checkUser);

const hashCode = code => crypto.createHash('sha256').update(code).digest('hex');

router.post('/recovery-code', auth, async (req, res) => {
    try {
        const user = await User.findById(req.user.id);
        if (typeof req.body.password !== 'string' || !await bcrypt.compare(req.body.password, user.password)) {
            return res.status(400).json({ message: 'Check your current password.' });
        }
        const code = crypto.randomBytes(20).toString('hex');
        const result = await User.updateOne({ _id: user.id, password: user.password }, { recoveryHash: hashCode(code) });
        if (!result.modifiedCount) return res.sendStatus(409);
        res.set('Cache-Control', 'no-store').json({ code });
    } catch {
        res.sendStatus(500);
    }
});

router.post('/reset-password', async (req, res) => {
    try {
        const { email, code, password } = req.body;
        if (typeof password !== 'string' || password.length < 10 || Buffer.byteLength(password) > 72) {
            return res.status(400).json({ message: 'Choose a password with at least 10 characters and at most 72 bytes.' });
        }
        const invalid = () => res.status(400).json({ message: 'Check your email and unused recovery code.' });
        if (typeof email !== 'string' || typeof code !== 'string' || !/^[a-f0-9]{40}$/.test(code.trim())) return invalid();
        const filter = { email: email.toLowerCase().trim(), recoveryHash: hashCode(code.trim()) };
        if (!await User.exists(filter)) return invalid();
        const account = await User.findOneAndUpdate(filter, {
            $set: { password: await bcrypt.hash(password, 10) },
            $unset: { recoveryHash: 1 }, $inc: { sessionVersion: 1 }
        });
        if (!account) return invalid();
        req.app.get('io').in('account:' + account.id).disconnectSockets(true);
        res.json({ success: true });
    } catch {
        res.sendStatus(500);
    }
});

module.exports = router;
