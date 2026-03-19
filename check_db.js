const mongoose = require('mongoose');
const dotenv = require('dotenv');
const User = require('./models/User');
const Subject = require('./models/Subject');
const Note = require('./models/Note');

dotenv.config();

const checkDB = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    const userCount = await User.countDocuments();
    const subjectCount = await Subject.countDocuments();
    const noteCount = await Note.countDocuments();
    console.log(`Users: ${userCount}`);
    console.log(`Subjects: ${subjectCount}`);
    console.log(`Notes: ${noteCount}`);
    process.exit();
  } catch (err) {
    console.error(err);
    process.exit(1);
  }
};

checkDB();
