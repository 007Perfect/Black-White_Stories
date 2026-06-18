const Admin = require('../models/Admin');

exports.findByEmail = async (email) => {
    return await Admin.findOne({ email });
};

exports.findById = async (id) => {
    return await Admin.findById(id).select('id email createdAt');
};
