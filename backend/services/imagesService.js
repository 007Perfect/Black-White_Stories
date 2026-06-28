const imagesRepo = require('../repositories/imagesRepo');
const { cloudinary } = require('../config/cloudinary');

exports.getAllImages = async (page, limit) => {
    if (page && limit) {
        const offset = (page - 1) * limit;
        return await imagesRepo.findAll(parseInt(limit), parseInt(offset));
    }
    return await imagesRepo.findAll();
};

exports.getImagesByCategory = async (categoryId, page, limit) => {
    if (page && limit) {
        const offset = (page - 1) * limit;
        return await imagesRepo.findByCategoryId(categoryId, parseInt(limit), parseInt(offset));
    }
    return await imagesRepo.findByCategoryId(categoryId);
};

exports.uploadImage = async (fileData, bodyData) => {
    const { caption, category_id } = bodyData;
    const imageUrl = fileData.path; 
    const cloudinaryPublicId = fileData.filename;
    const width = fileData.width || null;
    const height = fileData.height || null;

    try {
        // Attempt DB insert
        const newId = await imagesRepo.create(cloudinaryPublicId, imageUrl, caption, category_id, width, height);
        return await imagesRepo.findById(newId);
    } catch (dbError) {
        // Rollback Cloudinary upload if DB insert fails
        console.error('DB Insert failed. Rolling back Cloudinary upload...', dbError);
        try {
            await cloudinary.uploader.destroy(cloudinaryPublicId);
        } catch (cloudinaryError) {
            console.error('Failed to rollback Cloudinary upload:', cloudinaryError);
        }
        throw dbError; // rethrow to be caught by controller
    }
};

exports.updateImage = async (id, caption, categoryId) => {
    const image = await imagesRepo.findById(id);
    if (!image) return null;

    const newCaption = caption !== undefined ? caption : image.caption;
    const newCategoryId = categoryId !== undefined ? categoryId : image.category_id;

    await imagesRepo.update(id, newCaption, newCategoryId);
    return await imagesRepo.findByIdWithCategory(id);
};

exports.deleteImage = async (id) => {
    const image = await imagesRepo.findById(id);
    if (!image) return false;

    // Delete from Cloudinary
    await cloudinary.uploader.destroy(image.cloudinary_public_id);

    // Delete from database
    await imagesRepo.deleteById(id);
    return true;
};
