const prisma = require('../db');

const getCart = async (userId) => {
  let cart = await prisma.cart.findUnique({
    where: { user_id: userId },
    include: {
      items: {
        include: { product: true },
      },
    },
  });

  if (!cart) {
    cart = await prisma.cart.create({
      data: { user_id: userId },
      include: { items: { include: { product: true } } },
    });
  }

  return cart;
};

const addToCart = async (userId, { productId, quantity }) => {
  const cart = await getCart(userId);
  const existingItem = cart.items.find((item) => item.product_id === productId);

  if (existingItem) {
    return prisma.cartItem.update({
      where: { id: existingItem.id },
      data: { quantity: existingItem.quantity + quantity },
    });
  }

  return prisma.cartItem.create({
    data: {
      cart_id: cart.id,
      product_id: productId,
      quantity,
    },
  });
};

const updateCartItem = async (userId, itemId, { quantity }) => {
  const cart = await getCart(userId);
  const item = await prisma.cartItem.findUnique({
    where: { id: parseInt(itemId) },
  });

  if (!item || item.cart_id !== cart.id) {
    throw new Error('Item not found in your cart');
  }

  if (quantity <= 0) {
    return prisma.cartItem.delete({ where: { id: item.id } });
  }

  return prisma.cartItem.update({
    where: { id: item.id },
    data: { quantity },
  });
};

const removeFromCart = async (userId, itemId) => {
  const cart = await getCart(userId);
  const item = await prisma.cartItem.findUnique({
    where: { id: parseInt(itemId) },
  });

  if (!item || item.cart_id !== cart.id) {
    throw new Error('Item not found in your cart');
  }

  return prisma.cartItem.delete({
    where: { id: item.id },
  });
};

const clearCart = async (userId) => {
  const cart = await getCart(userId);
  return prisma.cartItem.deleteMany({
    where: { cart_id: cart.id },
  });
};

module.exports = {
  getCart,
  addToCart,
  updateCartItem,
  removeFromCart,
  clearCart,
};
