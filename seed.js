const mongoose = require('mongoose');
const dotenv = require('dotenv');
const bcrypt = require('bcryptjs');
const User = require('./models/User');
const Role = require('./models/Role');
const Subject = require('./models/Subject');
const Tag = require('./models/Tag');
const Note = require('./models/Note');
const NoteTag = require('./models/NoteTag');
const Rating = require('./models/Rating');
const Comment = require('./models/Comment');

dotenv.config();

const seedData = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log('Connected to MongoDB for seeding...');

    // Clear existing data
    await User.deleteMany();
    await Role.deleteMany();
    await Subject.deleteMany();
    await Tag.deleteMany();
    await Note.deleteMany();
    await NoteTag.deleteMany();
    await Rating.deleteMany();
    await Comment.deleteMany();

    // Roles
    const roles = [
      { role_id: 1, role: 'admin' },
      { role_id: 2, role: 'user' }
    ];
    await Role.insertMany(roles);
    console.log('Roles seeded');

    // Users
    // NOTE: SQL passwords are PHP password_hash, we'll re-hash them here or use dummy
    const userMap = {}; // old_id -> new_id
    const rawUsers = [
      { id: 1, name: 'admin', user_name: 'admin', phone_no: '7865867564', email: 'admin@gmail.com', password: '$2y$10$h0N1GVOeeGCZDlIDje.gVeDuLVPhzwz19FS9Ee0RJFJ1qz.xTSgtK', role_id: 1, createdAt: '2025-08-03 00:00:00' },
      { id: 19, name: 'Jhon Deo', user_name: 'Deo', phone_no: '8976756453', email: 'deo@gmail.com', password: '$2y$10$sdumDFSswfgIId3nQB9Vou.qmaYrhOD69orB2B5hA7W87SM56482K', role_id: 2, createdAt: '2025-11-27 00:51:37' },
      { id: 20, name: 'Harry Potter', user_name: 'Harry', phone_no: '6785645678', email: 'potter@gmail.com', password: '$2y$10$X9VAkFbGEPAtRlzj0SiNUOQ6bUHW6G0JDEaT2WykTqrA9TooEo8B6', role_id: 2, createdAt: '2025-10-12 09:57:01' },
      { id: 21, name: 'Alex Carry', user_name: 'Alex Carry', phone_no: '5675654321', email: 'alex@gmail.com', password: '$2y$10$Tb6R4XoV4WiBErsZXP0RmehsOexnpmgP5C7.ogbqrtaGRidqUNGgq', role_id: 2, createdAt: '2025-11-27 09:57:54' },
      { id: 22, name: 'Temba Babuma', user_name: 'Temba Babuma', phone_no: '9878967567', email: 'temba@gmail.com', password: '$2y$10$7rM2FKkx4IHe09BW7Q7ywegIQ0tJBJ.7GIWEuDlNezDJJPxZvemde', role_id: 2, isBlocked: true, createdAt: '2025-11-07 09:58:54' },
      { id: 23, name: 'Mitaliraj Pandit', user_name: 'Mitali', phone_no: '5644345545', email: 'mitaliraj@gmail.com', password: '$2y$10$NXJdqUrDupzjE.0mnJZ1DetD/ynwteDCwfdlaVdppsQetvQQj0Nrq', role_id: 2, createdAt: '2025-11-27 10:00:30' },
      { id: 24, name: 'Joe Root', user_name: 'Jeo', phone_no: '8899774543', email: 'joe@gmail.com', password: '$2y$10$ADECTuCh1eUcMdaHmxLdkuY5yvxpmjReDQGLa5ORAOu.s.3WVyFim', role_id: 2, createdAt: '2025-11-27 10:01:56' },
      { id: 25, name: 'Mark Wood', user_name: 'Mark Wood', phone_no: '7787656767', email: 'mark@gmail.com', password: '$2y$10$I.8I9z1dEF8Xf6AV6gbQju9jl1DODh0MFPZpZ/ocqV3i9O5/q/vs2', role_id: 2, createdAt: '2025-12-05 08:28:50' }
    ];

    for (const u of rawUsers) {
      const newUser = new User({
        name: u.name,
        user_name: u.user_name,
        phone_no: u.phone_no,
        email: u.email,
        password: u.password, // Pre-save hook will hash it
        role_id: u.role_id,
        isBlocked: u.isBlocked || false,
        createdAt: u.createdAt
      });
      const savedUser = await newUser.save();
      userMap[u.id] = savedUser._id;
    }
    console.log('Users seeded');

    // Subjects
    const subjectMap = {};
    const rawSubjects = [
      { id: 1, name: 'Computer Science', img: 'Image/img/compSci.png' },
      { id: 2, name: 'Commerce', img: 'Image/img/notes.png' },
      { id: 3, name: 'Arts', img: 'Image/img/philisophhy.png' },
      { id: 4, name: 'Science', img: 'Image/img/Science.png' },
      { id: 5, name: 'Physcology', img: 'Image/img/physcology.png' },
      { id: 6, name: 'Literature', img: 'Image/img/literature.png' },
      { id: 7, name: 'Politics', img: 'Image/img/politics.png' },
      { id: 8, name: 'Sociology', img: 'Image/img/sociology.png' },
      { id: 9, name: 'History', img: 'Image/img/history.png' },
      { id: 10, name: 'Mathematics', img: 'Image/img/maths.png' },
      { id: 16, name: 'Music', img: 'Image/img/biology.png' },
      { id: 28, name: 'Language', img: 'Image/img/languages.jpg' }
    ];
    for (const s of rawSubjects) {
      const newSubject = new Subject({ name: s.name, img: s.img });
      const savedSubject = await newSubject.save();
      subjectMap[s.id] = savedSubject._id;
    }
    console.log('Subjects seeded');

    // Tags
    const tagMap = {};
    const rawTags = [
      { id: 19, name: 'home' }, { id: 20, name: 'ww1' }, { id: 21, name: 'web' }, { id: 22, name: 'development' },
      { id: 23, name: 'arts' }, { id: 24, name: 'visual' }, { id: 25, name: 'forensic' }, { id: 26, name: 'macro' },
      { id: 27, name: 'music' }, { id: 28, name: 'musiclover' }, { id: 29, name: 'computer' }, { id: 30, name: 'science' },
      { id: 31, name: 'llm' }, { id: 32, name: 'trigo' }, { id: 33, name: 'poetry' }, { id: 34, name: 'mla' },
      { id: 35, name: 'mind' }, { id: 36, name: 'control' }, { id: 37, name: 'Quantum computer' }
    ];
    for (const t of rawTags) {
      const newTag = new Tag({ name: t.name });
      const savedTag = await newTag.save();
      tagMap[t.id] = savedTag._id;
    }
    console.log('Tags seeded');

    // Notes
    const noteMap = {};
    const rawNotes = [
      { id: 35, user_id: 19, title: 'Home Science', description: 'Home Science Expert', file_url: 'uploads/692753c592234_1764185029.pdf', subject_id: 4, isApproved: true },
      { id: 36, user_id: 19, title: 'World-War-1', description: 'ww1 full book', file_url: 'uploads/69275407c8076_1764185095.pdf', subject_id: 9, isApproved: true },
      { id: 37, user_id: 20, title: 'Web Development', description: 'Ths is the best notes for learning Web Development', file_url: 'uploads/6927d5813b178_1764218241.pdf', subject_id: 1, isApproved: true },
      { id: 38, user_id: 20, title: 'Visual Arts', description: 'Visual Arts', file_url: 'uploads/6927d5d89640e_1764218328.pdf', subject_id: 3, isApproved: true },
      { id: 40, user_id: 24, title: 'MacroEconomics', description: 'Macro Economics', file_url: 'uploads/6927d6f70e31a_1764218615.pdf', subject_id: 2, isApproved: true },
      { id: 41, user_id: 22, title: 'Beginners-Piano-Book', description: 'Piano-Book best beginner friendly Music learning Book', file_url: 'uploads/6927d773ae61c_1764218739.pdf', subject_id: 16, isApproved: true },
      { id: 43, user_id: 23, title: 'Political Sociology', description: 'political sociology', file_url: 'uploads/6927d87b9fa0c_1764219003.pdf', subject_id: 8, isApproved: true },
      { id: 44, user_id: 23, title: 'Trignometry', description: 'Trignometery Basics', file_url: 'uploads/6927d8b3bc3c3_1764219059.pdf', subject_id: 10, isApproved: true },
      { id: 45, user_id: 24, title: 'Hindi Poetry', description: 'Poetry', file_url: 'uploads/6927d9822c02b_1764219266.pdf', subject_id: 28, isApproved: true },
      { id: 47, user_id: 21, title: 'How to Get Full Control of Your Mind', description: 'Mind Control', file_url: 'uploads/6927da0ba5db9_1764219403.pdf', subject_id: 5, isApproved: true },
      { id: 48, user_id: 24, title: 'science unit 1', description: 'science', file_url: 'uploads/6927eedbb6158_1764224731.pdf', subject_id: 4, isApproved: true },
      { id: 49, user_id: 21, title: 'How to be a Good Politician', description: 'politician', file_url: 'uploads/692d8a699911f_sociology-strategic-document.pdf', subject_id: 7, isApproved: true },
      { id: 50, user_id: 23, title: 'Quantum computer ', description: 'Quantum computer basic ', file_url: 'uploads/693250c830d95_Python Interview Prep!.pdf', subject_id: 1, isApproved: false }
    ];
    for (const n of rawNotes) {
      const newNote = new Note({
        user_id: userMap[n.user_id],
        title: n.title,
        description: n.description,
        file_url: n.file_url,
        subject_id: subjectMap[n.subject_id],
        isApproved: n.isApproved
      });
      const savedNote = await newNote.save();
      noteMap[n.id] = savedNote._id;
    }
    console.log('Notes seeded');

    // NoteTags
    const rawNoteTags = [
      { note_id: 35, tag_id: 19 }, { note_id: 36, tag_id: 20 }, { note_id: 37, tag_id: 21 }, { note_id: 37, tag_id: 22 },
      { note_id: 38, tag_id: 23 }, { note_id: 38, tag_id: 24 }, { note_id: 40, tag_id: 26 }, { note_id: 41, tag_id: 27 },
      { note_id: 41, tag_id: 28 }, { note_id: 44, tag_id: 32 }, { note_id: 45, tag_id: 33 }, { note_id: 47, tag_id: 35 },
      { note_id: 47, tag_id: 36 }, { note_id: 48, tag_id: 30 }, { note_id: 50, tag_id: 37 }
    ];
    const noteTagsToInsert = rawNoteTags.map(nt => ({
      note_id: noteMap[nt.note_id],
      tag_id: tagMap[nt.tag_id]
    }));
    await NoteTag.insertMany(noteTagsToInsert);
    console.log('NoteTags seeded');

    // Ratings
    const rawRatings = [
      { user_id: 19, note_id: 35, rating: 3 }, { user_id: 19, note_id: 40, rating: 2 }, { user_id: 19, note_id: 43, rating: 3 },
      { user_id: 19, note_id: 44, rating: 4 }, { user_id: 19, note_id: 47, rating: 5 }, { user_id: 21, note_id: 40, rating: 4 },
      { user_id: 21, note_id: 41, rating: 4 }, { user_id: 21, note_id: 48, rating: 4 }, { user_id: 23, note_id: 45, rating: 5 },
      { user_id: 24, note_id: 44, rating: 2 }, { user_id: 24, note_id: 45, rating: 4 }
    ];
    const ratingsToInsert = rawRatings.map(r => ({
      user_id: userMap[r.user_id],
      note_id: noteMap[r.note_id],
      rating: r.rating
    }));
    await Rating.insertMany(ratingsToInsert);
    console.log('Ratings seeded');

    console.log('Seeding completed successfully');
    process.exit();
  } catch (error) {
    console.error('Seeding failed:', error);
    process.exit(1);
  }
};

seedData();
