const mongoose = require('mongoose');
const dotenv = require('dotenv');
const User = require('./models/User');

dotenv.config();

const testRegister = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    const email = 'testuser' + Date.now() + '@gmail.com';
    const userData = {
      name: 'Test User',
      user_name: 'testuser' + Date.now(),
      phone_no: '1234567890',
      email: email,
      password: 'password123'
    };
    
    const user = await User.create(userData);
    console.log('User created successfully:', user.email);
    
    // Check if it's really there
    const found = await User.findOne({ email });
    console.log('User found in DB:', found ? 'Yes' : 'No');

    process.exit();
  } catch (err) {
    console.error('Registration failed:', err.message);
    process.exit(1);
  }
};

testRegister();
