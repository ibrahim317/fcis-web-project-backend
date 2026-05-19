const prisma = require('../db');

const validateRating = (rating) => {
  const value = parseInt(rating, 10);
  if (Number.isNaN(value) || value < 1 || value > 5) {
    throw new Error('Rating must be an integer between 1 and 5');
  }
  return value;
};

const createFeedback = async (userId, { orderId, rating, comment }) => {
  const parsedOrderId = parseInt(orderId, 10);
  if (Number.isNaN(parsedOrderId)) {
    throw new Error('Invalid order ID');
  }

  const validatedRating = validateRating(rating);

  const order = await prisma.order.findUnique({
    where: { id: parsedOrderId },
  });

  if (!order) throw new Error('Order not found');
  if (order.user_id !== userId) throw new Error('Unauthorized');
  if (order.status !== 'SHIPPED') {
    throw new Error('Feedback is only allowed for shipped orders');
  }

  const existing = await prisma.feedback.findUnique({
    where: { order_id: parsedOrderId },
  });

  if (existing) {
    throw new Error('Feedback already exists for this order');
  }

  try {
    return await prisma.feedback.create({
      data: {
        user_id: userId,
        order_id: parsedOrderId,
        rating: validatedRating,
        comment: comment?.trim() || null,
      },
    });
  } catch (error) {
    if (error.code === 'P2002') {
      throw new Error('Feedback already exists for this order');
    }
    throw error;
  }
};

const getFeedbackByOrderId = async (orderId, userId, isAdmin = false) => {
  const parsedOrderId = parseInt(orderId, 10);
  if (Number.isNaN(parsedOrderId)) {
    throw new Error('Invalid order ID');
  }

  const order = await prisma.order.findUnique({
    where: { id: parsedOrderId },
  });

  if (!order) throw new Error('Order not found');
  if (!isAdmin && order.user_id !== userId) throw new Error('Unauthorized');

  const feedback = await prisma.feedback.findUnique({
    where: { order_id: parsedOrderId },
  });

  if (!feedback) throw new Error('Feedback not found');

  return feedback;
};

module.exports = {
  createFeedback,
  getFeedbackByOrderId,
};
