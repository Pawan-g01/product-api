const express = require('express');
const fs = require('fs').promises;
const path = require('path');

const app = express();
app.use(express.json());

const DATA_FILE = path.join(__dirname, 'products.json');

// Read products.json file
async function readProducts() {
  try {
    const data = await fs.readFile(DATA_FILE, 'utf8');
    return JSON.parse(data);
  } catch (err) {
    if (err.code === 'ENOENT') return []; // file not found
    throw err;
  }
}

// Write to products.json file
async function writeProducts(products) {
  await fs.writeFile(DATA_FILE, JSON.stringify(products, null, 2));
}

// ✅ GET all products
app.get('/products', async (req, res) => {
  const products = await readProducts();
  res.json(products);
});

// ✅ GET only in-stock products
app.get('/products/instock', async (req, res) => {
  const products = await readProducts();
  res.json(products.filter(p => p.inStock));
});

// ✅ POST - add new product
app.post('/products', async (req, res) => {
  const { name, price, inStock } = req.body;
  if (!name || typeof price !== 'number' || typeof inStock !== 'boolean') {
    return res.status(400).json({ error: 'Invalid input' });
  }

  const products = await readProducts();
  const id = products.length ? Math.max(...products.map(p => p.id)) + 1 : 1;
  const newProduct = { id, name, price, inStock };
  products.push(newProduct);
  await writeProducts(products);
  res.status(201).json(newProduct);
});

// ✅ PUT - update product by id
app.put('/products/:id', async (req, res) => {
  const id = parseInt(req.params.id);
  const { name, price, inStock } = req.body;
  const products = await readProducts();
  const product = products.find(p => p.id === id);
  if (!product) return res.status(404).json({ error: 'Product not found' });

  if (name) product.name = name;
  if (price !== undefined) product.price = price;
  if (inStock !== undefined) product.inStock = inStock;

  await writeProducts(products);
  res.json(product);
});

// ✅ DELETE - remove product by id
app.delete('/products/:id', async (req, res) => {
  const id = parseInt(req.params.id);
  const products = await readProducts();
  const filtered = products.filter(p => p.id !== id);
  if (filtered.length === products.length)
    return res.status(404).json({ error: 'Product not found' });

  await writeProducts(filtered);
  res.json({ message: 'Product deleted successfully' });
});

// Start server
app.listen(3000, () => console.log('Server running on http://localhost:3000'));
