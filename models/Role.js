const mongoose = require('mongoose');

const roleSchema = new mongoose.Schema({
  role_id: { type: Number, required: true, unique: true },
  role: { type: String, required: true }
});

module.exports = mongoose.model('Role', roleSchema);
