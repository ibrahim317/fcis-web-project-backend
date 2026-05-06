const prisma = require('../db');
const cartService = require('./cart.service');

const createOrder = async (userId, { address }) => {
  const cart = await cartService.getCart(userId);

  if (cart.items.length === 0) {
    throw new Error('Cannot create order with an empty cart');
  }

  const totalPrice = cart.items.reduce((sum, item) => {
    return sum + item.product.price * item.quantity;
  }, 0);

  // Check stock and update
  for (const item of cart.items) {
    if (item.product.stock_quantity < item.quantity) {
      throw new Error(`Insufficient stock for product: ${item.product.name}`);
    }
  }

  const order = await prisma.$transaction(async (tx) => {
    // 1. Create Order
    const newOrder = await tx.order.create({
      data: {
        user_id: userId,
        total_price: totalPrice,
        address,
        status: 'PENDING',
        items: {
          create: cart.items.map((item) => ({
            product_id: item.product_id,
            quantity: item.quantity,
            price: item.product.price,
          })),
        },
      },
    });

    // 2. Decrease stock
    for (const item of cart.items) {
      await tx.product.update({
        where: { id: item.product_id },
        data: {
          stock_quantity: {
            decrement: item.quantity,
          },
        },
      });
    }

    // 3. Clear Cart
    await tx.cartItem.deleteMany({
      where: { cart_id: cart.id },
    });

    return newOrder;
  });

  return order;
};

const getOrdersByUser = async (userId) => {
  return prisma.order.findMany({
    where: { user_id: userId },
    include: {
      items: {
        include: { product: true },
      },
    },
    orderBy: { created_at: 'desc' },
  });
};

const getOrderById = async (orderId, userId, isAdmin = false) => {
  const order = await prisma.order.findUnique({
    where: { id: parseInt(orderId) },
    include: {
      items: {
        include: { product: true },
      },
      user: {
        select: { name: true, email: true, phone: true },
      },
    },
  });

  if (!order) throw new Error('Order not found');
  if (!isAdmin && order.user_id !== userId) throw new Error('Unauthorized');

  return order;
};

const getAllOrders = async () => {
  return prisma.order.findMany({
    include: {
      user: {
        select: { name: true, email: true },
      },
    },
    orderBy: { created_at: 'desc' },
  });
};

const updateOrderStatus = async (orderId, status) => {
  return prisma.order.update({
    where: { id: parseInt(orderId) },
    data: { status },
  });
};

module.exports = {
  createOrder,
  getOrdersByUser,
  getOrderById,
  getAllOrders,
  updateOrderStatus,
};
