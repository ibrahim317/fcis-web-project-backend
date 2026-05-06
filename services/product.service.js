const prisma = require('../db');

const getAllProducts = async (filters = {}) => {
  const { categoryId, minPrice, maxPrice, search } = filters;
  const where = {};

  if (categoryId) where.category_id = parseInt(categoryId);
  if (minPrice || maxPrice) {
    where.price = {};
    if (minPrice) where.price.gte = parseFloat(minPrice);
    if (maxPrice) where.price.lte = parseFloat(maxPrice);
  }
  if (search) {
    where.OR = [
      { name: { contains: search, mode: 'insensitive' } },
      { description: { contains: search, mode: 'insensitive' } },
    ];
  }

  return prisma.product.findMany({
    where,
    include: { category: true },
    orderBy: { created_at: 'desc' },
  });
};

const getProductById = async (id) => {
  return prisma.product.findUnique({
    where: { id: parseInt(id) },
    include: { category: true },
  });
};

const createProduct = async (data) => {
  return prisma.product.create({
    data: {
      ...data,
      category_id: parseInt(data.category_id),
      price: parseFloat(data.price),
      stock_quantity: parseInt(data.stock_quantity),
    },
  });
};

const updateProduct = async (id, data) => {
  const updateData = { ...data };
  if (data.category_id) updateData.category_id = parseInt(data.category_id);
  if (data.price) updateData.price = parseFloat(data.price);
  if (data.stock_quantity) updateData.stock_quantity = parseInt(data.stock_quantity);

  return prisma.product.update({
    where: { id: parseInt(id) },
    data: updateData,
  });
};

const deleteProduct = async (id) => {
  return prisma.product.delete({
    where: { id: parseInt(id) },
  });
};

module.exports = {
  getAllProducts,
  getProductById,
  createProduct,
  updateProduct,
  deleteProduct,
};
