const mongoose = require('mongoose');

const imageSchema = mongoose.Schema(
    {
        cloudinaryPublicId: {
            type: String,
            required: true,
        },
        imageUrl: {
            type: String,
            required: true,
        },
        caption: {
            type: String,
        },
        category: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'Category',
            index: true,
        },
        width: {
            type: Number,
        },
        height: {
            type: Number,
        },
    },
    {
        timestamps: true,
    }
);

const Image = mongoose.model('Image', imageSchema);

module.exports = Image;
