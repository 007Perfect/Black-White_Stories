const contactsService = require('../services/contactsService');
const { validationResult } = require('express-validator');

exports.create = async (req, res, next) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
        return res.status(400).json({ errors: errors.array() });
    }

    try {
        const { name, phone, email, event_type, event_date, message } = req.body;
        const newId = await contactsService.createContact(name, phone, email, event_type, event_date, message);
        res.json({ success: true, id: newId });
    } catch (err) {
        next(err);
    }
};

exports.getAll = async (req, res, next) => {
    try {
        const contacts = await contactsService.getAllContacts();
        res.json(contacts);
    } catch (err) {
        next(err);
    }
};
