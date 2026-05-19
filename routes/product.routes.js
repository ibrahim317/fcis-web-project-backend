const express = require('express');
const productController = require('../controllers/product.controller');
const { authenticate, isAdmin } = require('../middleware/auth.middleware');

const router = express.Router();

router.get('/', productController.getAllProducts);
router.post('/check-stock', productController.checkStock);
router.get('/:id', productController.getProductById);
router.post('/', authenticate, isAdmin, productController.createProduct);
router.put('/:id', authenticate, isAdmin, productController.updateProduct);
router.delete('/:id', authenticate, isAdmin, productController.deleteProduct);

module.exports = router;
