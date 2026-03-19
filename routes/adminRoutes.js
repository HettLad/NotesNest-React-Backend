const express = require('express');
const router = express.Router();
const multer = require('multer');
const path = require('path');
const {
  adminLogin,
  getDashboardData,
  getUserManagement,
  updateUserStatus,
  getContentManagement,
  approveNote,
  deleteNoteAdmin,
  addSubject,
  updateSubject,
  deleteSubject
} = require('../controllers/adminController');

// Multer storage for subjects
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, path.join(__dirname, '../Image/img/'));
  },
  filename: (req, file, cb) => {
    cb(null, file.originalname);
  }
});
const upload = multer({ storage });

router.post('/login', adminLogin);
router.post('/adminLogin', adminLogin);
router.get('/dashboard', getDashboardData);
router.get('/userManagement', getUserManagement);
router.get('/updateUserStatus', updateUserStatus);
router.get('/contentManagement', getContentManagement);
router.get('/approveNote', approveNote);
router.get('/deleteNote', deleteNoteAdmin);
router.get('/deleteSubject', deleteSubject);
router.post('/addSubject', upload.single('img'), addSubject);
router.post('/updateSubject', upload.single('img'), updateSubject);

module.exports = router;
