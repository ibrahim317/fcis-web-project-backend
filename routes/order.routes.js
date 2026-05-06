const express = require('express');
const orderController = require('../controllers/order.controller');
const { authenticate, isAdmin } = require('../middleware/auth.middleware');

const router = express.Router();

router.use(authenticate);

router.post('/', orderController.createOrder);
router.get('/my-orders', orderController.getMyOrders);
router.get('/:id', orderController.getOrderById);

// Admin only
router.get('/', isAdmin, orderController.getAllOrders);
router.patch('/:id/status', isAdmin, orderController.updateOrderStatus);

module.exports = router;
