const axios = require('axios');

async function testAdminLogin() {
  try {
    console.log('Testing admin login...');
    const response = await axios.post('http://localhost:5001/admin/login', {
      email: 'devil01101010@gmail.com',
      password: 'devil123'
    });
    console.log('Admin login successful:', response.data);
  } catch (error) {
    console.error('Admin login failed:', error.response?.data || error.message);
    console.error('Status code:', error.response?.status);
  }
}

testAdminLogin();
