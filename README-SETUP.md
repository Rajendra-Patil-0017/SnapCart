# E-commerce Application Setup Guide

## Errors Fixed in This Project

This guide will help you resolve the following errors that were reported in the application:

1. **Supabase Error: Could not find the table 'public.products'**
2. **404 Failed to load resource (missing images)**
3. **401 Unauthorized (login issues)**

## Prerequisites

- Node.js installed
- Supabase account and project
- Your Supabase URL and anonymous key (found in project settings/API)

## Step 1: Database Setup

### Create Tables in Supabase

1. Go to your Supabase Dashboard
2. Navigate to the SQL Editor
3. Copy and run the entire content from `database-setup.sql` in this directory

This will create all necessary tables:
- `users` - User authentication
- `products` - Product catalog
- `cart_items` - Shopping cart
- `orders` - Order management
- `order_items` - Order details

And insert sample data including:
- 6 sample products
- Admin user: `admin@example.com` / `admin123`
- Regular user: `user@example.com` / `user123`

## Step 2: Environment Variables

Verify your `.env` files are properly configured:

### Backend (.env)
```
SUPABASE_URL="https://[your-project].supabase.co"
SUPABASE_KEY="[your-anon-key]"
PORT=5001
```

### Frontend (.env)
```
REACT_APP_SUPABASE_URL="https://[your-project].supabase.co"
REACT_APP_SUPABASE_KEY="[your-anon-key]"
```

## Step 3: Install Dependencies

```bash
# Install all dependencies
npm install

# Install backend dependencies
cd backend && npm install

# Install frontend dependencies
cd frontend && npm install

# Install admin dependencies
cd admin/admin-panel && npm install
```

## Step 4: Start the Application

```bash
# Start all services (backend, frontend, admin)
npm start
```

Or start individually:

```bash
# Backend (port 5001)
cd backend && npm run dev

# Frontend (port 3000)
cd frontend && npm start

# Admin Panel (port 3001)
cd admin/admin-panel && npm start
```

## Step 5: Test the Application

### Login Credentials

**Admin Access:**
- Email: `devil01101010@gmail.com`
- Password: `devil123`
- Access: http://localhost:3001

**User Access:**
- Email: `user@example.com`
- Password: `user123`
- Access: http://localhost:3000

### Testing Steps

1. **Login**: Use the credentials above
2. **View Products**: Products should load without errors
3. **Add to Cart**: Try adding products to cart
4. **Checkout**: Test the checkout process

## Troubleshooting

### Still getting 404 for images?

The application serves product images from `http://localhost:5001/images/`. Make sure:

1. Backend is running on port 5001
2. Images were copied to `backend/upload/images/`
3. Product URLs in database match available filenames

### 401 Unauthorized on login?

1. Check that `backend` is running
2. Verify Supabase credentials
3. Ensure `users` table was created with sample data

### Supabase connection issues?

1. Ensure your Supabase project is active
2. Check URL and key in `.env` files
3. Verify database tables were created successfully

### Port conflicts?

If port 3000 is busy, the frontend might fail to start. Close other Node.js processes or use `npm start` from root which starts services on different ports.

## Project Structure

```
├── backend/           # Express.js API server
├── frontend/          # React e-commerce client
├── admin/             # Admin management panel
├── database-setup.sql # Database schema and sample data
└── README-SETUP.md    # This setup guide
```

## Additional Notes

- Sample images have been copied to `backend/upload/images/` for testing
- Admin panel provides additional management features
- All authentication is token-based
- Cart and orders require user authentication
