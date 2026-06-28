const Category = require('../models/Category');
const Image = require('../models/Image');

exports.findAll = async () => {
    const categories = await Category.find().sort({ name: 1 });
    return categories.map(c => ({
        id: c._id.toString(),
        name: c.name,
        description: c.description,
        created_at: c.createdAt
    }));
};

exports.findByName = async (name) => {
    const c = await Category.findOne({ name });
    if (!c) return null;
    return {
        id: c._id.toString(),
        name: c.name,
        description: c.description,
        created_at: c.createdAt
    };
};

exports.findByNameExcludeId = async (name, excludeId) => {
    const c = await Category.findOne({ name, _id: { $ne: excludeId } });
    if (!c) return null;
    return {
        id: c._id.toString(),
        name: c.name,
        description: c.description,
        created_at: c.createdAt
    };
};

exports.findById = async (id) => {
    const c = await Category.findById(id);
    if (!c) return null;
    return {
        id: c._id.toString(),
        name: c.name,
        description: c.description,
        created_at: c.createdAt
    };
};

exports.create = async (name, description) => {
    const c = await Category.create({ name, description: description || '' });
    return c._id.toString();
};

exports.update = async (id, name, description) => {
    await Category.findByIdAndUpdate(id, { name, description });
};

exports.deleteById = async (id) => {
    await Category.findByIdAndDelete(id);
    await Image.updateMany({ category: id }, { $set: { category: null } });
};

exports.count = async () => {
    return await Category.countDocuments();
};
