const Note = require('../models/Note');
const NoteTag = require('../models/NoteTag');
const Tag = require('../models/Tag');

const getNotes = async (req, res) => {
  const { subject_id, search } = req.query;
  try {
    let query = {};
    if (subject_id) query.subject_id = subject_id;
    if (search) {
      query.$or = [
        { title: { $regex: search, $options: 'i' } },
        { description: { $regex: search, $options: 'i' } }
      ];
    }
    
    const notes = await Note.find(query)
      .populate('user_id', 'name user_name')
      .populate('subject_id', 'name img');
    
    // Map to match frontend expectations if needed
    const mappedNotes = notes.map(n => ({
      ...n._doc,
      note_id: n._id,
      user_name: n.user_id ? n.user_id.user_name : 'Unknown',
      subject_name: n.subject_id ? n.subject_id.name : 'N/A',
      subject_img: n.subject_id ? n.subject_id.img : ''
    }));

    res.json({ status: 'success', notes: mappedNotes });
  } catch (error) {
    res.status(500).json({ status: 'error', message: error.message });
  }
};

const getNote = async (req, res) => {
  const { note_id } = req.query;
  try {
    const note = await Note.findById(note_id)
      .populate('user_id', 'name user_name')
      .populate('subject_id', 'name img');
    
    if (!note) return res.status(404).json({ status: 'error', message: 'Note not found' });
    
    // Get tags
    const noteTags = await NoteTag.find({ note_id }).populate('tag_id');
    const tags = noteTags.map(nt => nt.tag_id.name);
    
    const mappedNote = {
      ...note._doc,
      note_id: note._id,
      user_name: note.user_id ? note.user_id.user_name : 'Unknown',
      subject_name: note.subject_id ? note.subject_id.name : 'N/A',
      subject_img: note.subject_id ? note.subject_id.img : '',
      tags
    };
    
    res.json({ status: 'success', note: mappedNote });
  } catch (error) {
    res.status(500).json({ status: 'error', message: error.message });
  }
};

const uploadNote = async (req, res) => {
  const { user_id, title, subject_id, description, tags } = req.body;
  const file_url = req.file ? `uploads/${req.file.filename}` : '';

  try {
    const note = await Note.create({
      user_id,
      title,
      description,
      file_url,
      subject_id,
      isApproved: false
    });

    if (tags) {
      let tagArray;
      if (typeof tags === 'string') {
        try {
          tagArray = JSON.parse(tags);
        } catch (e) {
          tagArray = tags.split(',').map(t => t.trim()).filter(t => t);
        }
      } else {
        tagArray = tags;
      }
      
      for (const tagName of tagArray) {
        let tag = await Tag.findOne({ name: tagName });
        if (!tag) {
          tag = await Tag.create({ name: tagName });
        }
        await NoteTag.create({ note_id: note._id, tag_id: tag._id });
      }
    }

    res.status(201).json({ status: 'success', message: 'Note uploaded successfully' });
  } catch (error) {
    res.status(500).json({ status: 'error', message: error.message });
  }
};

const deleteNote = async (req, res) => {
  const { note_id } = req.body;
  try {
    await Note.findByIdAndDelete(note_id);
    await NoteTag.deleteMany({ note_id });
    res.json({ status: 'success', message: 'Note deleted' });
  } catch (error) {
    res.status(500).json({ status: 'error', message: error.message });
  }
};

module.exports = { getNotes, getNote, uploadNote, deleteNote };
