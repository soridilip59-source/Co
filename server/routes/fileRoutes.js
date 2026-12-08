const express = require('express');
const {
  getFilesByProject,
  uploadFile,
  previewFile,
  deleteFile,
} = require('../controllers/fileController');
const { protect } = require('../middleware/authMiddleware');
const upload = require('../middleware/uploadMiddleware');

const router = express.Router();

router.use(protect);

router.get('/project/:projectId', getFilesByProject);
router.post('/project/:projectId', upload.single('file'), uploadFile);
router.get('/:fileId/preview', previewFile);
router.delete('/:fileId', deleteFile);

module.exports = router;
