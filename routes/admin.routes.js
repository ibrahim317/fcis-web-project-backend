const express = require('express');
const prisma = require('../db');
const { authenticate, isAdmin } = require('../middleware/auth.middleware');

const router = express.Router();

router.get('/stats', authenticate, isAdmin, async (req, res) => {
  try {
    const totalUsers = await prisma.user.count();
    const totalProducts = await prisma.product.count();
    const totalOrders = await prisma.order.count();
    
    const orders = await prisma.order.findMany({
      select: { total_price: true }
    });
    
    const totalRevenue = orders.reduce((sum, order) => sum + order.total_price, 0);

    res.status(200).json({
      totalUsers,
      totalProducts,
      totalOrders,
      totalRevenue
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
