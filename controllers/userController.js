const User = require('../models/User');
const Note = require('../models/Note');
const Rating = require('../models/Rating');
const bcrypt = require('bcryptjs');

const getProfile = async (req, res) => {
  const { user_id } = req.query;
  try {
    const user = await User.findById(user_id).select('-password');
    if (!user) return res.status(404).json({ status: 'error', message: 'User not found' });
    
    // Get user's notes
    const notes = await Note.find({ user_id }).populate('subject_id', 'name');
    
    // For each note, get average rating
    const notesWithRatings = await Promise.all(notes.map(async (n) => {
      const ratings = await Rating.find({ note_id: n._id });
      const avg = ratings.length > 0 
        ? ratings.reduce((acc, curr) => acc + curr.rating, 0) / ratings.length 
        : 0;
      
      return {
        note_id: n._id,
        title: n.title,
        description: n.description,
        subject: n.subject_id ? n.subject_id.name : 'N/A',
        isApproved: n.isApproved ? 1 : 0,
        review: avg,
        createdAt: n.createdAt
      };
    }));

    const userData = {
      user_id: user._id,
      name: user.name,
      user_name: user.user_name,
      email: user.email,
      phone_no: user.phone_no,
      joined_date: user.createdAt,
      role_id: user.role_id,
      isBlocked: user.isBlocked ? 1 : 0
    };
    
    res.json({ 
        status: 'success', 
        user: userData, 
        notes: notesWithRatings 
    });
  } catch (error) {
    res.status(500).json({ status: 'error', message: error.message });
  }
};

const deleteUser = async (req, res) => {
  const { user_id } = req.body;
  try {
    await User.findByIdAndDelete(user_id);
    await Note.deleteMany({ user_id });
    res.json({ status: 'success', message: 'User deleted' });
  } catch (error) {
    res.status(500).json({ status: 'error', message: error.message });
  }
};

const changePassword = async (req, res) => {
  const { user_id, current_password, new_password } = req.body;
  try {
    const user = await User.findById(user_id);
    if (!user) return res.status(404).json({ status: 'error', message: 'User not found' });

    const isMatch = await user.matchPassword(current_password);
    if (!isMatch) return res.status(401).json({ status: 'error', message: 'Invalid current password' });

    user.password = new_password; // Pre-save hook will hash it
    await user.save();
    res.json({ status: 'success', message: 'Password updated' });
  } catch (error) {
    res.status(500).json({ status: 'error', message: error.message });
  }
};

module.exports = { getProfile, deleteUser, changePassword };
