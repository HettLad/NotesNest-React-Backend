const User = require('../models/User');
const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');
const nodemailer = require('nodemailer');
const crypto = require('crypto');

const generateToken = (id) => {
  return jwt.sign({ id }, process.env.JWT_SECRET, { expiresIn: '30d' });
};

// --- Email Transporter Setup ---
// In production, you'd use a real SMTP service (Gmail, SendGrid, etc.)
const transporter = nodemailer.createTransport({
  service: 'gmail', // or use host/port for other services
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS
  }
});

const registerUser = async (req, res) => {
  const { name, username, phone, email, password } = req.body;
  try {
    // Password Validation
    const minLength = 8;
    const hasUpperCase = /[A-Z]/.test(password);
    const hasLowerCase = /[a-z]/.test(password);
    const hasNumber = /[0-9]/.test(password);
    const hasSpecialChar = /[!@#$%^&*(),.?":{}|<>]/.test(password);

    if (password.length < minLength || !hasUpperCase || !hasLowerCase || !hasNumber || !hasSpecialChar) {
      return res.status(400).json({ 
        status: 'error', 
        message: 'Password must be at least 8 characters long and contain at least one uppercase, one lowercase, one number, and one special character.' 
      });
    }

    const userExists = await User.findOne({ email });
    if (userExists) {
      return res.status(400).json({ status: 'error', message: 'User already exists' });
    }

    const user = await User.create({
      name,
      user_name: username,
      phone_no: phone,
      email,
      password
    });

    if (user) {
      res.status(201).json({ status: 'success', message: 'Registered' });
    } else {
      res.status(400).json({ status: 'error', message: 'Invalid user data' });
    }
  } catch (error) {
    if (error.code === 11000) {
      const field = Object.keys(error.keyPattern)[0];
      return res.status(400).json({ status: 'error', message: `That ${field} is already taken.` });
    }
    res.status(500).json({ status: 'error', message: error.message });
  }
};

const loginUser = async (req, res) => {
  const { email, password } = req.body;
  try {
    const user = await User.findOne({ email });
    if (user && (await user.matchPassword(password))) {
      res.json({
        status: 'success',
        user: {
          user_id: user._id,
          name: user.name,
          user_name: user.user_name,
          email: user.email,
          role_id: user.role_id,
          isBlocked: user.isBlocked
        },
        token: generateToken(user._id)
      });
    } else {
      res.status(401).json({ status: 'error', message: 'Invalid email or password' });
    }
  } catch (error) {
    res.status(500).json({ status: 'error', message: error.message });
  }
};

const sendOTP = async (req, res) => {
  const { email } = req.body;
  try {
    const user = await User.findOne({ email });
    if (!user) {
      return res.status(404).json({ status: 'error', message: 'User not found' });
    }

    // Generate 6-digit OTP
    const otp = Math.floor(100000 + Math.random() * 900000).toString();
    user.otp = otp;
    user.otpExpires = Date.now() + 10 * 60 * 1000; // 10 minutes expiry
    await user.save();

    // Send email
    const mailOptions = {
      from: process.env.EMAIL_USER,
      to: email,
      subject: 'NotesNest - Password Reset OTP',
      text: `Your OTP for password reset is: ${otp}. It will expire in 10 minutes.`
    };

    await transporter.sendMail(mailOptions);
    res.json({ status: 'success', message: 'OTP sent to your email' });
  } catch (error) {
    console.error('Send OTP Error:', error);
    res.status(500).json({ status: 'error', message: 'Failed to send OTP. Ensure EMAIL_USER and EMAIL_PASS are set in .env' });
  }
};

const sendRegistrationOTP = async (req, res) => {
  const { email, username } = req.body;
  try {
    // Check if user already exists
    const userExists = await User.findOne({ $or: [{ email }, { user_name: username }] });
    if (userExists) {
      return res.status(400).json({ status: 'error', message: 'Email or Username already exists' });
    }

    // Generate 6-digit OTP
    const otp = Math.floor(100000 + Math.random() * 900000).toString();
    
    // We don't have a user record yet, so we can't save it to the user.
    // However, we need to verify it later.
    // For now, let's just send it. The client will send it back during final registration.
    // A better way would be a temporary storage, but for simplicity in this prototype:
    
    const mailOptions = {
      from: process.env.EMAIL_USER,
      to: email,
      subject: 'NotesNest - Registration OTP',
      text: `Your OTP for registration is: ${otp}.`
    };

    await transporter.sendMail(mailOptions);
    res.json({ status: 'success', message: 'OTP sent to your email', otp: otp }); // In real app, DON'T send otp back to client
  } catch (error) {
    console.error('Send Registration OTP Error:', error);
    res.status(500).json({ status: 'error', message: 'Failed to send OTP.' });
  }
};

const verifyOTP = async (req, res) => {
  const { email, otp } = req.body;
  try {
    const user = await User.findOne({ 
      email, 
      otp, 
      otpExpires: { $gt: Date.now() } 
    });

    if (!user) {
      return res.status(400).json({ status: 'error', message: 'Invalid or expired OTP' });
    }

    res.json({ status: 'success', message: 'OTP verified' });
  } catch (error) {
    res.status(500).json({ status: 'error', message: error.message });
  }
};

const resetPassword = async (req, res) => {
  const { email, otp, new_password } = req.body;
  try {
    // Password Validation
    const password = new_password;
    const minLength = 8;
    const hasUpperCase = /[A-Z]/.test(password);
    const hasLowerCase = /[a-z]/.test(password);
    const hasNumber = /[0-9]/.test(password);
    const hasSpecialChar = /[!@#$%^&*(),.?":{}|<>]/.test(password);

    if (password.length < minLength || !hasUpperCase || !hasLowerCase || !hasNumber || !hasSpecialChar) {
      return res.status(400).json({ 
        status: 'error', 
        message: 'Password must be at least 8 characters long and contain at least one uppercase, one lowercase, one number, and one special character.' 
      });
    }

    const user = await User.findOne({ 
      email, 
      otp, 
      otpExpires: { $gt: Date.now() } 
    });

    if (!user) {
      return res.status(400).json({ status: 'error', message: 'Invalid or expired OTP' });
    }

    user.password = new_password;
    user.otp = undefined; // Clear OTP
    user.otpExpires = undefined;
    await user.save();

    res.json({ status: 'success', message: 'Password updated successfully' });
  } catch (error) {
    res.status(500).json({ status: 'error', message: error.message });
  }
};

module.exports = { registerUser, loginUser, sendOTP, verifyOTP, resetPassword, sendRegistrationOTP };
