const express = require('express');
const feedbackController = require('../controllers/feedback.controller');
const { authenticate } = require('../middleware/auth.middleware');

const router = express.Router();

router.use(authenticate);

router.post('/', feedbackController.createFeedback);
router.get('/order/:orderId', feedbackController.getFeedbackByOrderId);

module.exports = router;
