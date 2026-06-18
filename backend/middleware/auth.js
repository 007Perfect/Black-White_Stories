const jwt = require('jsonwebtoken');

module.exports = function (req, res, next) {
    // Improvement 3: Extract from cookie
    const token = req.cookies?.jwt || req.header('Authorization')?.replace('Bearer ', '');

    // Check if not token
    if (!token) {
        return res.status(401).json({ error: 'No token, authorization denied' });
    }

    // Verify token
    try {
        const decoded = jwt.verify(token, process.env.JWT_SECRET);
        req.admin = decoded.admin;
        next();
    } catch (err) {
        res.status(401).json({ error: 'Token is not valid' });
    }
};
