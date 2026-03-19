const mongoose = require('mongoose');
const dotenv = require('dotenv');
const User = require('./models/User');
const bcrypt = require('bcryptjs');

dotenv.config();

const testLogin = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    const email = 'admin@gmail.com';
    const password = 'password123';
    
    const user = await User.findOne({ email });
    if (!user) {
      console.log('User not found');
      process.exit();
    }
    
    console.log('User found:', user.email);
    console.log('Hashed password in DB:', user.password);
    
    const isMatch = await user.matchPassword(password);
    console.log('Password match result:', isMatch);
    
    // Test manual compare
    const manualMatch = await bcrypt.compare(password, user.password);
    console.log('Manual bcrypt match result:', manualMatch);

    process.exit();
  } catch (err) {
    console.error(err);
    process.exit(1);
  }
};

testLogin();
