const feedbackService = require('../services/feedback.service');

const createFeedback = async (req, res) => {
  try {
    const { orderId, rating, comment } = req.body;
    if (!orderId) {
      return res.status(400).json({ error: 'orderId is required' });
    }
    if (rating === undefined || rating === null) {
      return res.status(400).json({ error: 'rating is required' });
    }

    const feedback = await feedbackService.createFeedback(req.user.id, {
      orderId,
      rating,
      comment,
    });
    res.status(201).json(feedback);
  } catch (error) {
    const message = error.message;
    if (message === 'Unauthorized') {
      return res.status(403).json({ error: message });
    }
    if (message === 'Order not found') {
      return res.status(404).json({ error: message });
    }
    if (
      message === 'Feedback already exists for this order' ||
      message === 'Feedback is only allowed for shipped orders' ||
      message === 'Rating must be an integer between 1 and 5' ||
      message === 'Invalid order ID'
    ) {
      return res.status(400).json({ error: message });
    }
    res.status(500).json({ error: message });
  }
};

const getFeedbackByOrderId = async (req, res) => {
  try {
    const feedback = await feedbackService.getFeedbackByOrderId(
      req.params.orderId,
      req.user.id,
      req.user.role === 1
    );
    res.json(feedback);
  } catch (error) {
    const message = error.message;
    if (message === 'Unauthorized') {
      return res.status(403).json({ error: message });
    }
    if (message === 'Order not found' || message === 'Feedback not found') {
      return res.status(404).json({ error: message });
    }
    if (message === 'Invalid order ID') {
      return res.status(400).json({ error: message });
    }
    res.status(500).json({ error: message });
  }
};

module.exports = {
  createFeedback,
  getFeedbackByOrderId,
};
