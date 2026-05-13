const prisma = require('../db');

const getAllUsers = async () => {
  return prisma.user.findMany({
    select: {
      id: true,
      name: true,
      email: true,
      role: true,
      phone: true,
      address: true,
      created_at: true,
    },
    orderBy: { created_at: 'desc' }
  });
};

const deleteUser = async (id) => {
  return prisma.user.delete({
    where: { id: parseInt(id) }
  });
};

const updateUserRole = async (id, role) => {
  return prisma.user.update({
    where: { id: parseInt(id) },
    data: { role: parseInt(role) }
  });
};

module.exports = {
  getAllUsers,
  deleteUser,
  updateUserRole
};
