const fetch = require('node-fetch');

const API_BASE = 'http://localhost:5001';

const products = [
    {
        name: 'Leather Shoes',
        category: 'footwear',
        image: 'http://localhost:5001/images/shoes.png',
        new_price: 2000,
        old_price: 3500,
    },
    {
        name: 'Leather Shoes',
        category: 'footwear',
        image: 'http://localhost:5001/images/shoes.png',
        new_price: 2500,
        old_price: 4500,
    },
    {
        name: 'Women Slipper',
        category: 'footwear',
        image: 'http://localhost:5001/images/shoes.png',
        new_price: 1000,
        old_price: 1500,
    },
    {
        name: 'Women Slipper',
        category: 'footwear',
        image: 'http://localhost:5001/images/shoes.png',
        new_price: 2000,
        old_price: 3500,
    },

    {
        name: 'Sony Headphone',
        category: 'headphone',
        image: 'http://localhost:5001/images/headphone.png',
        new_price: 2700,
        old_price: 4900,
    },
    {
        name: 'Boat Headphone',
        category: 'headphone',
        image: 'http://localhost:5001/images/headphone.png',
        new_price: 1100,
        old_price: 2500,
    },
    {
        name: 'Zebronics Headphone',
        category: 'headphone',
        image: 'http://localhost:5001/images/headphone.png',
        new_price: 800,
        old_price: 1200,
    },
    {
        name: 'Boat Gaming Headphone',
        category: 'headphone',
        image: 'http://localhost:5001/images/headphone.png',
        new_price: 1900,
        old_price: 4900,
    },

    {
        name: 'Demin Pant',
        category: 'pant',
        image: 'http://localhost:5001/images/pants.png',
        new_price: 750,
        old_price: 1500,
    },
    {
        name: 'White Pant',
        category: 'pant',
        image: 'http://localhost:5001/images/pants.png',
        new_price: 850,
        old_price: 1400,
    },
    {
        name: 'Cotton Jean Pant',
        category: 'pant',
        image: 'http://localhost:5001/images/pants.png',
        new_price: 1250,
        old_price: 2500,
    },

];

async function insertProducts() {
  try {
    // Register admin if not exists
    console.log('Registering admin...');
    const registerResponse = await fetch(`${API_BASE}/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        email: 'devil01101010@gmail.com',
        password: 'devil123',
        role: 'admin'
      })
    });
    const registerData = await registerResponse.json();
    console.log('Register response:', registerData);

    // Login as admin
    console.log('Logging in as admin...');
    const loginResponse = await fetch(`${API_BASE}/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        email: 'devil01101010@gmail.com',
        password: 'devil123'
      })
    });
    const loginData = await loginResponse.json();
    console.log('Login response:', loginData);

    if (!loginData.success || !loginData.token) {
      throw new Error('Failed to login as admin');
    }

    const token = loginData.token;

    // Insert each product
    for (const product of products) {
      console.log('Inserting product:', product.name);
      const insertResponse = await fetch(`${API_BASE}/addproduct`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(product)
      });
      const insertData = await insertResponse.json();
      console.log('Insert response:', insertData);

      if (!insertData.success) {
        console.error('Failed to insert product:', product.name);
      }
    }

    console.log('All products inserted');
  } catch (error) {
    console.error('Error:', error.message);
  }
}

insertProducts();
