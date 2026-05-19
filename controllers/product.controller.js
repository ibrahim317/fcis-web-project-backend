const productService = require('../services/product.service');

const getAllProducts = async (req, res) => {
  try {
    const products = await productService.getAllProducts(req.query);
    res.json(products);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

const getProductById = async (req, res) => {
  try {
    const product = await productService.getProductById(req.params.id);
    if (!product) return res.status(404).json({ error: 'Product not found' });
    res.json(product);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

const createProduct = async (req, res) => {
  try {
    const product = await productService.createProduct(req.body);
    res.status(201).json(product);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
};

const updateProduct = async (req, res) => {
  try {
    const product = await productService.updateProduct(req.params.id, req.body);
    res.json(product);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
};

const deleteProduct = async (req, res) => {
  try {
    await productService.deleteProduct(req.params.id);
    res.status(204).send();
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

const checkStock = async (req, res) => {
  try {
    const { items } = req.body;

    if (!items || !Array.isArray(items) || items.length === 0) {
      return res.status(400).json({ error: 'Items array is required' });
    }

    const productIds = items.map(item => parseInt(item.product_id));

    const products = await require('../db').product.findMany({
      where: { id: { in: productIds } },
      select: { id: true, name: true, stock_quantity: true },
    });

    const issues = [];

    for (const item of items) {
      const product = products.find(p => p.id === parseInt(item.product_id));

      if (!product) {
        issues.push({
          product_id: parseInt(item.product_id),
          id: parseInt(item.product_id),
          message: 'Product not found',
          available: 0,
          requested: item.requested_quantity,
        });
      } else if (product.stock_quantity < item.requested_quantity) {
        issues.push({
          product_id: product.id,
          id: product.id,
          name: product.name,
          message: `Only ${product.stock_quantity} available in stock`,
          available: product.stock_quantity,
          requested: item.requested_quantity,
        });
      }
    }

    res.json({ hasIssues: issues.length > 0, issues });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

module.exports = {
  getAllProducts,
  getProductById,
  createProduct,
  updateProduct,
  deleteProduct,
  checkStock,
};
