const mongoose = require('mongoose');

const subscriptionSchema = new mongoose.Schema({
  user_id_from: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  user_id_to: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true }
});

module.exports = mongoose.model('Subscription', subscriptionSchema);
