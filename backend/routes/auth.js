const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const { body } = require('express-validator');
const authController = require('../controllers/authController');

// @route   POST api/auth/login
router.post('/login', [
    body('email', 'Please include a valid email').isEmail().normalizeEmail(),
    body('password', 'Password is required').exists().trim().escape()
], authController.login);

// @route   GET api/auth/me
router.get('/me', auth, authController.getMe);

// @route   POST api/auth/logout
router.post('/logout', authController.logout);

module.exports = router;
