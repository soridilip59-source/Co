const Project = require('../models/Project');
const User = require('../models/User');
const Note = require('../models/Note');
const File = require('../models/File');
const { isProjectMember, isProjectOwner } = require('../utils/projectAccess');

/**
 * @desc    Create a new project
 * @route   POST /api/projects
 * @access  Private
 */
const createProject = async (req, res, next) => {
  try {
    const { name, description, scope } = req.body;

    if (!name || !name.trim()) {
      return res.status(400).json({ message: 'Project name is required' });
    }

    const project = await Project.create({
      name: name.trim(),
      description: description || '',
      scope: scope || '',
      owner: req.user._id,
      members: [req.user._id],
    });

    const populated = await project.populate([
      { path: 'owner', select: 'name email' },
      { path: 'members', select: 'name email' },
    ]);

    return res.status(201).json({ project: populated });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get all projects where the logged-in user is a member
 * @route   GET /api/projects
 * @access  Private
 */
const getProjects = async (req, res, next) => {
  try {
    const projects = await Project.find({ members: req.user._id })
      .populate('owner', 'name email')
      .populate('members', 'name email')
      .sort({ updatedAt: -1 });

    return res.json({ projects });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get a single project by ID (member-only)
 * @route   GET /api/projects/:id
 * @access  Private
 */
const getProjectById = async (req, res, next) => {
  try {
    const project = await Project.findById(req.params.id)
      .populate('owner', 'name email')
      .populate('members', 'name email');

    if (!project) {
      return res.status(404).json({ message: 'Project not found' });
    }

    if (!isProjectMember(project, req.user._id)) {
      return res.status(403).json({ message: 'Access denied: you are not a member of this project' });
    }

    return res.json({ project });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Add a registered user as a project member by email (owner-only)
 * @route   POST /api/projects/:id/members
 * @access  Private
 */
const addMember = async (req, res, next) => {
  try {
    const { email } = req.body;
    if (!email) {
      return res.status(400).json({ message: 'Member email is required' });
    }

    const project = await Project.findById(req.params.id);
    if (!project) {
      return res.status(404).json({ message: 'Project not found' });
    }

    if (!isProjectOwner(project, req.user._id)) {
      return res.status(403).json({ message: 'Only the project owner can add members' });
    }

    const userToAdd = await User.findOne({ email: email.toLowerCase().trim() });
    if (!userToAdd) {
      return res.status(404).json({ message: 'No registered user found with that email' });
    }

    const alreadyMember = project.members.some(
      (m) => m.toString() === userToAdd._id.toString()
    );
    if (alreadyMember) {
      return res.status(409).json({ message: 'User is already a member of this project' });
    }

    project.members.push(userToAdd._id);
    await project.save();

    const populated = await project.populate([
      { path: 'owner', select: 'name email' },
      { path: 'members', select: 'name email' },
    ]);

    return res.json({ project: populated });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get contribution analytics (notes & files per member)
 * @route   GET /api/projects/:id/analytics
 * @access  Private (Project Member)
 */
const getProjectAnalytics = async (req, res, next) => {
  try {
    const project = await Project.findById(req.params.id).populate('members', 'name email');
    if (!project) return res.status(404).json({ message: 'Project not found' });

    if (!isProjectMember(project, req.user._id)) {
      return res.status(403).json({ message: 'Access denied' });
    }

    const [notes, files] = await Promise.all([
      Note.find({ project: project._id }).select('author'),
      File.find({ project: project._id }).select('uploadedBy'),
    ]);

    const statsMap = new Map();
    for (const member of project.members) {
      statsMap.set(member._id.toString(), {
        userId: member._id,
        name: member.name,
        email: member.email,
        notesCount: 0,
        filesCount: 0,
        totalContributions: 0,
      });
    }

    for (const note of notes) {
      const entry = statsMap.get(note.author.toString());
      if (entry) {
        entry.notesCount += 1;
        entry.totalContributions += 1;
      }
    }

    for (const file of files) {
      const entry = statsMap.get(file.uploadedBy.toString());
      if (entry) {
        entry.filesCount += 1;
        entry.totalContributions += 1;
      }
    }

    return res.json({
      analytics: {
        totalNotes: notes.length,
        totalFiles: files.length,
        memberStats: Array.from(statsMap.values()),
      },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Toggle public sharing for a project (owner-only)
 * @route   PATCH /api/projects/:id/share
 * @access  Private (Owner)
 */
const toggleProjectShare = async (req, res, next) => {
  try {
    const project = await Project.findById(req.params.id);
    if (!project) return res.status(404).json({ message: 'Project not found' });

    if (!isProjectOwner(project, req.user._id)) {
      return res.status(403).json({ message: 'Only the project owner can change sharing settings' });
    }

    project.isPublic = !project.isPublic;
    await project.save();

    const populated = await project.populate([
      { path: 'owner', select: 'name email' },
      { path: 'members', select: 'name email' },
    ]);

    return res.json({ project: populated });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Save project README markdown
 * @route   PUT /api/projects/:id/readme
 * @access  Private (Project Member)
 */
const updateProjectReadme = async (req, res, next) => {
  try {
    const project = await Project.findById(req.params.id);
    if (!project) return res.status(404).json({ message: 'Project not found' });

    if (!isProjectMember(project, req.user._id)) {
      return res.status(403).json({ message: 'Access denied' });
    }

    project.readme = req.body.readme || '';
    await project.save();

    const populated = await project.populate([
      { path: 'owner', select: 'name email' },
      { path: 'members', select: 'name email' },
    ]);

    return res.json({ project: populated });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get read-only public project page by shareId
 * @route   GET /api/projects/public/:shareId
 * @access  Public
 */
const getPublicProject = async (req, res, next) => {
  try {
    const project = await Project.findOne({
      shareId: req.params.shareId,
      isPublic: true,
    })
      .populate('owner', 'name')
      .populate('members', 'name');

    if (!project) {
      return res.status(404).json({ message: 'Public project not found or sharing is disabled' });
    }

    const notes = await Note.find({ project: project._id })
      .populate('author', 'name')
      .sort({ updatedAt: -1 });

    return res.json({ project, notes });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  createProject,
  getProjects,
  getProjectById,
  addMember,
  getProjectAnalytics,
  toggleProjectShare,
  updateProjectReadme,
  getPublicProject,
};
