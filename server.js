require('dotenv').config();
const express = require('express');
const authRoutes = require('./routes/auth.routes');

const cors = require('cors');

const app = express();

app.use(cors());
app.use(express.json());

app.get('/', (req, res) => {
  res.status(200).json({ message: 'Server is running successfully!' });
});

app.use('/api/auth', authRoutes);
app.use('/api/categories', require('./routes/category.routes'));
app.use('/api/products', require('./routes/product.routes'));
app.use('/api/users', require('./routes/user.routes'));
app.use('/api/cart', require('./routes/cart.routes'));
app.use('/api/orders', require('./routes/order.routes'));
app.use('/api/feedbacks', require('./routes/feedback.routes'));
app.use('/api/admin', require('./routes/admin.routes'));

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
