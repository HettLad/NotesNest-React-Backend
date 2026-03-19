const express = require('express');
const router = express.Router();
const { addRating, getRatings } = require('../controllers/ratingController');

router.post('/addRating', addRating);
router.get('/getRatings', getRatings);

module.exports = router;
