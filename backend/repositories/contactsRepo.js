const Contact = require('../models/Contact');

exports.create = async (name, phone, email, event_type, event_date, message) => {
    const contact = await Contact.create({
        name,
        phone,
        email,
        eventType: event_type,
        eventDate: event_date,
        message
    });
    return contact._id.toString();
};

exports.findAll = async () => {
    const contacts = await Contact.find().sort({ createdAt: -1 });
    // Map to old structure if needed, especially field names like event_type, event_date
    return contacts.map(c => ({
        id: c._id.toString(),
        name: c.name,
        phone: c.phone,
        email: c.email,
        event_type: c.eventType,
        event_date: c.eventDate,
        message: c.message,
        created_at: c.createdAt
    }));
};

exports.countRecent = async () => {
    const sevenDaysAgo = new Date();
    sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);
    return await Contact.countDocuments({ createdAt: { $gt: sevenDaysAgo } });
};
