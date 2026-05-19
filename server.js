require('dotenv').config();
const express = require('express');
const authRoutes = require('./routes/auth.routes');
const errorHandler = require('./middleware/error.middleware');

const cors = require('cors');

const app = express();

app.use(cors());
app.use(express.json());

app.get('/', (req, res) => {
  res.status(200).json({ message: 'Server is running successfully!' });
});

app.get('/api/health', async (req, res) => {
  try {
    const prisma = require('./db');
    await prisma.$queryRaw`SELECT 1`;
    res.status(200).json({
      status: 'OK',
      message: 'Backend and Database are online'
    });
  } catch (error) {
    res.status(503).json({
      status: 'Error',
      message: 'Database connection failed. Backend is offline.'
    });
  }
});

app.use('/api/auth', authRoutes);
app.use('/api/categories', require('./routes/category.routes'));
app.use('/api/products', require('./routes/product.routes'));
app.use('/api/users', require('./routes/user.routes'));
app.use('/api/cart', require('./routes/cart.routes'));
app.use('/api/orders', require('./routes/order.routes'));
app.use('/api/feedbacks', require('./routes/feedback.routes'));
app.use('/api/admin', require('./routes/admin.routes'));

app.use(errorHandler);

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
