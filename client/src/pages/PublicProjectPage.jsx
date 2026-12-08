import { useEffect } from 'react';
import { useParams } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { marked } from 'marked';
import { Globe, User } from 'lucide-react';
import { fetchPublicProject } from '../store/slices/projectSlice';

export default function PublicProjectPage() {
  const { shareId } = useParams();
  const dispatch = useDispatch();
  const { publicData, loading, error } = useSelector((state) => state.projects);

  useEffect(() => {
    dispatch(fetchPublicProject(shareId));
  }, [shareId, dispatch]);

  if (loading) return <div className="container">Loading public project...</div>;
  if (error || !publicData) {
    return (
      <div className="container">
        <div className="alert-error">{error || 'Project not found or not shared publicly.'}</div>
      </div>
    );
  }

  const { project, notes } = publicData;

  return (
    <div className="container">
      <div className="card" style={{ marginBottom: '1.5rem' }}>
        <div style={{ display: 'inline-flex', alignItems: 'center', gap: '0.4rem', fontSize: '0.8rem', color: 'var(--success)', marginBottom: '0.4rem' }}>
          <Globe size={14} /> Public Read-Only Project
        </div>
        <h1 style={{ fontSize: '1.8rem' }}>{project.name}</h1>
        <p style={{ color: 'var(--text-muted)', marginTop: '0.25rem' }}>{project.description}</p>
        {project.scope && <p style={{ color: 'var(--accent)', fontSize: '0.9rem', marginTop: '0.35rem' }}>Scope: {project.scope}</p>}
        <div style={{ display: 'inline-flex', alignItems: 'center', gap: '0.4rem', fontSize: '0.85rem', color: 'var(--text-muted)', marginTop: '0.75rem' }}>
          <User size={14} /> Owner: {project.owner?.name}
        </div>
      </div>

      {project.readme && (
        <div className="card" style={{ marginBottom: '1.5rem' }}>
          <h2 style={{ marginBottom: '0.75rem', fontSize: '1.2rem' }}>README.md</h2>
          <div className="markdown-body" dangerouslySetInnerHTML={{ __html: marked.parse(project.readme) }} />
        </div>
      )}

      <div className="card">
        <h2 style={{ marginBottom: '1rem', fontSize: '1.2rem' }}>Project Notes ({notes.length})</h2>
        {notes.length === 0 ? (
          <p style={{ color: 'var(--text-muted)' }}>No notes published.</p>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            {notes.map((note) => (
              <div key={note._id} style={{ padding: '1rem', background: 'var(--bg)', border: '1px solid var(--border)', borderRadius: '8px' }}>
                <h3 style={{ marginBottom: '0.25rem' }}>{note.title}</h3>
                <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginBottom: '0.6rem' }}>
                  by {note.author?.name || 'Member'}
                </div>
                <div className="markdown-body" dangerouslySetInnerHTML={{ __html: marked.parse(note.content) }} />
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
