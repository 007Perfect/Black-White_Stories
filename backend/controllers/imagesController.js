const imagesService = require('../services/imagesService');

exports.getAll = async (req, res, next) => {
    try {
        const { page, limit } = req.query;
        const images = await imagesService.getAllImages(page, limit);
        res.json(images);
    } catch (err) {
        next(err);
    }
};

exports.getByCategory = async (req, res, next) => {
    try {
        const { page, limit } = req.query;
        const images = await imagesService.getImagesByCategory(req.params.id, page, limit);
        res.json(images);
    } catch (err) {
        next(err);
    }
};

const { cloudinary } = require('../config/cloudinary');

exports.upload = async (req, res, next) => {
    try {
        if (!req.file) {
            return res.status(400).json({ error: 'No image file provided' });
        }

        // Upload to Cloudinary using upload_stream
        const uploadResult = await new Promise((resolve, reject) => {
            const stream = cloudinary.uploader.upload_stream(
                {
                    folder: 'studiogallery',
                    allowed_formats: ['jpg', 'png', 'jpeg', 'webp'],
                    transformation: [{ quality: 'auto', fetch_format: 'auto' }]
                },
                (error, result) => {
                    if (error) return reject(error);
                    resolve(result);
                }
            );
            stream.end(req.file.buffer);
        });

        // Mock req.file for existing service
        const fileData = {
            path: uploadResult.secure_url,
            filename: uploadResult.public_id,
            width: uploadResult.width,
            height: uploadResult.height
        };

        const newImage = await imagesService.uploadImage(fileData, req.body);
        res.json(newImage);
    } catch (err) {
        next(err);
    }
};

exports.update = async (req, res, next) => {
    try {
        const { caption, category_id } = req.body;
        const updatedImage = await imagesService.updateImage(req.params.id, caption, category_id);
        
        if (!updatedImage) {
            return res.status(404).json({ error: 'Image not found' });
        }
        res.json(updatedImage);
    } catch (err) {
        next(err);
    }
};

exports.delete = async (req, res, next) => {
    try {
        const success = await imagesService.deleteImage(req.params.id);
        if (!success) {
            return res.status(404).json({ error: 'Image not found' });
        }
        res.json({ message: 'Image removed' });
    } catch (err) {
        next(err);
    }
};
