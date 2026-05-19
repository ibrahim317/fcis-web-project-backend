const prisma = require('../db');
const cartService = require('./cart.service');

const createOrder = async (userId, { address, items }) => {
  let orderItems = [];
  let cartId = null;

  if (items && items.length > 0) {
    // Client-side cart provided items
    // We need to fetch product details to get current prices and stock
    for (const item of items) {
      const productId = parseInt(item.product_id || item.id);
      const product = await prisma.product.findUnique({ where: { id: productId } });
      if (!product) throw new Error(`Product not found: ${productId}`);
      orderItems.push({
        product_id: product.id,
        quantity: item.quantity,
        price: product.price,
        product: product
      });
    }
  } else {
    // Fallback to server-side cart
    const cart = await cartService.getCart(userId);
    if (cart.items.length === 0) {
      throw new Error('Cannot create order with an empty cart');
    }
    cartId = cart.id;
    orderItems = cart.items.map(item => ({
      product_id: item.product_id,
      quantity: item.quantity,
      price: item.product.price,
      product: item.product
    }));
  }

  const totalPrice = orderItems.reduce((sum, item) => {
    return sum + item.price * item.quantity;
  }, 0);

  // Check stock
  for (const item of orderItems) {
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
          create: orderItems.map((item) => ({
            product_id: item.product_id,
            quantity: item.quantity,
            price: item.price,
          })),
        },
      },
    });

    // 2. Decrease stock
    for (const item of orderItems) {
      await tx.product.update({
        where: { id: item.product_id },
        data: {
          stock_quantity: {
            decrement: item.quantity,
          },
        },
      });
    }

    // 3. Clear Cart only if we used the database cart
    if (cartId) {
      await tx.cartItem.deleteMany({
        where: { cart_id: cartId },
      });
    }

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
  if (status === 'CANCELLED') {
    const order = await prisma.order.findUnique({
      where: { id: parseInt(orderId) },
      include: { items: true }
    });

    if (!order) throw new Error('Order not found');
    if (order.status === 'CANCELLED') return order;

    return prisma.$transaction(async (tx) => {
      const updatedOrder = await tx.order.update({
        where: { id: parseInt(orderId) },
        data: { status },
      });

      for (const item of order.items) {
        await tx.product.update({
          where: { id: item.product_id },
          data: {
            stock_quantity: {
              increment: item.quantity,
            },
          },
        });
      }

      return updatedOrder;
    });
  }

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
