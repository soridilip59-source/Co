import { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { marked } from 'marked';
import { Globe, Lock, Sparkles, Save, Copy, ExternalLink } from 'lucide-react';
import { toggleProjectShare, updateProjectReadme } from '../store/slices/projectSlice';
import { generateReadmeWithGemini, clearGeminiResult } from '../store/slices/geminiSlice';
import { fetchNotes } from '../store/slices/noteSlice';
import { fetchFiles } from '../store/slices/fileSlice';

export default function ShareReadmeTab({ project, isOwner }) {
  const dispatch = useDispatch();
  const notes = useSelector((state) => state.notes.list);
  const files = useSelector((state) => state.files.list);
  const { result: aiResult, mode: aiMode, loading: aiLoading, error: aiError } = useSelector((state) => state.gemini);

  const [readme, setReadme] = useState(project.readme || '');
  const [copied, setCopied] = useState(false);
  const [savedMsg, setSavedMsg] = useState('');

  useEffect(() => {
    setReadme(project.readme || '');
  }, [project.readme]);

  useEffect(() => {
    dispatch(fetchNotes(project._id));
    dispatch(fetchFiles(project._id));
    return () => dispatch(clearGeminiResult());
  }, [project._id, dispatch]);

  useEffect(() => {
    if (aiResult && aiMode === 'readme') {
      setReadme(aiResult);
    }
  }, [aiResult, aiMode]);

  const shareUrl = `${window.location.origin}/share/${project.shareId}`;

  const handleCopy = () => {
    navigator.clipboard.writeText(shareUrl);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleGenerateReadme = () => {
    const notesSummary = notes.map((n) => n.title).join(', ');
    const filesSummary = files.map((f) => f.originalName).join(', ');
    dispatch(
      generateReadmeWithGemini({
        projectName: project.name,
        description: project.description,
        scope: project.scope,
        notesSummary,
        filesSummary,
      })
    );
  };

  const handleSaveReadme = async () => {
    const res = await dispatch(updateProjectReadme({ projectId: project._id, readme }));
    if (!res.error) {
      setSavedMsg('README saved!');
      setTimeout(() => setSavedMsg(''), 2500);
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
      {/* Public Share Settings */}
      <div style={{ padding: '1rem', background: 'var(--bg)', border: '1px solid var(--border)', borderRadius: '8px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem' }}>
          <div>
            <h3 style={{ display: 'flex', alignItems: 'center', gap: '0.45rem', fontSize: '1.05rem' }}>
              {project.isPublic ? <Globe size={18} color="#10b981" /> : <Lock size={18} color="#94a3b8" />}
              Public Shareable Page ({project.isPublic ? 'Enabled' : 'Private'})
            </h3>
            <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem', marginTop: '0.2rem' }}>
              Anyone with the unique link can view this project&apos;s README and notes in read-only mode.
            </p>
          </div>
          {isOwner && (
            <button
              className={`btn ${project.isPublic ? 'btn-danger' : 'btn-primary'}`}
              onClick={() => dispatch(toggleProjectShare(project._id))}
            >
              {project.isPublic ? 'Make Private' : 'Enable Public Link'}
            </button>
          )}
        </div>

        {project.isPublic && (
          <div style={{ display: 'flex', gap: '0.5rem', marginTop: '0.85rem', alignItems: 'center', flexWrap: 'wrap' }}>
            <input type="text" className="input" value={shareUrl} readOnly style={{ flex: 1, minWidth: '220px' }} />
            <button className="btn btn-secondary" onClick={handleCopy}>
              <Copy size={15} /> {copied ? 'Copied!' : 'Copy'}
            </button>
            <a href={shareUrl} target="_blank" rel="noreferrer" className="btn btn-secondary" style={{ textDecoration: 'none' }}>
              <ExternalLink size={15} /> Open
            </a>
          </div>
        )}
      </div>

      {/* Gemini README Generator */}
      <div>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.75rem', flexWrap: 'wrap', gap: '0.5rem' }}>
          <h3 style={{ fontSize: '1.05rem' }}>Project README.md</h3>
          <div style={{ display: 'flex', gap: '0.5rem' }}>
            <button className="btn btn-ai" disabled={aiLoading} onClick={handleGenerateReadme}>
              <Sparkles size={15} /> {aiLoading ? 'Generating...' : 'Generate README with Gemini'}
            </button>
            <button className="btn btn-primary" onClick={handleSaveReadme}>
              <Save size={15} /> Save README
            </button>
          </div>
        </div>

        {aiError && <div className="alert-error">{aiError}</div>}
        {savedMsg && <div style={{ color: 'var(--success)', marginBottom: '0.5rem', fontSize: '0.9rem' }}>{savedMsg}</div>}

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
          <textarea
            className="textarea"
            rows={14}
            value={readme}
            onChange={(e) => setReadme(e.target.value)}
            placeholder="# Project README..."
            style={{ fontFamily: 'JetBrains Mono, monospace', fontSize: '0.85rem' }}
          />
          <div
            className="markdown-body"
            style={{
              padding: '1rem',
              background: 'var(--bg)',
              border: '1px solid var(--border)',
              borderRadius: '8px',
              maxHeight: '360px',
              overflowY: 'auto',
            }}
            dangerouslySetInnerHTML={{ __html: marked.parse(readme || '*No README content yet.*') }}
          />
        </div>
      </div>
    </div>
  );
}
