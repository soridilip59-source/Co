const express = require('express');
const {
  getNotesByProject,
  createNote,
  updateNote,
  deleteNote,
} = require('../controllers/notesController');
const { protect } = require('../middleware/authMiddleware');

const router = express.Router();

router.use(protect);

router.route('/project/:projectId').get(getNotesByProject).post(createNote);
router.route('/:noteId').put(updateNote).delete(deleteNote);

module.exports = router;
