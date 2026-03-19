const express = require('express');
const router = express.Router();
const { 
  registerUser, 
  loginUser, 
  sendOTP, 
  verifyOTP, 
  resetPassword, 
  sendRegistrationOTP 
} = require('../controllers/authController');

router.post('/register', registerUser);
router.post('/login', loginUser);
router.post('/send_otp', sendOTP);
router.post('/verify_otp', verifyOTP);
router.post('/reset_password', resetPassword);
router.post('/send_registration_otp', sendRegistrationOTP);

module.exports = router;
