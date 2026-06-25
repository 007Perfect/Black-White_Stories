const authService = require('../services/authService');
const { validationResult } = require('express-validator');

exports.login = async (req, res, next) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
        return res.status(400).json({ errors: errors.array() });
    }

    const { email, password } = req.body;

    try {
        const token = await authService.loginAdmin(email, password);
        
        const isProduction = process.env.NODE_ENV === 'production';
        
        // Improvement 3: JWT Cookie Migration
        res.cookie('jwt', token, {
            httpOnly: true,
            secure: isProduction,
            sameSite: isProduction ? 'none' : 'lax',
            maxAge: 5 * 24 * 60 * 60 * 1000 // 5 days
        });

        res.json({ success: true, message: 'Logged in successfully' });
    } catch (err) {
        if (err.message === 'Invalid Credentials') {
            return res.status(400).json({ error: 'Invalid Credentials' });
        }
        next(err);
    }
};

exports.getMe = async (req, res, next) => {
    try {
        const admin = await authService.getAdmin(req.admin.id);
        res.json(admin);
    } catch (err) {
        next(err);
    }
};

exports.logout = (req, res) => {
    res.clearCookie('jwt');
    res.json({ message: 'Logged out successfully' });
};
