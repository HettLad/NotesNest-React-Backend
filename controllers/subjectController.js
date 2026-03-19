const Subject = require('../models/Subject');
const Note = require('../models/Note');

const getSubjects = async (req, res) => {
  try {
    const subjects = await Subject.find();
    
    // In SQL version, it returned total_notes too. Let's add that for completeness.
    const subjectsWithCount = await Promise.all(subjects.map(async (s) => {
      const count = await Note.countDocuments({ subject_id: s._id, isApproved: true });
      return {
        subject_id: s._id,
        name: s.name,
        img: s.img,
        total_notes: count
      };
    }));

    res.json({ status: 'success', subjects: subjectsWithCount });
  } catch (error) {
    res.status(500).json({ status: 'error', message: error.message });
  }
};

module.exports = { getSubjects };
