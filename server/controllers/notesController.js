const Note = require('../models/Note');
const Project = require('../models/Project');
const { isProjectMember } = require('../utils/projectAccess');

/**
 * @desc    Get all notes for a project
 * @route   GET /api/notes/project/:projectId
 * @access  Private (Project Member)
 */
const getNotesByProject = async (req, res, next) => {
  try {
    const project = await Project.findById(req.params.projectId);
    if (!project) return res.status(404).json({ message: 'Project not found' });

    if (!isProjectMember(project, req.user._id)) {
      return res.status(403).json({ message: 'Access denied' });
    }

    const notes = await Note.find({ project: project._id })
      .populate('author', 'name email')
      .sort({ updatedAt: -1 });

    return res.json({ notes });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Create a markdown note in a project
 * @route   POST /api/notes/project/:projectId
 * @access  Private (Project Member)
 */
const createNote = async (req, res, next) => {
  try {
    const { title, content } = req.body;
    if (!title || !content) {
      return res.status(400).json({ message: 'Title and content are required' });
    }

    const project = await Project.findById(req.params.projectId);
    if (!project) return res.status(404).json({ message: 'Project not found' });

    if (!isProjectMember(project, req.user._id)) {
      return res.status(403).json({ message: 'Access denied' });
    }

    const note = await Note.create({
      project: project._id,
      author: req.user._id,
      title: title.trim(),
      content,
    });

    const populated = await note.populate('author', 'name email');
    return res.status(201).json({ note: populated });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Update a markdown note
 * @route   PUT /api/notes/:noteId
 * @access  Private (Project Member)
 */
const updateNote = async (req, res, next) => {
  try {
    const { title, content } = req.body;
    const note = await Note.findById(req.params.noteId);
    if (!note) return res.status(404).json({ message: 'Note not found' });

    const project = await Project.findById(note.project);
    if (!project || !isProjectMember(project, req.user._id)) {
      return res.status(403).json({ message: 'Access denied' });
    }

    if (title !== undefined) note.title = title.trim();
    if (content !== undefined) note.content = content;
    await note.save();

    const populated = await note.populate('author', 'name email');
    return res.json({ note: populated });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Delete a markdown note
 * @route   DELETE /api/notes/:noteId
 * @access  Private (Project Member)
 */
const deleteNote = async (req, res, next) => {
  try {
    const note = await Note.findById(req.params.noteId);
    if (!note) return res.status(404).json({ message: 'Note not found' });

    const project = await Project.findById(note.project);
    if (!project || !isProjectMember(project, req.user._id)) {
      return res.status(403).json({ message: 'Access denied' });
    }

    await note.deleteOne();
    return res.json({ message: 'Note deleted', noteId: req.params.noteId });
  } catch (error) {
    next(error);
  }
};

module.exports = { getNotesByProject, createNote, updateNote, deleteNote };
