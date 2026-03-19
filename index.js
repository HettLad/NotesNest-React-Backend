const express = require('express');
const path = require('path');
const dotenv = require('dotenv');
const cors = require('cors');
const connectDB = require('./config/db');

dotenv.config();
console.log('MONGO_URI from env:', process.env.MONGO_URI);
connectDB();

const app = express();
const PORT = process.env.PORT || 80;

// Request Logger
app.use((req, res, next) => {
  console.log(`${req.method} request to ${req.url}`);
  next();
});

app.use(cors({
  origin: '*', 
  methods: ['GET', 'POST', 'PUT', 'DELETE'],
  allowedHeaders: ['Content-Type', 'Authorization']
}));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));
app.use('/Image', express.static(path.join(__dirname, 'Image')));

// Base route for verification
app.get('/', (req, res) => {
  res.send(`NotesNest Node.js Backend is Running on Port ${PORT}!`);
});

// Routes
app.use('/api/auth', require('./routes/authRoutes'));
app.use('/api/notes', require('./routes/noteRoutes'));
app.use('/api/users', require('./routes/userRoutes'));
app.use('/api/ratings', require('./routes/ratingRoutes'));
app.use('/api/subjects', require('./routes/subjectRoutes'));
app.use('/api/admin', require('./routes/adminRoutes'));

const multer = require('multer');
const upload = multer();

// Clean Node.js Aliases
const { adminLogin } = require('./controllers/adminController');
app.post('/api/admin/login', upload.none(), adminLogin);
app.post('/admin/login', upload.none(), adminLogin);
app.post('/login', upload.none(), adminLogin);

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
}).on('error', (err) => {
  if (err.code === 'EADDRINUSE') {
    console.error(`Error: Port ${PORT} is already in use (possibly by Apache/XAMPP).`);
    console.error('Please STOP Apache in your XAMPP Control Panel and try again.');
  } else if (err.code === 'EACCES') {
    console.error(`Error: Port ${PORT} requires administrator privileges.`);
    console.error('Please run your terminal as Administrator and try again.');
  } else {
    console.error('Server error:', err);
  }
});
