// Import Express.js
const express = require('express');

const app = express();
const PORT = 3000;

// Parse incoming JSON request bodies
app.use(express.json());

// Handle malformed JSON payloads
app.use((err, req, res, next) => {
  if (err instanceof SyntaxError && err.status === 400 && 'body' in err) {
    return res.status(400).json({ error: 'Invalid JSON format.' });
  }
  return next(err);
});

// In-memory array with 5 sample products
const products = [
  { id: 1, name: 'Wireless Mouse', category: 'Electronics', price: 799, quantity: 25 },
  { id: 2, name: 'Mechanical Keyboard', category: 'Electronics', price: 2499, quantity: 12 },
  { id: 3, name: 'JavaScript Guide', category: 'Books', price: 599, quantity: 40 },
  { id: 4, name: 'Office Chair', category: 'Furniture', price: 6999, quantity: 8 },
  { id: 5, name: 'Notebook Set', category: 'Stationery', price: 249, quantity: 60 },
];

// Counter for automatically generating unique product IDs
let nextId = 6;

// 1. GET /products -> Return all products
app.get('/products', (req, res) => {
  res.status(200).json(products);
});

// 6. GET /products/category/:category -> Filter products by category (case-insensitive)
// Defined before /products/:id for clear route matching
app.get('/products/category/:category', (req, res) => {
  const categoryParam = req.params.category.trim().toLowerCase();
  const filtered = products.filter((p) => p.category.toLowerCase() === categoryParam);

  if (filtered.length === 0) {
    return res.status(404).json({
      error: `No products found in category "${req.params.category}".`,
    });
  }

  return res.status(200).json(filtered);
});

// 2. GET /products/:id -> Return a single product by ID
app.get('/products/:id', (req, res) => {
  const id = Number(req.params.id);
  const product = products.find((p) => p.id === id);

  if (!product) {
    return res.status(404).json({ error: `Product with ID ${req.params.id} not found.` });
  }

  return res.status(200).json(product);
});

// 3. POST /products -> Create a new product
app.post('/products', (req, res) => {
  const { name, category, price, quantity } = req.body || {};

  // Validate required fields and numeric values
  if (typeof name !== 'string' || !name.trim()) {
    return res.status(400).json({ error: 'name is required and must be a non-empty string.' });
  }
  if (typeof category !== 'string' || !category.trim()) {
    return res.status(400).json({ error: 'category is required and must be a non-empty string.' });
  }
  if (typeof price !== 'number' || !Number.isFinite(price) || price <= 0) {
    return res.status(400).json({ error: 'price is required and must be a positive number.' });
  }
  if (typeof quantity !== 'number' || !Number.isInteger(quantity) || quantity < 0) {
    return res.status(400).json({
      error: 'quantity is required and must be a non-negative integer.',
    });
  }

  const newProduct = {
    id: nextId++,
    name: name.trim(),
    category: category.trim(),
    price,
    quantity,
  };

  products.push(newProduct);
  return res.status(201).json(newProduct);
});

// 4. PUT /products/:id -> Update an existing product
app.put('/products/:id', (req, res) => {
  const id = Number(req.params.id);
  const index = products.findIndex((p) => p.id === id);

  if (index === -1) {
    return res.status(404).json({ error: `Product with ID ${req.params.id} not found.` });
  }

  const { name, category, price, quantity } = req.body || {};
  if (name === undefined && category === undefined && price === undefined && quantity === undefined) {
    return res.status(400).json({
      error: 'Provide at least one field to update: name, category, price, or quantity.',
    });
  }

  // Validate provided fields
  if (name !== undefined && (typeof name !== 'string' || !name.trim())) {
    return res.status(400).json({ error: 'name must be a non-empty string.' });
  }
  if (category !== undefined && (typeof category !== 'string' || !category.trim())) {
    return res.status(400).json({ error: 'category must be a non-empty string.' });
  }
  if (price !== undefined && (typeof price !== 'number' || !Number.isFinite(price) || price <= 0)) {
    return res.status(400).json({ error: 'price must be a positive number.' });
  }
  if (quantity !== undefined && (typeof quantity !== 'number' || !Number.isInteger(quantity) || quantity < 0)) {
    return res.status(400).json({ error: 'quantity must be a non-negative integer.' });
  }

  const existing = products[index];
  products[index] = {
    ...existing,
    name: name !== undefined ? name.trim() : existing.name,
    category: category !== undefined ? category.trim() : existing.category,
    price: price !== undefined ? price : existing.price,
    quantity: quantity !== undefined ? quantity : existing.quantity,
  };

  return res.status(200).json(products[index]);
});

// 5. DELETE /products/:id -> Delete a product by ID
app.delete('/products/:id', (req, res) => {
  const id = Number(req.params.id);
  const index = products.findIndex((p) => p.id === id);

  if (index === -1) {
    return res.status(404).json({ error: `Product with ID ${req.params.id} not found.` });
  }

  const [deletedProduct] = products.splice(index, 1);
  return res.status(200).json({
    message: `Product with ID ${id} deleted successfully.`,
    product: deletedProduct,
  });
});

// Handle unknown routes
app.use((req, res) => {
  res.status(404).json({ error: 'Route not found.' });
});

// Start the server on port 3000
const server = app.listen(PORT, () => {
  console.log(`Product Management API running at http://localhost:${PORT}`);
  console.log('Press Ctrl+C to stop the server.');
});

// Handle server errors (for example, if port 3000 is already in use)
server.on('error', (err) => {
  console.error('Server error:', err.message);
});
