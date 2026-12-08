import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { ArrowLeft, UserPlus, Users, FileText, FolderOpen, BarChart3, Share2 } from 'lucide-react';
import NotesTab from '../components/NotesTab';
import FilesTab from '../components/FilesTab';
import AnalyticsTab from '../components/AnalyticsTab';
import ShareReadmeTab from '../components/ShareReadmeTab';
import {
  fetchProjectById,
  addProjectMember,
  clearCurrentProject,
  clearProjectError,
} from '../store/slices/projectSlice';

export default function ProjectPage() {
  const { id } = useParams();
  const dispatch = useDispatch();
  const { user } = useSelector((state) => state.auth);
  const { current: project, loading, error } = useSelector((state) => state.projects);

  const [activeTab, setActiveTab] = useState('notes');
  const [memberEmail, setMemberEmail] = useState('');

  useEffect(() => {
    dispatch(fetchProjectById(id));
    return () => {
      dispatch(clearCurrentProject());
      dispatch(clearProjectError());
    };
  }, [id, dispatch]);

  const handleAddMember = async (e) => {
    e.preventDefault();
    if (!memberEmail.trim()) return;
    const res = await dispatch(addProjectMember({ projectId: id, email: memberEmail.trim() }));
    if (!res.error) setMemberEmail('');
  };

  if (loading && !project) {
    return <div className="container">Loading project...</div>;
  }

  if (!project) {
    return (
      <div className="container">
        {error && <div className="alert-error">{error}</div>}
        <Link to="/" className="btn btn-secondary">Back to Dashboard</Link>
      </div>
    );
  }

  const isOwner = project.owner?._id === user?._id;

  const tabs = [
    { id: 'notes', label: 'Markdown Notes', icon: FileText },
    { id: 'files', label: 'Files & Code', icon: FolderOpen },
    { id: 'analytics', label: 'Analytics', icon: BarChart3 },
    { id: 'share', label: 'README & Share', icon: Share2 },
  ];

  return (
    <div className="container">
      <Link to="/" style={{ display: 'inline-flex', alignItems: 'center', gap: '0.4rem', marginBottom: '1rem', fontSize: '0.9rem' }}>
        <ArrowLeft size={16} /> Back to Dashboard
      </Link>

      {error && <div className="alert-error">{error}</div>}

      <div className="card" style={{ marginBottom: '1.25rem' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: '1rem' }}>
          <div>
            <h1 style={{ fontSize: '1.6rem', marginBottom: '0.25rem' }}>{project.name}</h1>
            <p style={{ color: 'var(--text-muted)' }}>{project.description || 'No description'}</p>
            {project.scope && (
              <p style={{ fontSize: '0.85rem', color: 'var(--accent)', marginTop: '0.4rem' }}>
                Scope: {project.scope}
              </p>
            )}
          </div>

          <div style={{ minWidth: '260px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', fontSize: '0.85rem', color: 'var(--text-muted)', marginBottom: '0.4rem' }}>
              <Users size={15} />
              Team Members ({project.members?.length || 0})
            </div>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.4rem', marginBottom: '0.6rem' }}>
              {project.members?.map((m) => (
                <span
                  key={m._id}
                  style={{
                    fontSize: '0.8rem',
                    padding: '0.2rem 0.55rem',
                    background: 'var(--surface-2)',
                    border: '1px solid var(--border)',
                    borderRadius: '6px',
                  }}
                >
                  {m.name} {m._id === project.owner?._id ? '(Owner)' : ''}
                </span>
              ))}
            </div>

            {isOwner && (
              <form onSubmit={handleAddMember} style={{ display: 'flex', gap: '0.4rem' }}>
                <input
                  type="email"
                  className="input"
                  placeholder="Add member by email"
                  value={memberEmail}
                  onChange={(e) => setMemberEmail(e.target.value)}
                  style={{ padding: '0.4rem 0.6rem', fontSize: '0.85rem' }}
                  required
                />
                <button type="submit" className="btn btn-secondary" style={{ padding: '0.4rem 0.7rem' }}>
                  <UserPlus size={15} />
                </button>
              </form>
            )}
          </div>
        </div>
      </div>

      {/* Workspace Tabs */}
      <div style={{ display: 'flex', gap: '0.5rem', marginBottom: '1rem', flexWrap: 'wrap' }}>
        {tabs.map((tab) => {
          const Icon = tab.icon;
          const active = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`btn ${active ? 'btn-primary' : 'btn-secondary'}`}
            >
              <Icon size={16} />
              {tab.label}
            </button>
          );
        })}
      </div>

      <div className="card">
        {activeTab === 'notes' && <NotesTab projectId={id} />}
        {activeTab === 'files' && <FilesTab projectId={id} />}
        {activeTab === 'analytics' && <AnalyticsTab projectId={id} />}
        {activeTab === 'share' && <ShareReadmeTab project={project} isOwner={isOwner} />}
      </div>
    </div>
  );
}
