const jwt = require('jsonwebtoken');

const User = require("../models/User");

module.exports = async function (req, res, next) {
    // Get token from header
    const token = req.header('x-auth-token');

    // Check if not token
    if (!token) {
        return res.status(401).json({ message: 'No token, authorization denied' });
    }

    // Verify token
    try {
        const decoded = jwt.verify(token, process.env.JWT_SECRET);
        const account = await User.findById(decoded.user.id).select('sessionVersion role');
        if (!account || (decoded.user.version || 0) !== account.sessionVersion) {
            return res.status(401).json({ message: 'Please sign in again.' });
        }
        req.user = { id: account.id, role: account.role };
        next();
    } catch (err) {
        if (err instanceof jwt.JsonWebTokenError) return res.status(401).json({ message: 'Token is not valid' });
        res.status(503).json({ message: 'Account service unavailable.' });
    }
};
