const categoriesService = require('../services/categoriesService');
const { validationResult } = require('express-validator');

exports.getAll = async (req, res, next) => {
    try {
        const categories = await categoriesService.getAllCategories();
        res.json(categories);
    } catch (err) {
        next(err);
    }
};

exports.create = async (req, res, next) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
        return res.status(400).json({ errors: errors.array() });
    }

    try {
        const { name, description } = req.body;
        const newCategory = await categoriesService.createCategory(name, description);
        res.json(newCategory);
    } catch (err) {
        next(err);
    }
};

exports.update = async (req, res, next) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
        return res.status(400).json({ errors: errors.array() });
    }

    try {
        const { name, description } = req.body;
        const updatedCategory = await categoriesService.updateCategory(req.params.id, name, description);
        res.json(updatedCategory);
    } catch (err) {
        next(err);
    }
};

exports.delete = async (req, res, next) => {
    try {
        await categoriesService.deleteCategory(req.params.id);
        res.json({ message: 'Category removed' });
    } catch (err) {
        next(err);
    }
};
