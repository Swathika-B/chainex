const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const bcrypt = require('bcrypt');
const bodyParser = require('body-parser');

const app = express();

// Middleware setup
app.use(cors());
app.use(express.json());
app.use(bodyParser.json());

// MongoDB connection URI - replace with your own credentials/host
// ...existing code...
const uri = "mongodb://ChainexUser:Readonly2025@178.16.138.183:27118/chainexdevdb?authSource=chainexdevdb";
// ...existing code...

mongoose.connect(uri, { 
  useNewUrlParser: true, 
  useUnifiedTopology: true,
  dbName: 'chainexdevdb'
});
const connection = mongoose.connection;
connection.once('open', () => {
  console.log("MongoDB database connection established successfully");
});

// Import models
const User = require('./models/users');
const ItemStock = require('./models/itemstocks');
const ItemStockHistory = require('./models/itemstockhistories');


// ===== READ-ONLY API ROUTES =====

// Get all users
app.get('/users', async (req, res) => {
  try {
    const users = await User.find({});
    res.json(users);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Get all itemstocks
app.get('/itemstocks', async (req, res) => {
  try {
    const stocks = await ItemStock.find({});
    res.json(stocks);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Get all itemstockhistories
app.get('/itemstockhistories', async (req, res) => {
  try {
    const histories = await ItemStockHistory.find({});
    res.json(histories);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});


// ===== SIGNUP ROUTE WITH VALIDATIONS =====
app.post('/signup', async (req, res) => {
  try {
    const { username, email, password, confirmPassword } = req.body;

    // Check required fields
    if (!username || !email || !password || !confirmPassword) {
      return res.status(400).json({ error: 'All fields are required.' });
    }
    // Confirm passwords match
    if (password !== confirmPassword) {
      return res.status(400).json({ error: 'Passwords do not match.' });
    }
    // Email validation regex
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      return res.status(400).json({ error: 'Invalid email format.' });
    }
    // Username already exists check
    if (await User.findOne({ username })) {
      return res.status(400).json({ error: 'Username already exists.' });
    }
    // Email already exists check
    if (await User.findOne({ email })) {
      return res.status(400).json({ error: 'Email already registered.' });
    }

    // Hash password with bcrypt
    const hashedPassword = await bcrypt.hash(password, 10);
    const newUser = new User({ username, email, password: hashedPassword });
    await newUser.save();

    res.json({ message: 'User created successfully!' });
  } catch (err) {
    res.status(500).json({ error: 'Signup failed.' });
  }
});


// ===== LOGIN ROUTE WITH BCRYPT VERIFICATION =====
app.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      return res.status(400).json({ error: 'Email and password are required.' });
    }

    const user = await User.findOne({ email });
    if (!user) {
      return res.status(400).json({ error: 'Email ID is not listed. Please signup.' });
    }

    const pwMatch = await bcrypt.compare(password, user.password);
    if (!pwMatch) {
      return res.status(400).json({ error: 'Incorrect password.' });
    }

    // Find if the user is in any warehouse POCs
    const Warehouse = require('./models/warehouses');
    const warehouses = await Warehouse.find({ 'poc.userId': user._id });
    
    // Collect relevant warehouse and itemstocks for this user
    let itemStocksForUser = [];
    if (warehouses && warehouses.length > 0) {
      // Find all warehouse _ids
      const warehouseIds = warehouses.map(w => w._id);
      // Find itemstocks for these warehouses
      itemStocksForUser = await ItemStock.find({ warehouseId: { $in: warehouseIds } });
    }

    res.json({ 
      message: 'Login successful!',
      user: { _id: user._id, email: user.email, username: user.username },
      warehouses,
      itemStocksForUser
    });
  } catch (err) {
    console.error('Login route error:', err);
    res.status(500).json({ error: 'Login failed.' });
  }
});

// ===== ALERTS ROUTE (FILTER BY warehouseIds OPTIONAL) =====
app.get('/alerts', async (req, res) => {
  try {
    const { warehouseIds } = req.query; // Comma-separated list of IDs as string
    let filter = {};
    if (warehouseIds) {
      // Split and convert to Mongo ObjectIds
      const ids = warehouseIds.split(',').map(id => id.trim()).filter(Boolean);
      if (ids.length > 0) {
        filter.warehouseId = { $in: ids };
      }
    }
    const items = await ItemStock.find(filter);
    const alerts = [];
    items.forEach(row => {
      const availableStock = parseInt(row.availableStock) || 0;
      const damagedStock = parseInt(row.damagedStock) || 0;
      const reorderLevel = parseInt(row.reorderLevel) || 0;
      const effectiveStock = availableStock - damagedStock;
      if (effectiveStock < reorderLevel) {
        alerts.push(
          `Alert: Item ID ${row.itemId} about to get out of stock! Effective stock (available - damaged): ${effectiveStock}, Reorder level: ${reorderLevel}. Please restock it earlier.`
        );
      }
    });
    res.json(alerts);
  } catch (error) {
    res.status(500).json({ error: 'Failed to generate alerts' });
  }
});

// ===== RECOMMENDATIONS ROUTE (FILTER BY warehouseIds OPTIONAL) =====
app.get('/recommendations', async (req, res) => {
  try {
    const { warehouseIds } = req.query;
    let filter = {};
    if (warehouseIds) {
      const ids = warehouseIds.split(',').map(id => id.trim()).filter(Boolean);
      if (ids.length > 0) {
        filter.warehouseId = { $in: ids };
      }
    }
    const histories = await ItemStockHistory.find(filter);
    const recommendations = [];
    const today = new Date(2025, 9, 10); // October 10, 2025
    histories.forEach(row => {
      if (!row.updatedAt) return;
      const stockStatus = (row.stockStatus || "").toUpperCase();
      const availableStock = parseInt(row.availableStock, 10) || 0;
      const reorderLevel = parseInt(row.reorderLevel, 10) || 0;
      const updatedAt = new Date(row.updatedAt);
      if (stockStatus.includes("OUT") || availableStock < reorderLevel) {
        const targetRecommendDay = new Date(updatedAt);
        targetRecommendDay.setMonth(targetRecommendDay.getMonth() - 1);
        if (
          targetRecommendDay.getMonth() === today.getMonth() &&
          targetRecommendDay.getDate() === today.getDate() &&
          targetRecommendDay.getFullYear() !== today.getFullYear()
        ) {
          recommendations.push(
            `Recommendation: For item ID ${row.itemId}, consider reordering. It was out of stock last year on ${updatedAt.toDateString()}`
          );
        }
      }
    });
    res.json(recommendations);
  } catch (error) {
    res.status(500).json({ error: 'Failed to generate recommendations' });
  }
});

// ===== WAREHOUSES API ROUTE =====
app.get('/warehouses', async (req, res) => {
  try {
    const Warehouse = require('./models/warehouses');
    const warehouses = await Warehouse.find({});
    res.json(warehouses);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Serve static frontend files from 'public' directory
app.use(express.static('public'));


// Start the Express server on port 5000 or environment port
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
