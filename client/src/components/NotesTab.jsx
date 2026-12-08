import { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { marked } from 'marked';
import { Plus, Save, Trash2, Sparkles, Eye, Edit3, X } from 'lucide-react';
import { fetchNotes, createNote, updateNote, deleteNote, clearNotes } from '../store/slices/noteSlice';
import { explainWithGemini, clearGeminiResult } from '../store/slices/geminiSlice';

export default function NotesTab({ projectId }) {
  const dispatch = useDispatch();
  const { list: notes, loading, error } = useSelector((state) => state.notes);
  const { result: aiResult, mode: aiMode, loading: aiLoading, error: aiError } = useSelector((state) => state.gemini);

  const [selectedId, setSelectedId] = useState(null);
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [previewMode, setPreviewMode] = useState(false);

  useEffect(() => {
    dispatch(fetchNotes(projectId));
    return () => {
      dispatch(clearNotes());
      dispatch(clearGeminiResult());
    };
  }, [projectId, dispatch]);

  const handleSelectNote = (note) => {
    setSelectedId(note._id);
    setTitle(note.title);
    setContent(note.content);
    setPreviewMode(false);
    dispatch(clearGeminiResult());
  };

  const handleNewNote = () => {
    setSelectedId(null);
    setTitle('');
    setContent('# New Note\n\nWrite your markdown here...');
    setPreviewMode(false);
    dispatch(clearGeminiResult());
  };

  const handleSave = async (e) => {
    e.preventDefault();
    if (!title.trim() || !content.trim()) return;

    if (selectedId) {
      await dispatch(updateNote({ noteId: selectedId, title, content }));
    } else {
      const res = await dispatch(createNote({ projectId, title, content }));
      if (!res.error && res.payload) {
        setSelectedId(res.payload._id);
      }
    }
  };

  const handleDelete = async (noteId) => {
    await dispatch(deleteNote(noteId));
    if (selectedId === noteId) {
      setSelectedId(null);
      setTitle('');
      setContent('');
    }
  };

  return (
    <div style={{ display: 'grid', gridTemplateColumns: '250px 1fr', gap: '1.25rem' }}>
      {/* Notes Sidebar */}
      <div style={{ borderRight: '1px solid var(--border)', paddingRight: '1rem' }}>
        <button className="btn btn-primary" style={{ width: '100%', justifyContent: 'center', marginBottom: '0.85rem' }} onClick={handleNewNote}>
          <Plus size={16} /> New Note
        </button>

        {loading && notes.length === 0 ? (
          <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem' }}>Loading notes...</p>
        ) : notes.length === 0 ? (
          <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem' }}>No notes yet.</p>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.4rem' }}>
            {notes.map((note) => (
              <div
                key={note._id}
                onClick={() => handleSelectNote(note)}
                style={{
                  padding: '0.6rem 0.75rem',
                  borderRadius: '8px',
                  cursor: 'pointer',
                  background: selectedId === note._id ? 'var(--surface-2)' : 'transparent',
                  border: selectedId === note._id ? '1px solid var(--primary)' : '1px solid transparent',
                }}
              >
                <div style={{ fontWeight: 500, fontSize: '0.9rem' }}>{note.title}</div>
                <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                  by {note.author?.name || 'Member'}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Editor & AI Panel */}
      <div>
        {error && <div className="alert-error">{error}</div>}
        {aiError && <div className="alert-error">{aiError}</div>}

        <form onSubmit={handleSave}>
          <div style={{ display: 'flex', gap: '0.5rem', marginBottom: '0.75rem', flexWrap: 'wrap', alignItems: 'center' }}>
            <input
              type="text"
              className="input"
              style={{ flex: 1, minWidth: '200px' }}
              placeholder="Note title..."
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              required
            />
            <button type="button" className="btn btn-secondary" onClick={() => setPreviewMode((v) => !v)}>
              {previewMode ? <><Edit3 size={15} /> Edit</> : <><Eye size={15} /> Preview</>}
            </button>
            <button type="submit" className="btn btn-primary">
              <Save size={15} /> Save
            </button>
            {selectedId && (
              <button type="button" className="btn btn-danger" onClick={() => handleDelete(selectedId)}>
                <Trash2 size={15} />
              </button>
            )}
          </div>

          {previewMode ? (
            <div
              className="markdown-body"
              style={{
                minHeight: '260px',
                padding: '1rem',
                background: 'var(--bg)',
                border: '1px solid var(--border)',
                borderRadius: '8px',
              }}
              dangerouslySetInnerHTML={{ __html: marked.parse(content || '') }}
            />
          ) : (
            <textarea
              className="textarea"
              rows={12}
              value={content}
              onChange={(e) => setContent(e.target.value)}
              placeholder="Write your note in Markdown..."
              style={{ fontFamily: 'JetBrains Mono, monospace', fontSize: '0.9rem' }}
              required
            />
          )}
        </form>

        {/* Gemini AI Actions */}
        <div style={{ display: 'flex', gap: '0.6rem', marginTop: '0.85rem', flexWrap: 'wrap' }}>
          <button
            type="button"
            className="btn btn-ai"
            disabled={aiLoading || !content.trim()}
            onClick={() => dispatch(explainWithGemini({ text: content, type: 'note' }))}
          >
            <Sparkles size={15} />
            {aiLoading ? 'Thinking...' : 'Explain this note content'}
          </button>
          <button
            type="button"
            className="btn btn-ai"
            disabled={aiLoading || !content.trim()}
            onClick={() => dispatch(explainWithGemini({ text: content, type: 'suggest' }))}
          >
            <Sparkles size={15} />
            {aiLoading ? 'Thinking...' : 'Suggest improvements'}
          </button>
        </div>

        {/* Gemini AI Result */}
        {aiResult && (
          <div
            style={{
              marginTop: '1rem',
              padding: '1rem',
              background: 'var(--surface-2)',
              border: '1px solid var(--primary)',
              borderRadius: '8px',
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.5rem' }}>
              <strong style={{ color: 'var(--accent)', display: 'inline-flex', alignItems: 'center', gap: '0.4rem' }}>
                <Sparkles size={15} />
                Gemini AI ({aiMode === 'suggest' ? 'Suggested Improvements' : 'Explanation'})
              </strong>
              <button className="btn btn-secondary" style={{ padding: '0.25rem 0.5rem' }} onClick={() => dispatch(clearGeminiResult())}>
                <X size={14} />
              </button>
            </div>
            <div className="markdown-body" dangerouslySetInnerHTML={{ __html: marked.parse(aiResult) }} />
          </div>
        )}
      </div>
    </div>
  );
}
