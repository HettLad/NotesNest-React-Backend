const mongoose = require('mongoose');

const noteTagSchema = new mongoose.Schema({
  note_id: { type: mongoose.Schema.Types.ObjectId, ref: 'Note', required: true },
  tag_id: { type: mongoose.Schema.Types.ObjectId, ref: 'Tag', required: true }
});

module.exports = mongoose.model('NoteTag', noteTagSchema);
