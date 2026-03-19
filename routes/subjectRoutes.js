const express = require('express');
const router = express.Router();
const { getSubjects } = require('../controllers/subjectController');

router.get('/getSubjects', getSubjects);

module.exports = router;
