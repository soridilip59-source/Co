const fs = require('fs');
const path = require('path');
const File = require('../models/File');
const Project = require('../models/Project');
const { isProjectMember } = require('../utils/projectAccess');

const TEXT_EXTENSIONS = new Set([
  '.js', '.jsx', '.ts', '.tsx', '.py', '.java', '.c', '.cpp', '.go', '.rs',
  '.json', '.md', '.txt', '.css', '.html', '.yml', '.yaml', '.xml', '.sh', '.sql',
]);

/**
 * @desc    Get all files for a project
 * @route   GET /api/files/project/:projectId
 * @access  Private (Project Member)
 */
const getFilesByProject = async (req, res, next) => {
  try {
    const project = await Project.findById(req.params.projectId);
    if (!project) return res.status(404).json({ message: 'Project not found' });

    if (!isProjectMember(project, req.user._id)) {
      return res.status(403).json({ message: 'Access denied' });
    }

    const files = await File.find({ project: project._id })
      .populate('uploadedBy', 'name email')
      .sort({ createdAt: -1 });

    return res.json({ files });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Upload a file to a project
 * @route   POST /api/files/project/:projectId
 * @access  Private (Project Member)
 */
const uploadFile = async (req, res, next) => {
  try {
    const project = await Project.findById(req.params.projectId);
    if (!project) {
      if (req.file && fs.existsSync(req.file.path)) fs.unlinkSync(req.file.path);
      return res.status(404).json({ message: 'Project not found' });
    }

    if (!isProjectMember(project, req.user._id)) {
      if (req.file && fs.existsSync(req.file.path)) fs.unlinkSync(req.file.path);
      return res.status(403).json({ message: 'Access denied' });
    }

    if (!req.file) {
      return res.status(400).json({ message: 'Please select a file to upload' });
    }

    const fileDoc = await File.create({
      project: project._id,
      uploadedBy: req.user._id,
      originalName: req.file.originalname,
      filename: req.file.filename,
      mimetype: req.file.mimetype,
      size: req.file.size,
      path: req.file.path,
    });

    const populated = await fileDoc.populate('uploadedBy', 'name email');
    return res.status(201).json({ file: populated });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Preview a file (image stream or UTF-8 text/code content)
 * @route   GET /api/files/:fileId/preview
 * @access  Private (Project Member)
 */
const previewFile = async (req, res, next) => {
  try {
    const fileDoc = await File.findById(req.params.fileId);
    if (!fileDoc) return res.status(404).json({ message: 'File not found' });

    const project = await Project.findById(fileDoc.project);
    if (!project || !isProjectMember(project, req.user._id)) {
      return res.status(403).json({ message: 'Access denied' });
    }

    if (!fs.existsSync(fileDoc.path)) {
      return res.status(404).json({ message: 'File not found on server storage' });
    }

    if (fileDoc.mimetype.startsWith('image/')) {
      return res.sendFile(path.resolve(fileDoc.path));
    }

    const ext = path.extname(fileDoc.originalName).toLowerCase();
    const isText = fileDoc.mimetype.startsWith('text/') || TEXT_EXTENSIONS.has(ext);

    if (isText) {
      const content = fs.readFileSync(fileDoc.path, 'utf-8');
      return res.json({
        type: 'text',
        originalName: fileDoc.originalName,
        mimetype: fileDoc.mimetype,
        content,
      });
    }

    return res.json({
      type: 'binary',
      originalName: fileDoc.originalName,
      mimetype: fileDoc.mimetype,
      message: 'Preview is supported for text/code files and images.',
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Delete a file from disk and database
 * @route   DELETE /api/files/:fileId
 * @access  Private (Project Member)
 */
const deleteFile = async (req, res, next) => {
  try {
    const fileDoc = await File.findById(req.params.fileId);
    if (!fileDoc) return res.status(404).json({ message: 'File not found' });

    const project = await Project.findById(fileDoc.project);
    if (!project || !isProjectMember(project, req.user._id)) {
      return res.status(403).json({ message: 'Access denied' });
    }

    if (fs.existsSync(fileDoc.path)) {
      fs.unlinkSync(fileDoc.path);
    }
    await fileDoc.deleteOne();

    return res.json({ message: 'File deleted', fileId: req.params.fileId });
  } catch (error) {
    next(error);
  }
};

module.exports = { getFilesByProject, uploadFile, previewFile, deleteFile };
