const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const { upload } = require('../config/cloudinary');
const { body } = require('express-validator');
const imagesController = require('../controllers/imagesController');

// @route   GET api/images
router.get('/', imagesController.getAll);

// @route   GET api/images/category/:id
router.get('/category/:id', imagesController.getByCategory);

// @route   POST api/images/upload
router.post(
    '/upload', 
    auth, 
    upload.single('image'), 
    [
        body('caption').optional().trim().escape(),
        body('category_id').optional().trim().escape()
    ],
    imagesController.upload
);

// @route   PUT api/images/:id
router.put(
    '/:id', 
    auth, 
    [
        body('caption').optional().trim().escape(),
        body('category_id').optional().trim().escape()
    ],
    imagesController.update
);

// @route   DELETE api/images/:id
router.delete('/:id', auth, imagesController.delete);

module.exports = router;
