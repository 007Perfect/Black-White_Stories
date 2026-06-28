const Image = require('../models/Image');

const mapToOldFormat = (img) => {
    if (!img) return null;
    return {
        id: img._id.toString(),
        cloudinary_public_id: img.cloudinaryPublicId,
        image_url: img.imageUrl,
        caption: img.caption,
        category_id: img.category ? img.category._id.toString() : null,
        category_name: img.category ? img.category.name : null,
        width: img.width,
        height: img.height,
        created_at: img.createdAt
    };
};

exports.findAll = async (limit, offset) => {
    let query = Image.find().populate('category').sort({ createdAt: -1 });
    
    if (limit !== undefined) {
        const total = await Image.countDocuments();
        const page = offset !== undefined ? Math.floor(offset / limit) + 1 : 1;
        const pages = Math.ceil(total / limit);

        if (offset !== undefined) {
            query = query.skip(offset).limit(limit);
        } else {
            query = query.limit(limit);
        }
        
        const images = await query.exec();
        return {
            images: images.map(mapToOldFormat),
            total,
            page,
            pages
        };
    }
    
    const images = await query.exec();
    return images.map(mapToOldFormat);
};

exports.findByCategoryId = async (categoryId, limit, offset) => {
    let query = Image.find({ category: categoryId }).populate('category').sort({ createdAt: -1 });
    
    if (limit !== undefined) {
        const total = await Image.countDocuments({ category: categoryId });
        const page = offset !== undefined ? Math.floor(offset / limit) + 1 : 1;
        const pages = Math.ceil(total / limit);

        if (offset !== undefined) {
            query = query.skip(offset).limit(limit);
        } else {
            query = query.limit(limit);
        }
        
        const images = await query.exec();
        return {
            images: images.map(mapToOldFormat),
            total,
            page,
            pages
        };
    }

    const images = await query.exec();
    return images.map(mapToOldFormat);
};

exports.findById = async (id) => {
    const img = await Image.findById(id);
    if (!img) return null;
    return {
        id: img._id.toString(),
        cloudinary_public_id: img.cloudinaryPublicId,
        image_url: img.imageUrl,
        caption: img.caption,
        category_id: img.category ? img.category.toString() : null,
        width: img.width,
        height: img.height,
        created_at: img.createdAt
    };
};

exports.findByIdWithCategory = async (id) => {
    const img = await Image.findById(id).populate('category');
    return mapToOldFormat(img);
};

exports.create = async (cloudinaryPublicId, imageUrl, caption, categoryId, width, height) => {
    const img = await Image.create({
        cloudinaryPublicId,
        imageUrl,
        caption: caption || '',
        category: categoryId || null,
        width,
        height
    });
    return img._id.toString();
};

exports.update = async (id, caption, categoryId) => {
    await Image.findByIdAndUpdate(id, { caption, category: categoryId || null });
};

exports.deleteById = async (id) => {
    await Image.findByIdAndDelete(id);
};

exports.count = async () => {
    return await Image.countDocuments();
};

exports.getRecentUploads = async (limit) => {
    const images = await Image.find().populate('category').sort({ createdAt: -1 }).limit(limit);
    return images.map(mapToOldFormat);
};
