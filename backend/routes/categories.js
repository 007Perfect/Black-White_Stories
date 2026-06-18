const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const { body } = require('express-validator');
const categoriesController = require('../controllers/categoriesController');

router.get('/', categoriesController.getAll);

router.post('/', [auth, [
    body('name', 'Name is required').not().isEmpty().trim().escape(),
    body('description').optional().trim().escape()
]], categoriesController.create);

router.delete('/:id', auth, categoriesController.delete);

router.put('/:id', [auth, [
    body('name', 'Name is required').not().isEmpty().trim().escape(),
    body('description').optional().trim().escape()
]], categoriesController.update);

module.exports = router;
