const fetch = require('node-fetch');
const fs = require('fs');
const path = require('path');

const API_BASE = 'http://localhost:5001';

const all_product = [
    {
        name:"Leather Shoes",
        category:"footwear",
        image:"http://localhost:5001/images/footwear1.png",
        new_price:2000,
        old_price:3500,
    },
    {
        name:"Women Slipper",
        category:"footwear",
        image:"http://localhost:5001/images/footwear3.png",
        new_price:1000,
        old_price:1500,
    },
    {
        name:"Women Suit",
        category:"womens",
        image:"http://localhost:5001/images/full-dress1.png",
        new_price:1000,
        old_price:2000,
    },
    {
        name:"Sony Headphone",
        category:"headphone",
        image:"http://localhost:5001/images/headphone1.png",
        new_price:2700,
        old_price:4900,
    },
    {
        name:"Boat Headphone",
        category:"headphone",
        image:"http://localhost:5001/images/headphone2.png",
        new_price:1100,
        old_price:2500,
    },
    {
        name:"Zebronics Headphone",
        category:"headphone",
        image:"http://localhost:5001/images/headphone3.png",
        new_price:800,
        old_price:1200,
    },
    {
        name:"Boat Gaming Headphone",
        category:"headphone",
        image:"http://localhost:5001/images/headphone4.png",
        new_price:1900,
        old_price:4900,
    },
    {
        name:"iqoo Z7 5G Mobile",
        category:"mobile",
        image:"http://localhost:5001/images/mobile1.png",
        new_price:21999,
        old_price:24999,
    },
    {
        name:"Samsung Galaxy A23 5G Mobile",
        category:"mobile",
        image:"http://localhost:5001/images/mobile2.png",
        new_price:19000,
        old_price:28890,
    },
    {
        name:"Samsung Galaxy M33 5G Mobile",
        category:"mobile",
        image:"http://localhost:5001/images/mobile3.png",
        new_price:19790,
        old_price:24999,
    },
    {
        name:"One plue 10R 5G Mobile",
        category:"mobile",
        image:"http://localhost:5001/images/mobile4.png",
        new_price:29999,
        old_price:38999,
    },
    {
        name:"Demin Pant",
        category:"pant",
        image:"http://localhost:5001/images/Pant1.png",
        new_price:750,
        old_price:1500,
    },
    {
        name:"White Pant",
        category:"pant",
        image:"http://localhost:5001/images/pant2.png",
        new_price:850,
        old_price:1400,
    },
    {
        name:"Cotton Jean Pant",
        category:"pant",
        image:"http://localhost:5001/images/pant3.png",
        new_price:1250,
        old_price:2500,
    },
    {
        name:"silk Shirt",
        category:"mens",
        image:"http://localhost:5001/images/Shrit1.png",
        new_price:900,
        old_price:1600,
    },
    {
        name:"Cotton Shirt",
        category:"mens",
        image:"http://localhost:5001/images/Shrit2.png",
        new_price:650,
        old_price:1000,
    },
    {
        name:"Styles Shirt",
        category:"mens",
        image:"http://localhost:5001/images/Shrit3.png",
        new_price:1050,
        old_price:1500,
    },
    {
        name:"Cotton T-Shirt",
        category:"t-shirt",
        image:"http://localhost:5001/images/T-shirt1.png",
        new_price:650,
        old_price:900,
    },
    {
        name:"Black Cotton T-Shirt",
        category:"t-shirt",
        image:"http://localhost:5001/images/T-shirt2.jpg",
        new_price:750,
        old_price:1000,
    },
    {
        name:"White Cotton T-Shirt",
        category:"t-shirt",
        image:"http://localhost:5001/images/T-shirt3.jpg",
        new_price:850,
        old_price:1250,
    },
    {
        name:"Forsinnig Leather Watch",
        category:"watch",
        image:"http://localhost:5001/images/Watch1.png",
        new_price:6249,
        old_price:14629,
    },
    {
        name:"Hyperchrome Watch",
        category:"watch",
        image:"http://localhost:5001/images/watch2.png",
        new_price:2600,
        old_price:4999,
    },
    {
        name:"Vintage Helvetia Swiss Watch",
        category:"watch",
        image:"http://localhost:5001/images/watch3.png",
        new_price:13590,
        old_price:25999,
    },
    {
        name:"Omega Geneve Watch",
        category:"watch",
        image:"http://localhost:5001/images/Watch4.png",
        new_price:13453,
        old_price:25999,
    },
    // Additional from data.js not in all_product
    {
        name:"Earbud",
        category:"headphone",
        image:"http://localhost:5001/images/Earbud.png",
        new_price:1449,
        old_price:2999,
    },
    {
        name:"Shoes",
        category:"footwear",
        image:"http://localhost:5001/images/shoes.png",
        new_price:3999,
        old_price:6999,
    },
    {
        name:"Pants",
        category:"pant",
        image:"http://localhost:5001/images/pants.png",
        new_price:999,
        old_price:1200,
    },
    {
        name:"Golden watch",
        category:"watch",
        image:"http://localhost:5001/images/golden watch.png",
        new_price:15999,
        old_price:25000,
    },
    {
        name:"T-Shirt 5",
        category:"t-shirt",
        image:"http://localhost:5001/images/t-shrits.png",
        new_price:1999,
        old_price:2800,
    },
    {
        name:"Woman purple sweater skirt",
        category:"womens",
        image:"http://localhost:5001/images/woman purple sweater skirt.png",
        new_price:1499,
        old_price:2500,
    },
    {
        name:"Shirt 3",
        category:"mens",
        image:"http://localhost:5001/images/Shirt.png",
        new_price:1299,
        old_price:2299,
    },
];

async function insertAllProducts() {
  try {
    console.log('Starting product upload...');
    console.log('Total products to insert:', all_product.length);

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
    let inserted = 0;
    for (let i = 0; i < all_product.length; i++) {
      const product = all_product[i];
      console.log(`Inserting product ${i + 1}/${all_product.length}: ${product.name}`);
      const insertResponse = await fetch(`${API_BASE}/addproduct`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(product)
      });
      const insertData = await insertResponse.json();

      if (insertData.success) {
        inserted++;
        console.log(`✓ Inserted: ${product.name}`);
      } else {
        console.log(`✗ Failed to insert: ${product.name}`, insertData.error);
      }
    }

    console.log(`Total products processed: ${all_product.length}, inserted: ${inserted}`);
  } catch (error) {
    console.error('Error:', error.message);
  }
}

insertAllProducts();
