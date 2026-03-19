const express = require('express');
const router = express.Router();
const multer = require('multer');
const path = require('path');
const { getNotes, getNote, uploadNote, deleteNote } = require('../controllers/noteController');

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, path.join(__dirname, '../../Uploads/'));
  },
  filename: (req, file, cb) => {
    cb(null, Date.now() + path.extname(file.originalname));
  }
});
const upload = multer({ storage });

router.get('/getNotes', getNotes);
router.get('/getNote', getNote);
router.post('/upload', upload.single('file'), uploadNote);
router.post('/deleteNote', deleteNote);

module.exports = router;
