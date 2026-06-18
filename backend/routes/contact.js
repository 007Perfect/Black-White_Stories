const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const { body } = require('express-validator');
const contactsController = require('../controllers/contactsController');

router.post('/', [
    body('name', 'Name is required').not().isEmpty().trim().escape(),
    body('phone', 'Phone number is required').not().isEmpty().trim().escape(),
    body('email', 'Please include a valid email').isEmail().normalizeEmail(),
    body('event_type', 'Event type is required').not().isEmpty().trim().escape(),
    body('event_date', 'Event date is required').not().isEmpty().trim().escape(),
    body('message', 'Message is required').not().isEmpty().trim().escape(),
], contactsController.create);

router.get('/', auth, contactsController.getAll);

module.exports = router;
