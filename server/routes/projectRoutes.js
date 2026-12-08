const express = require('express');
const {
  createProject,
  getProjects,
  getProjectById,
  addMember,
  getProjectAnalytics,
  toggleProjectShare,
  updateProjectReadme,
  getPublicProject,
} = require('../controllers/projectController');
const { protect } = require('../middleware/authMiddleware');

const router = express.Router();

// Public read-only route (must be defined BEFORE router.use(protect))
router.get('/public/:shareId', getPublicProject);

router.use(protect);

router.route('/').get(getProjects).post(createProject);
router.route('/:id').get(getProjectById);
router.post('/:id/members', addMember);
router.get('/:id/analytics', getProjectAnalytics);
router.patch('/:id/share', toggleProjectShare);
router.put('/:id/readme', updateProjectReadme);

module.exports = router;
