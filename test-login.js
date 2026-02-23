const axios = require('axios');

async function test() {
  try {
    const res = await axios.post('https://api.getmysport.com/api/v1/admin/auth/login', {
      email: 'iteshambre12@gmail.com',
      password: 'Test@123'
    });
    console.log("admin/auth/login Success:", res.data);
  } catch (e) {
    console.log("admin/auth/login Error:", e.response?.status, e.response?.data);
  }

  try {
    const res = await axios.post('https://api.getmysport.com/api/v1/auth/login', {
      email: 'iteshambre12@gmail.com',
      password: 'Test@123'
    });
    console.log("auth/login Success:", res.data);
  } catch (e) {
    console.log("auth/login Error:", e.response?.status, e.response?.data);
  }
}
test();
