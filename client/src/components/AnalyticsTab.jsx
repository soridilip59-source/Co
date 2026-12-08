import { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { FileText, FolderOpen, Users } from 'lucide-react';
import { fetchProjectAnalytics } from '../store/slices/projectSlice';

export default function AnalyticsTab({ projectId }) {
  const dispatch = useDispatch();
  const { analytics } = useSelector((state) => state.projects);

  useEffect(() => {
    dispatch(fetchProjectAnalytics(projectId));
  }, [projectId, dispatch]);

  if (!analytics) {
    return <p style={{ color: 'var(--text-muted)' }}>Loading analytics...</p>;
  }

  const maxContrib = Math.max(
    1,
    ...analytics.memberStats.map((m) => m.totalContributions)
  );

  return (
    <div>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '1rem', marginBottom: '1.5rem' }}>
        <div className="card" style={{ background: 'var(--bg)' }}>
          <div style={{ color: 'var(--text-muted)', fontSize: '0.85rem', display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
            <FileText size={16} color="#6366f1" /> Total Notes
          </div>
          <div style={{ fontSize: '1.8rem', fontWeight: 700, marginTop: '0.25rem' }}>{analytics.totalNotes}</div>
        </div>
        <div className="card" style={{ background: 'var(--bg)' }}>
          <div style={{ color: 'var(--text-muted)', fontSize: '0.85rem', display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
            <FolderOpen size={16} color="#22d3ee" /> Total Files
          </div>
          <div style={{ fontSize: '1.8rem', fontWeight: 700, marginTop: '0.25rem' }}>{analytics.totalFiles}</div>
        </div>
        <div className="card" style={{ background: 'var(--bg)' }}>
          <div style={{ color: 'var(--text-muted)', fontSize: '0.85rem', display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
            <Users size={16} color="#10b981" /> Active Members
          </div>
          <div style={{ fontSize: '1.8rem', fontWeight: 700, marginTop: '0.25rem' }}>{analytics.memberStats.length}</div>
        </div>
      </div>

      <h3 style={{ marginBottom: '0.85rem', fontSize: '1.05rem' }}>Member Contributions</h3>
      <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
        {analytics.memberStats.map((m) => {
          const pct = Math.round((m.totalContributions / maxContrib) * 100);
          return (
            <div key={m.userId} style={{ padding: '0.85rem', background: 'var(--bg)', border: '1px solid var(--border)', borderRadius: '8px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.4rem', flexWrap: 'wrap', gap: '0.5rem' }}>
                <div>
                  <strong>{m.name}</strong>{' '}
                  <span style={{ color: 'var(--text-muted)', fontSize: '0.85rem' }}>({m.email})</span>
                </div>
                <div style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>
                  {m.notesCount} notes • {m.filesCount} files
                </div>
              </div>
              <div style={{ height: '8px', background: 'var(--surface-2)', borderRadius: '999px', overflow: 'hidden' }}>
                <div
                  style={{
                    width: `${pct}%`,
                    height: '100%',
                    background: 'linear-gradient(90deg, #6366f1, #22d3ee)',
                    borderRadius: '999px',
                  }}
                />
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
