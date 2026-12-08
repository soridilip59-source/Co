import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { FolderGit2, Plus, Users, ArrowRight } from 'lucide-react';
import { fetchProjects, createProject, clearProjectError } from '../store/slices/projectSlice';

export default function DashboardPage() {
  const dispatch = useDispatch();
  const { user } = useSelector((state) => state.auth);
  const { list: projects, loading, error } = useSelector((state) => state.projects);

  const [showForm, setShowForm] = useState(false);
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [scope, setScope] = useState('');

  useEffect(() => {
    dispatch(fetchProjects());
    return () => dispatch(clearProjectError());
  }, [dispatch]);

  const handleCreate = async (e) => {
    e.preventDefault();
    const res = await dispatch(createProject({ name, description, scope }));
    if (!res.error) {
      setName('');
      setDescription('');
      setScope('');
      setShowForm(false);
    }
  };

  return (
    <div className="container">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
        <div>
          <h1 style={{ fontSize: '1.6rem' }}>Projects</h1>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>
            Collaborate with your team on notes, code files, and AI documentation.
          </p>
        </div>
        <button className="btn btn-primary" onClick={() => setShowForm((v) => !v)}>
          <Plus size={18} />
          New Project
        </button>
      </div>

      {error && <div className="alert-error">{error}</div>}

      {showForm && (
        <form onSubmit={handleCreate} className="card" style={{ marginBottom: '1.5rem' }}>
          <h3 style={{ marginBottom: '1rem' }}>Create New Project</h3>
          <div className="form-group">
            <label className="form-label">Project Name</label>
            <input
              type="text"
              className="input"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g., MyWebApp"
              required
            />
          </div>
          <div className="form-group">
            <label className="form-label">Description</label>
            <textarea
              className="textarea"
              rows={2}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="What is this project about?"
            />
          </div>
          <div className="form-group">
            <label className="form-label">Scope / Goals</label>
            <input
              type="text"
              className="input"
              value={scope}
              onChange={(e) => setScope(e.target.value)}
              placeholder="e.g., MVP REST API + React Dashboard"
            />
          </div>
          <div style={{ display: 'flex', gap: '0.75rem' }}>
            <button type="submit" className="btn btn-primary">Create Project</button>
            <button type="button" className="btn btn-secondary" onClick={() => setShowForm(false)}>Cancel</button>
          </div>
        </form>
      )}

      {loading && projects.length === 0 ? (
        <p style={{ color: 'var(--text-muted)' }}>Loading projects...</p>
      ) : projects.length === 0 ? (
        <div className="card" style={{ textAlign: 'center', padding: '3rem' }}>
          <FolderGit2 size={36} color="#6366f1" style={{ marginBottom: '0.75rem' }} />
          <h3>No projects yet</h3>
          <p style={{ color: 'var(--text-muted)', marginTop: '0.25rem' }}>
            Click &quot;New Project&quot; above to create your first workspace.
          </p>
        </div>
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: '1rem' }}>
          {projects.map((project) => {
            const isOwner = project.owner?._id === user?._id;
            return (
              <Link
                key={project._id}
                to={`/projects/${project._id}`}
                className="card"
                style={{ textDecoration: 'none', color: 'inherit', display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}
              >
                <div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.5rem' }}>
                    <h3 style={{ fontSize: '1.1rem' }}>{project.name}</h3>
                    <span
                      style={{
                        fontSize: '0.75rem',
                        padding: '0.15rem 0.5rem',
                        borderRadius: '999px',
                        background: isOwner ? 'rgba(99, 102, 241, 0.18)' : 'rgba(34, 211, 238, 0.15)',
                        color: isOwner ? '#a5b4fc' : '#67e8f9',
                      }}
                    >
                      {isOwner ? 'Owner' : 'Member'}
                    </span>
                  </div>
                  <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem', marginBottom: '0.75rem' }}>
                    {project.description || 'No description provided.'}
                  </p>
                </div>

                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '0.85rem', color: 'var(--text-muted)', borderTop: '1px solid var(--border)', paddingTop: '0.75rem' }}>
                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.35rem' }}>
                    <Users size={15} />
                    {project.members?.length || 1} member(s)
                  </span>
                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.25rem', color: 'var(--accent)' }}>
                    Open <ArrowRight size={14} />
                  </span>
                </div>
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );
}
