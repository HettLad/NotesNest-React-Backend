const mongoose = require('mongoose');
const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '.env') });
const Rating = require('./models/Rating');
const Note = require('./models/Note');

const check = async () => {
  try {
    const mongoUri = process.env.MONGO_URI;
    if (!mongoUri) {
      console.error('MONGO_URI is undefined. Check .env file path.');
      process.exit(1);
    }
    await mongoose.connect(mongoUri);
    console.log('Connected to MongoDB');

    const ratings = await Rating.find();
    console.log(`Total ratings found: ${ratings.length}`);

    if (ratings.length > 0) {
      console.log('Sample rating note_id type:', typeof ratings[0].note_id);
      console.log('Sample rating note_id value:', ratings[0].note_id);
    }

    const stats = await Rating.aggregate([
      { $group: { _id: '$note_id', avgRating: { $avg: '$rating' }, count: { $sum: 1 } } }
    ]);
    console.log('Aggregation results count:', stats.length);
    if (stats.length > 0) {
      console.log('Sample aggregation result:', JSON.stringify(stats[0], null, 2));
    }

    process.exit();
  } catch (err) {
    console.error(err);
    process.exit(1);
  }
};

check();
