const adminRepo = require('../repositories/adminRepo');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');

exports.loginAdmin = async (email, password) => {
    const admin = await adminRepo.findByEmail(email);
    if (!admin) {
        throw new Error('Invalid Credentials');
    }

    const isMatch = await bcrypt.compare(password, admin.passwordHash);
    if (!isMatch) {
        throw new Error('Invalid Credentials');
    }

    const payload = {
        admin: { id: admin._id }
    };

    return new Promise((resolve, reject) => {
        jwt.sign(
            payload,
            process.env.JWT_SECRET,
            { expiresIn: '5d' },
            (err, token) => {
                if (err) reject(err);
                resolve(token);
            }
        );
    });
};

exports.getAdmin = async (id) => {
    return await adminRepo.findById(id);
};
