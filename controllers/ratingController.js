const Rating = require('../models/Rating');

const addRating = async (req, res) => {
  const { user_id, note_id, rating } = req.body;
  try {
    // Check if already rated
    let existingRating = await Rating.findOne({ user_id, note_id });
    if (existingRating) {
      existingRating.rating = rating;
      await existingRating.save();
    } else {
      await Rating.create({ user_id, note_id, rating });
    }
    res.json({ status: 'success', message: 'Rating added' });
  } catch (error) {
    res.status(500).json({ status: 'error', message: error.message });
  }
};

const getRatings = async (req, res) => {
  const { note_id } = req.query;
  try {
    const ratings = await Rating.find({ note_id });
    const count = ratings.length;
    const avg = count > 0 ? ratings.reduce((acc, curr) => acc + curr.rating, 0) / count : 0;
    res.json({ status: 'success', avg, count });
  } catch (error) {
    res.status(500).json({ status: 'error', message: error.message });
  }
};

module.exports = { addRating, getRatings };
