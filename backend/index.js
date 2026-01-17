const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '.env') });

const express = require('express');
const cors = require('cors');
const multer = require('multer');
const fs = require('fs');
const jwt = require('jsonwebtoken');
const { createClient } = require('@supabase/supabase-js');
const { createServer } = require('http');

const app = express();
const server = createServer(app);
const io = require('socket.io')(server, { cors: { origin: "*" } });

const port = process.env.PORT || 5001;
const supabaseUrl = process.env.SUPABASE_URL;
const supabaseKey = process.env.SUPABASE_KEY;

const supabase = createClient(supabaseUrl, supabaseKey);
const JWT_SECRET = process.env.JWT_SECRET || 'your-secret-key';

// Middleware for JWT authentication
const authenticateToken = (req, res, next) => {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];

  if (!token) {
    return res.status(401).json({ success: false, error: 'Access token required' });
  }

  jwt.verify(token, JWT_SECRET, (err, user) => {
    if (err) {
      return res.status(403).json({ success: false, error: 'Invalid token' });
    }
    req.user = user;
    next();
  });
};

// Middleware for admin role verification
const requireAdmin = (req, res, next) => {
  if (req.user.role !== 'admin') {
    return res.status(403).json({ success: false, error: 'Admin access required' });
  }
  next();
};

// Setup upload directory
const uploadDir = path.join(__dirname, 'upload/images');
if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, { recursive: true });
}

app.use(express.json());
app.use(cors());
app.use('/images', express.static(uploadDir));

const storage = multer.diskStorage({
  destination: uploadDir,
  filename: (req, file, cb) => {
    const uniqueName = `${file.fieldname}_${Date.now()}${path.extname(file.originalname)}`;
    cb(null, uniqueName);
  }
});
const upload = multer({ storage });

// Root endpoint
app.get('/', (req, res) => {
  res.send('Express App is Running');
});

// ================= AUTHENTICATION ==================

// Regular user registration
app.post('/register', async (req, res) => {
  try {
    const { email, password, role = 'user' } = req.body;

    if (!email || !password) {
      return res.status(400).json({ success: false, error: 'Email and password required' });
    }

    const userData = {
      email,
      password,
      role,
      created_at: new Date()
    };

    const { data, error } = await supabase.from('users').insert([userData]).select();
    if (error) throw error;

    const token = jwt.sign(
      { id: data[0].id, email: data[0].email, role: data[0].role },
      JWT_SECRET,
      { expiresIn: '24h' }
    );

    res.json({ success: true, token, user: { id: data[0].id, email: data[0].email, role: data[0].role } });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, error: err.message });
  }
});

// Regular user login
app.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ success: false, error: 'Email and password required' });
    }

    const { data, error } = await supabase
      .from('users')
      .select('*')
      .eq('email', email)
      .single();

    if (error || !data) {
      return res.status(401).json({ success: false, error: 'Invalid credentials' });
    }

    if (data.password !== password) {
      return res.status(401).json({ success: false, error: 'Invalid credentials' });
    }

    const token = jwt.sign(
      { id: data.id, email: data.email, role: data.role },
      JWT_SECRET,
      { expiresIn: '24h' }
    );

    res.json({ success: true, token, user: { id: data.id, email: data.email, role: data.role } });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, error: err.message });
  }
});

// ================= ADMIN LOGIN ==================
app.post('/admin/login', async (req, res) => {
  try {
    console.log('🔍 ADMIN LOGIN REQUEST:', req.body);
    console.log('🔍 Headers:', req.headers);

    const { email, password } = req.body;

    if (!email || !password) {
      console.log('❌ Missing email or password');
      return res.status(400).json({ success: false, error: 'Email and password required' });
    }

    const { data, error } = await supabase
      .from('users')
      .select('*')
      .eq('email', email)
      .single();

    if (error || !data) {
      console.log('❌ User not found:', error);
      return res.status(401).json({ success: false, error: 'Invalid credentials' });
    }

    console.log('🔍 Found user:', { email: data.email, role: data.role });

    if (data.password !== password || data.role !== 'admin') {
      console.log('❌ Invalid password or role:', { passwordMatch: data.password === password, role: data.role });
      return res.status(401).json({ success: false, error: 'Invalid admin credentials' });
    }

    console.log('✅ Admin login successful for:', email);

    const token = jwt.sign(
      { id: data.id, email: data.email, role: data.role },
      JWT_SECRET,
      { expiresIn: '24h' }
    );

    res.json({ success: true, token, user: { id: data.id, email: data.email, role: data.role } });
  } catch (err) {
    console.error('💥 Admin login error:', err);
    res.status(500).json({ success: false, error: err.message });
  }
});

// ================= UPLOAD & PRODUCT MANAGEMENT ==================
app.post('/upload', upload.single('product'), (req, res) => {
  if (!req.file) {
    return res.status(400).json({ success: false, message: 'No file uploaded' });
  }
  const imageUrl = `http://localhost:${port}/images/${req.file.filename}`;
  res.json({ success: true, image_url: imageUrl });
});

// Add product (admin only)
app.post('/addproduct', authenticateToken, requireAdmin, async (req, res) => {
  try {
    const product = {
      name: req.body.name,
      image: req.body.image,
      category: req.body.category,
      new_price: req.body.new_price,
      old_price: req.body.old_price,
      date: new Date(),
      available: true,
    };

    const { data, error } = await supabase.from('products').insert([product]);
    if (error) throw error;

    res.json({ success: true, product: data });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, error: err.message });
  }
});

// Remove product (admin only)
app.post('/removeproduct', authenticateToken, requireAdmin, async (req, res) => {
  try {
    const { id } = req.body;
    const { data, error } = await supabase.from('products').delete().eq('id', id);
    if (error) throw error;

    res.json({ success: true });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, error: err.message });
  }
});

// Get all products
app.get('/allproducts', authenticateToken, async (req, res) => {
  try {
    const { data, error } = await supabase.from('products').select('*');
    if (error) throw error;
    res.json(data);
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, error: err.message });
  }
});

// Update product availability (admin only)
app.post('/updateproduct', authenticateToken, requireAdmin, async (req, res) => {
  try {
    const { id, available } = req.body;
    const { data, error } = await supabase
      .from('products')
      .update({ available })
      .eq('id', id);

    if (error) throw error;

    // Emit real-time update to all connected clients
    io.emit('product_update');

    res.json({ success: true, product: data });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, error: err.message });
  }
});

// ================= CART & ORDERS ==================

// Add to cart
app.post('/addtocart', authenticateToken, async (req, res) => {
  try {
    const { product_id, quantity, size } = req.body;
    const user_id = req.user.id;

    const { data: existing } = await supabase
      .from('cart_items')
      .select('*')
      .eq('user_id', user_id)
      .eq('product_id', product_id)
      .eq('size', size)
      .single();

    if (existing) {
      const newQuantity = existing.quantity + quantity;
      const { data } = await supabase
        .from('cart_items')
        .update({ quantity: newQuantity })
        .eq('id', existing.id);

      res.json({ success: true, cart_item: data });
    } else {
      const { data } = await supabase
        .from('cart_items')
        .insert([{ user_id, product_id, quantity, size: size || null }]);

      res.json({ success: true, cart_item: data });
    }
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, error: err.message });
  }
});

// Get cart items
app.get('/cart', authenticateToken, async (req, res) => {
  try {
    const user_id = req.user.id;
    const { data, error } = await supabase
      .from('cart_items')
      .select('*, products(*)')
      .eq('user_id', user_id);

    if (error) throw error;
    res.json(data);
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, error: err.message });
  }
});

// Remove from cart
app.post('/removefromcart', authenticateToken, async (req, res) => {
  try {
    const { product_id, size } = req.body;
    const user_id = req.user.id;

    const { data, error } = await supabase
      .from('cart_items')
      .delete()
      .eq('user_id', user_id)
      .eq('product_id', product_id)
      .eq('size', size);

    if (error) throw error;
    res.json({ success: true });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, error: err.message });
  }
});

// Create order
app.post('/createorder', authenticateToken, async (req, res) => {
  try {
    const { cart_items, total_amount, address } = req.body;
    const user_id = req.user.id;

    const orderData = {
      user_id,
      total_amount,
      status: 'pending',
      address: JSON.stringify(address),
      created_at: new Date()
    };

    const { data: order, error: orderError } = await supabase
      .from('orders')
      .insert([orderData])
      .select()
      .single();

    if (orderError) throw orderError;

    const orderItems = cart_items.map(item => ({
      order_id: order.id,
      product_id: item.product_id,
      quantity: item.quantity,
      size: item.size,
      price: item.price
    }));

    const { data: items, error: itemsError } = await supabase
      .from('order_items')
      .insert(orderItems);

    if (itemsError) throw itemsError;

    const { error: clearError } = await supabase
      .from('cart_items')
      .delete()
      .eq('user_id', user_id);

    if (clearError) throw clearError;

    res.json({ success: true, order, order_items: items });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, error: err.message });
  }
});

// Get user orders
app.get('/orders', authenticateToken, async (req, res) => {
  try {
    const user_id = req.user.id;

    const { data: orders, error } = await supabase
      .from('orders')
      .select(`
        *,
        order_items (
          *,
          products (*)
        )
      `)
      .eq('user_id', user_id)
      .order('created_at', { ascending: false });

    if (error) throw error;
    res.json(orders);
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, error: err.message });
  }
});

// ================= ADMIN ORDER MANAGEMENT ==================
app.get('/admin/orders', authenticateToken, requireAdmin, async (req, res) => {
  try {
    const { data: orders, error } = await supabase
      .from('orders')
      .select(`
        *,
        users!inner (email, role),
        order_items (
          *,
          products (*)
        )
      `)
      .eq('users.role', 'user')
      .order('created_at', { ascending: false });

    if (error) throw error;
    res.json(orders);
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, error: err.message });
  }
});

app.post('/admin/updateorder', authenticateToken, requireAdmin, async (req, res) => {
  try {
    const { id, status } = req.body;

    const { data, error } = await supabase
      .from('orders')
      .update({ status })
      .eq('id', id);

    if (error) throw error;
    res.json({ success: true, order: data });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, error: err.message });
  }
});

// Get all users for admin
app.get('/admin/users', authenticateToken, requireAdmin, async (req, res) => {
  try {
    const { data: users, error } = await supabase
      .from('users')
      .select('id, email, role, created_at')
      .order('created_at', { ascending: false });

    if (error) throw error;

    // Get order counts for each user
    const usersWithOrderCounts = await Promise.all(
      users.map(async (user) => {
        const { data: orders, error: ordersError } = await supabase
          .from('orders')
          .select('id')
          .eq('user_id', user.id);

        if (ordersError) throw ordersError;

        return {
          ...user,
          order_count: orders ? orders.length : 0
        };
      })
    );

    res.json(usersWithOrderCounts);
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, error: err.message });
  }
});

app.post('/admin/toggleblock', authenticateToken, requireAdmin, async (req, res) => {
  try {
    const { id, blocked } = req.body;

    const { data, error } = await supabase
      .from('users')
      .update({ blocked })
      .eq('id', id);

    if (error) throw error;
    res.json({ success: true, user: data });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, error: err.message });
  }
});

// ================= SERVER START ==================
server.listen(port, () => {
  console.log(`✅ Server running at http://localhost:${port}`);
});
