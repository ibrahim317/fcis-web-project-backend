const prisma = require('../db');
const { hashPassword, comparePassword } = require('../utils/hash');
const { generateToken } = require('../utils/jwt');

const makeError = (message, status) => {
  const err = new Error(message);
  err.status = status;
  return err;
};

const register = async ({ name, email, password, phone = '', address = '' }) => {
  const existing = await prisma.user.findUnique({ where: { email } });
  if (existing) throw makeError('Email already in use', 409);

  const hashed = await hashPassword(password);

  return prisma.user.create({
    data: { name, email, password: hashed, phone, address },
    select: { id: true, name: true, email: true, role: true, created_at: true },
  });
};

const login = async ({ email, password }) => {
  const user = await prisma.user.findUnique({ where: { email } });
  if (!user) throw makeError('Invalid email or password', 401);

  const match = await comparePassword(password, user.password);
  if (!match) throw makeError('Invalid email or password', 401);

  const token = generateToken({ id: user.id, role: user.role });
  const { password: _, ...userData } = user;
  return { 
    token, 
    user: {
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role
    }
  };
};

module.exports = { register, login };
