-- Create tables for e-commerce application

-- Users table
CREATE TABLE IF NOT EXISTS users (
  id SERIAL PRIMARY KEY,
  email VARCHAR(255) UNIQUE NOT NULL,
  password VARCHAR(255) NOT NULL,
  role VARCHAR(50) DEFAULT 'user',
  blocked BOOLEAN DEFAULT false,
  created_at TIMESTAMP DEFAULT NOW()
);

-- Products table
CREATE TABLE IF NOT EXISTS products (
  id SERIAL PRIMARY KEY,
  name VARCHAR(255) NOT NULL,
  image TEXT,
  category VARCHAR(100),
  new_price DECIMAL(10,2) NOT NULL,
  old_price DECIMAL(10,2),
  date TIMESTAMP DEFAULT NOW(),
  available BOOLEAN DEFAULT true
);

-- Cart items table
CREATE TABLE IF NOT EXISTS cart_items (
  id SERIAL PRIMARY KEY,
  user_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
  product_id INTEGER REFERENCES products(id) ON DELETE CASCADE,
  quantity INTEGER NOT NULL DEFAULT 1,
  size VARCHAR(50),
  created_at TIMESTAMP DEFAULT NOW(),
  UNIQUE(user_id, product_id, size)
);

-- Orders table
CREATE TABLE IF NOT EXISTS orders (
  id SERIAL PRIMARY KEY,
  user_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
  total_amount DECIMAL(10,2) NOT NULL,
  status VARCHAR(50) DEFAULT 'pending',
  address JSONB,
  created_at TIMESTAMP DEFAULT NOW()
);

-- Order items table
CREATE TABLE IF NOT EXISTS order_items (
  id SERIAL PRIMARY KEY,
  order_id INTEGER REFERENCES orders(id) ON DELETE CASCADE,
  product_id INTEGER REFERENCES products(id) ON DELETE CASCADE,
  quantity INTEGER NOT NULL,
  size VARCHAR(50),
  price DECIMAL(10,2) NOT NULL
);

-- Insert sample data
-- All products data (upsert to avoid duplicates)
INSERT INTO products (id, name, image, category, new_price, old_price, available) VALUES
(1, 'Leather Shoes', 'http://localhost:5001/images/shoes.png', 'footwear', 2000, 3500, true),
(2, 'Leather Shoes', 'http://localhost:5001/images/shoes.png', 'footwear', 2500, 4500, true),
(3, 'Women Slipper', 'http://localhost:5001/images/shoes.png', 'footwear', 1000, 1500, true),
(4, 'Women Slipper', 'http://localhost:5001/images/shoes.png', 'footwear', 2000, 3500, true),
(5, 'Sony Headphone', 'http://localhost:5001/images/headphone.png', 'headphone', 2700, 4900, true),
(6, 'Boat Headphone', 'http://localhost:5001/images/headphone.png', 'headphone', 1100, 2500, true),
(7, 'Zebronics Headphone', 'http://localhost:5001/images/headphone.png', 'headphone', 800, 1200, true),
(8, 'Boat Gaming Headphone', 'http://localhost:5001/images/headphone.png', 'headphone', 1900, 4900, true),
(9, 'Demin Pant', 'http://localhost:5001/images/pants.png', 'pant', 750, 1500, true),
(10, 'White Pant', 'http://localhost:5001/images/pants.png', 'pant', 850, 1400, true),
(11, 'Cotton Jean Pant', 'http://localhost:5001/images/pants.png', 'pant', 1250, 2500, true)
ON CONFLICT (id) DO NOTHING;

-- Sample admin user (password: devil123)
INSERT INTO users (email, password, role) VALUES
('devil01101010@gmail.com', 'devil123', 'admin')
ON CONFLICT (email) DO NOTHING;

-- Sample regular user (password: user123)
INSERT INTO users (email, password, role) VALUES
('user@example.com', 'user123', 'user')
ON CONFLICT (email) DO NOTHING;

-- Add blocked column to users table if it doesn't exist
ALTER TABLE users ADD COLUMN IF NOT EXISTS blocked BOOLEAN DEFAULT false;

-- Disable Row Level Security since we handle auth in the backend
ALTER TABLE users DISABLE ROW LEVEL SECURITY;
ALTER TABLE products DISABLE ROW LEVEL SECURITY;
ALTER TABLE cart_items DISABLE ROW LEVEL SECURITY;
ALTER TABLE orders DISABLE ROW LEVEL SECURITY;
ALTER TABLE order_items DISABLE ROW LEVEL SECURITY;
