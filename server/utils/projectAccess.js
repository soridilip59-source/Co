/**
 * Check if a userId is either the project owner or in the members array.
 * Handles both populated User objects and raw ObjectIds.
 */
const isProjectMember = (project, userId) => {
  const targetId = userId.toString();
  const ownerId = (project.owner._id || project.owner).toString();
  if (ownerId === targetId) return true;

  return project.members.some((m) => (m._id || m).toString() === targetId);
};

/**
 * Check if a userId is the owner of the project.
 */
const isProjectOwner = (project, userId) => {
  const ownerId = (project.owner._id || project.owner).toString();
  return ownerId === userId.toString();
};

module.exports = { isProjectMember, isProjectOwner };
