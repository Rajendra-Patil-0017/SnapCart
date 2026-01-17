const { createClient } = require('@supabase/supabase-js');
const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '.env') });

const supabaseUrl = process.env.SUPABASE_URL;
const supabaseKey = process.env.SUPABASE_KEY;

if (!supabaseUrl || !supabaseKey) {
  console.error('SUPABASE_URL and SUPABASE_KEY must be set in .env');
  process.exit(1);
}

const supabase = createClient(supabaseUrl, supabaseKey);

// Full list of products based on frontend defaultProducts
const fullProducts = [
  {
    id: 1,
    name: 'Leather Shoes',
    category: 'footwear',
    image: 'http://localhost:5001/images/shoes.png',
    new_price: 2000,
    old_price: 3500,
    available: true,
  },
  {
    id: 2,
    name: 'Leather Shoes',
    category: 'footwear',
    image: 'http://localhost:5001/images/shoes.png',
    new_price: 2500,
    old_price: 4500,
    available: true,
  },
  {
    id: 3,
    name: 'Women Slipper',
    category: 'footwear',
    image: 'http://localhost:5001/images/shoes.png',
    new_price: 1000,
    old_price: 1500,
    available: true,
  },
  {
    id: 4,
    name: 'Women Slipper',
    category: 'footwear',
    image: 'http://localhost:5001/images/shoes.png',
    new_price: 2000,
    old_price: 3500,
    available: true,
  },
  {
    id: 5,
    name: 'Women Suit',
    category: 'womens',
    image: 'http://localhost:5001/images/t-shirt.png', // default
    new_price: 1000,
    old_price: 2000,
    available: true,
  },
  {
    id: 6,
    name: 'Women Suit',
    category: 'womens',
    image: 'http://localhost:5001/images/t-shirt.png',
    new_price: 1500,
    old_price: 2500,
    available: true,
  },
  {
    id: 7,
    name: 'Women Suit',
    category: 'womens',
    image: 'http://localhost:5001/images/t-shirt.png',
    new_price: 1500,
    old_price: 2500,
    available: true,
  },
  {
    id: 8,
    name: 'Women Suit',
    category: 'womens',
    image: 'http://localhost:5001/images/t-shirt.png',
    new_price: 2500,
    old_price: 3000,
    available: true,
  },
  {
    id: 9,
    name: 'Sony Headphone',
    category: 'headphone',
    image: 'http://localhost:5001/images/headphone.png',
    new_price: 2700,
    old_price: 4900,
    available: true,
  },
  {
    id: 10,
    name: 'Boat Headphone',
    category: 'headphone',
    image: 'http://localhost:5001/images/headphone.png',
    new_price: 1100,
    old_price: 2500,
    available: true,
  },
  {
    id: 11,
    name: 'Zebronics Headphone',
    category: 'headphone',
    image: 'http://localhost:5001/images/headphone.png',
    new_price: 800,
    old_price: 1200,
    available: true,
  },
  {
    id: 12,
    name: 'Boat Gaming Headphone',
    category: 'headphone',
    image: 'http://localhost:5001/images/headphone.png',
    new_price: 1900,
    old_price: 4900,
    available: true,
  },
  {
    id: 13,
    name: 'iqoo Z7 5G Mobile',
    category: 'mobile',
    image: 'http://localhost:5001/images/mobile.png',
    new_price: 21999,
    old_price: 24999,
    available: true,
  },
  {
    id: 14,
    name: 'Samsung Galaxy A23 5G Mobile',
    category: 'mobile',
    image: 'http://localhost:5001/images/mobile.png',
    new_price: 19000,
    old_price: 28890,
    available: true,
  },
  {
    id: 15,
    name: 'Samsung Galaxy M33 5G Mobile',
    category: 'mobile',
    image: 'http://localhost:5001/images/mobile.png',
    new_price: 19790,
    old_price: 24999,
    available: true,
  },
  {
    id: 16,
    name: 'One plue 10R 5G Mobile',
    category: 'mobile',
    image: 'http://localhost:5001/images/mobile.png',
    new_price: 29999,
    old_price: 38999,
    available: true,
  },
  {
    id: 17,
    name: 'Demin Pant',
    category: 'pant',
    image: 'http://localhost:5001/images/pants.png',
    new_price: 750,
    old_price: 1500,
    available: true,
  },
  {
    id: 18,
    name: 'White Pant',
    category: 'pant',
    image: 'http://localhost:5001/images/pants.png',
    new_price: 850,
    old_price: 1400,
    available: true,
  },
  {
    id: 19,
    name: 'Cotton Jean Pant',
    category: 'pant',
    image: 'http://localhost:5001/images/pants.png',
    new_price: 1250,
    old_price: 2500,
    available: true,
  },
  {
    id: 20,
    name: 'silk Shirt',
    category: 'mens',
    image: 'http://localhost:5001/images/t-shirt.png',
    new_price: 900,
    old_price: 1600,
    available: true,
  },
  {
    id: 21,
    name: 'Cotton Shirt',
    category: 'mens',
    image: 'http://localhost:5001/images/t-shirt.png',
    new_price: 650,
    old_price: 1000,
    available: true,
  },
  {
    id: 22,
    name: 'Styles Shirt',
    category: 'mens',
    image: 'http://localhost:5001/images/t-shirt.png',
    new_price: 1050,
    old_price: 1500,
    available: true,
  },
  {
    id: 23,
    name: 'Cotton T-Shirt',
    category: 't-shirt',
    image: 'http://localhost:5001/images/t-shirt.png',
    new_price: 650,
    old_price: 900,
    available: true,
  },
  {
    id: 24,
    name: 'Black Cotton T-Shirt',
    category: 't-shirt',
    image: 'http://localhost:5001/images/t-shirt.png',
    new_price: 750,
    old_price: 1000,
    available: true,
  },
  {
    id: 25,
    name: 'White Cotton T-Shirt',
    category: 't-shirt',
    image: 'http://localhost:5001/images/t-shirt.png',
    new_price: 850,
    old_price: 1250,
    available: true,
  },
  {
    id: 26,
    name: 'Forsinnig Leather Watch',
    category: 'watch',
    image: 'http://localhost:5001/images/watch.png',
    new_price: 6249,
    old_price: 14629,
    available: true,
  },
  {
    id: 27,
    name: 'Hyperchrome Watch',
    category: 'watch',
    image: 'http://localhost:5001/images/watch.png',
    new_price: 2600,
    old_price: 4999,
    available: true,
  },
  {
    id: 28,
    name: 'Vintage Helvetia Swiss Watch',
    category: 'watch',
    image: 'http://localhost:5001/images/watch.png',
    new_price: 13590,
    old_price: 25999,
    available: true,
  },
  {
    id: 29,
    name: 'Omega Geneve Watch',
    category: 'watch',
    image: 'http://localhost:5001/images/watch.png',
    new_price: 13453,
    old_price: 25999,
    available: true,
  },
];

async function setupDatabase() {
  try {
    // Authenticate as admin to bypass RLS
    const { data: authData, error: authError } = await supabase.auth.signInWithPassword({
      email: 'devil01101010@gmail.com',
      password: 'devil123',
    });

    if (authError) {
      console.error('Error authenticating as admin:', authError);
      return;
    } else {
      console.log('Authenticated as admin');
    }

    // Insert admin user (ignore if exists)
    const { data: adminData, error: adminError } = await supabase.from('users').upsert([
      {
        email: 'devil01101010@gmail.com',
        password: 'devil123',
        role: 'admin',
      }
    ], { onConflict: 'email' });

    if (adminError) {
      console.error('Error inserting admin user:', adminError);
    } else {
      console.log('Admin user inserted or already exists');
    }

    // Insert regular user (ignore if exists)
    const { data: userData, error: userError } = await supabase.from('users').upsert([
      {
        email: 'user@example.com',
        password: 'user123',
        role: 'user',
      }
    ], { onConflict: 'email' });

    if (userError) {
      console.error('Error inserting regular user:', userError);
    } else {
      console.log('Regular user inserted or already exists');
    }

    // Insert all products (upsert to handle duplicates)
    const { data, error } = await supabase.from('products').upsert(fullProducts, { onConflict: 'id' });

    if (error) {
      console.error('Error inserting products:', error);
    } else {
      console.log('All products inserted or updated');
    }

    // Sign out
    await supabase.auth.signOut();

    console.log('Database setup completed');
  } catch (error) {
    console.error('Error setting up database:', error);
  }
}

setupDatabase();
