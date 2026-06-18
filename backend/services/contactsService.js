const contactsRepo = require('../repositories/contactsRepo');

exports.createContact = async (name, phone, email, event_type, event_date, message) => {
    const newId = await contactsRepo.create(name, phone, email, event_type, event_date, message);
    return newId;
};

exports.getAllContacts = async () => {
    return await contactsRepo.findAll();
};
