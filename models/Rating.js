const mongoose = require('mongoose');

const ratingSchema = new mongoose.Schema({
  user_id: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  note_id: { type: mongoose.Schema.Types.ObjectId, ref: 'Note', required: true },
  rating: { type: Number, required: true, min: 1, max: 5 }
});

module.exports = mongoose.model('Rating', ratingSchema);
