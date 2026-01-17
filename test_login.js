// Quick test script for login
const axios = require('axios');

async function registerAdmin() {
  try {
    const response = await axios.post('http://localhost:5001/register', {
      email: 'devil01101010@gmail.com',
      password: 'devil123',
      role: 'admin'
    });
    console.log('Admin registered:', response.data);
  } catch (error) {
    console.log('Admin register failed (may already exist):', error.response?.data || error.message);
  }
}

async function testLogin() {
  try {
    const response = await axios.post('http://localhost:5001/login', {
      email: 'devil01101010@gmail.com',
      password: 'devil123'
    });
    console.log('Admin login successful:', response.data);
  } catch (error) {
    console.error('Admin login failed:', error.response?.data || error.message);
  }
}

async function checkUsers() {
  try {
    // Try to get a token first with user@example.com
    const loginResponse = await axios.post('http://localhost:5001/login', {
      email: 'user@example.com',
      password: 'user123'
    });

    if (loginResponse.data.success) {
      const token = loginResponse.data.token;
      const usersResponse = await axios.get('http://localhost:5001/allproducts', {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      console.log('Got response for allproducts, so token works');
    }
  } catch (error) {
    console.error('User login failed:', error.response?.data || error.message);
  }
}

registerAdmin();
testLogin();
checkUsers();
