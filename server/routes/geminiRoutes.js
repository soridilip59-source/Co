const express = require('express');
const {
  explainContent,
  generateDocs,
  generateReadme,
} = require('../controllers/geminiController');
const { protect } = require('../middleware/authMiddleware');

const router = express.Router();

router.use(protect);

router.post('/explain', explainContent);
router.post('/docs', generateDocs);
router.post('/readme', generateReadme);

module.exports = router;
