// server.js
require('dotenv').config(); // Secure DB access info 
const express = require('express');
const app = express();

// Configure middlewares [cite: 110]
app.use(express.json()); 

// Base endpoint check [cite: 109]
app.get('/', (req, res) => {
  res.status(200).json({ message: "Server is running successfully!" });
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
