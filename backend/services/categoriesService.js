const categoriesRepo = require('../repositories/categoriesRepo');

exports.getAllCategories = async () => {
    return await categoriesRepo.findAll();
};

exports.createCategory = async (name, description) => {
    const existing = await categoriesRepo.findByName(name);
    if (existing) {
        throw { statusCode: 400, message: 'Category already exists' };
    }
    const newId = await categoriesRepo.create(name, description);
    return await categoriesRepo.findById(newId);
};

exports.updateCategory = async (id, name, description) => {
    const category = await categoriesRepo.findById(id);
    if (!category) {
        throw { statusCode: 404, message: 'Category not found' };
    }

    const existing = await categoriesRepo.findByNameExcludeId(name, id);
    if (existing) {
        throw { statusCode: 400, message: 'Category name already exists' };
    }

    const newDesc = description !== undefined ? description : category.description;
    await categoriesRepo.update(id, name, newDesc);
    return await categoriesRepo.findById(id);
};

exports.deleteCategory = async (id) => {
    const category = await categoriesRepo.findById(id);
    if (!category) {
        throw { statusCode: 404, message: 'Category not found' };
    }
    await categoriesRepo.deleteById(id);
    return true;
};
