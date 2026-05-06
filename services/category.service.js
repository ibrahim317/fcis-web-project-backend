const prisma = require('../db');

const getAllCategories = async () => {
  return prisma.category.findMany({
    include: {
      _count: {
        select: { products: true },
      },
    },
  });
};

const getCategoryById = async (id) => {
  return prisma.category.findUnique({
    where: { id: parseInt(id) },
    include: { products: true },
  });
};

const createCategory = async (data) => {
  return prisma.category.create({ data });
};

const updateCategory = async (id, data) => {
  return prisma.category.update({
    where: { id: parseInt(id) },
    data,
  });
};

const deleteCategory = async (id) => {
  return prisma.category.delete({
    where: { id: parseInt(id) },
  });
};

module.exports = {
  getAllCategories,
  getCategoryById,
  createCategory,
  updateCategory,
  deleteCategory,
};
