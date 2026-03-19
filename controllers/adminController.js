const mongoose = require('mongoose');
const User = require('../models/User');
const Note = require('../models/Note');
const Subject = require('../models/Subject');
const Rating = require('../models/Rating');
const jwt = require('jsonwebtoken');

const generateToken = (id) => {
  return jwt.sign({ id }, process.env.JWT_SECRET, { expiresIn: '30d' });
};

const adminLogin = async (req, res) => {
  console.log('--- ADMIN LOGIN ATTEMPT ---');
  console.log('Headers:', req.headers);
  console.log('Body:', req.body);

  const { email, username, password, user_name } = req.body;
  const identifier = email || username || user_name;
  
  try {
    const user = await User.findOne({ 
      $or: [{ email: identifier }, { user_name: identifier }], 
      role_id: 1 
    });

    if (user && (await user.matchPassword(password))) {
      // Return exactly what the PHP backend used to return
      res.json({
        status: 'success',
        message: 'Login Successful',
        admin: {
          user_id: user._id,
          name: user.name,
          user_name: user.user_name,
          email: user.email,
          role_id: user.role_id
        },
        token: generateToken(user._id)
      });
    } else {
      res.status(401).json({ status: 'error', message: 'Invalid Admin Credentials' });
    }
  } catch (error) {
    res.status(500).json({ status: 'error', message: error.message });
  }
};

const getDashboardData = async (req, res) => {
  try {
    const totalUsers = await User.countDocuments({ role_id: 2 });
    const totalNotes = await Note.countDocuments();
    const totalSubjects = await Subject.countDocuments();

    const newUsers = await User.find({ role_id: 2 })
      .sort({ createdAt: -1 })
      .limit(5)
      .select('user_name email');

    // Get top 4 rated notes
    const topRatedNotesStats = await Rating.aggregate([
      { $group: { _id: '$note_id', avgRating: { $avg: '$rating' }, count: { $sum: 1 } } },
      { $sort: { avgRating: -1, count: -1 } },
      { $limit: 4 }
    ]);

    const topRatedNotes = await Promise.all(
      topRatedNotesStats.map(async (stat) => {
        const note = await Note.findById(stat._id).select('title');
        return {
          note_id: stat._id,
          title: note ? note.title : 'Unknown Note',
          avgRating: stat.avgRating.toFixed(1),
          ratingCount: stat.count
        };
      })
    );

    res.json({
      status: 'success',
      stats: {
        'Total Users': totalUsers,
        'Total Notes': totalNotes,
        'Total Subjects': totalSubjects
      },
      new_users: newUsers.map(u => ({ username: u.user_name, email: u.email })),
      top_rated_notes: topRatedNotes
    });
  } catch (error) {
    res.status(500).json({ status: 'error', message: error.message });
  }
};

const getUserManagement = async (req, res) => {
  try {
    const users = await User.find({ role_id: 2 }).select('user_name email isBlocked');
    res.json({
      status: 'success',
      users: users.map(u => ({
        user_id: u._id,
        username: u.user_name,
        email: u.email,
        isBlocked: u.isBlocked ? 1 : 0
      }))
    });
  } catch (error) {
    res.status(500).json({ status: 'error', message: error.message });
  }
};

const updateUserStatus = async (req, res) => {
  const { user_id, action } = req.query;
  try {
    const isBlocked = action === 'block';
    await User.findByIdAndUpdate(user_id, { isBlocked });
    res.json({ status: 'success', message: `User ${action}ed` });
  } catch (error) {
    res.status(500).json({ status: 'error', message: error.message });
  }
};

const getContentManagement = async (req, res) => {
  try {
    const subjects = await Subject.find();
    
    // Get note counts per subject
    const noteCounts = await Note.aggregate([
      { $group: { _id: '$subject_id', count: { $sum: 1 } } }
    ]);
    
    const noteCountMap = {};
    noteCounts.forEach(stat => {
      noteCountMap[stat._id.toString()] = stat.count;
    });

    const subjectsWithCounts = subjects.map(s => ({
      _id: s._id,
      name: s.name,
      img: s.img,
      noteCount: noteCountMap[s._id.toString()] || 0
    }));

    const notes = await Note.find()
      .populate('user_id', 'user_name')
      .populate('subject_id', 'name')
      .sort({ createdAt: -1 });

    // Get all ratings at once
    const allRatingStats = await Rating.aggregate([
      { $group: { _id: '$note_id', avgRating: { $avg: '$rating' }, count: { $sum: 1 } } }
    ]);

    // Create a map for easy lookup
    const ratingMap = {};
    allRatingStats.forEach(stat => {
      ratingMap[stat._id.toString()] = {
        avgRating: stat.avgRating.toFixed(1),
        count: stat.count
      };
    });

    const notesWithRatings = notes.map(n => {
      const stats = ratingMap[n._id.toString()] || { avgRating: '0.0', count: 0 };
      
      return {
        note_id: n._id,
        title: n.title,
        file_url: n.file_url,
        isApproved: n.isApproved ? 1 : 0,
        username: n.user_id ? n.user_id.user_name : 'Unknown',
        subject: n.subject_id ? n.subject_id.name : 'N/A',
        avgRating: stats.avgRating,
        ratingCount: stats.count
      };
    });

    res.json({
      status: 'success',
      subjects: subjectsWithCounts,
      notes: notesWithRatings
    });
  } catch (error) {
    res.status(500).json({ status: 'error', message: error.message });
  }
};

const approveNote = async (req, res) => {
  const { note_id } = req.query;
  try {
    await Note.findByIdAndUpdate(note_id, { isApproved: true });
    res.json({ status: 'success', message: 'Note approved' });
  } catch (error) {
    res.status(500).json({ status: 'error', message: error.message });
  }
};

const deleteNoteAdmin = async (req, res) => {
  const { note_id } = req.query;
  try {
    await Note.findByIdAndDelete(note_id);
    res.json({ status: 'success', message: 'Note deleted' });
  } catch (error) {
    res.status(500).json({ status: 'error', message: error.message });
  }
};

const addSubject = async (req, res) => {
  const { name } = req.body;
  const img = req.file ? `Image/img/${req.file.filename}` : '';
  try {
    await Subject.create({ name, img });
    res.json({ status: 'success', message: 'Subject added' });
  } catch (error) {
    res.status(500).json({ status: 'error', message: error.message });
  }
};

const updateSubject = async (req, res) => {
  const { oldSubjectName, newSubjectName } = req.body;
  const img = req.file ? `Image/img/${req.file.filename}` : null;
  try {
    const updateData = { name: newSubjectName };
    if (img) updateData.img = img;
    
    await Subject.findOneAndUpdate({ name: oldSubjectName }, updateData);
    res.json({ status: 'success', message: 'Subject updated' });
  } catch (error) {
    res.status(500).json({ status: 'error', message: error.message });
  }
};

const deleteSubject = async (req, res) => {
  const { subject_id } = req.query;
  try {
    // Delete all notes associated with this subject
    await Note.deleteMany({ subject_id });
    
    // Delete the subject itself
    await Subject.findByIdAndDelete(subject_id);
    
    res.json({ status: 'success', message: 'Subject and associated notes deleted' });
  } catch (error) {
    res.status(500).json({ status: 'error', message: error.message });
  }
};

module.exports = {
  adminLogin,
  getDashboardData,
  getUserManagement,
  updateUserStatus,
  getContentManagement,
  approveNote,
  deleteNoteAdmin,
  addSubject,
  updateSubject,
  deleteSubject
};
