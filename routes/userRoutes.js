const express = require('express');
const router = express.Router();
const { getProfile, deleteUser, changePassword } = require('../controllers/userController');

router.get('/profile', getProfile);
router.post('/deleteUser', deleteUser);
router.post('/changePassword', changePassword);

module.exports = router;
