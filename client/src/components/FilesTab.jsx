import { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { marked } from 'marked';
import { Upload, Eye, Trash2, Sparkles, FileCode, X } from 'lucide-react';
import { fetchFiles, uploadFile, previewFile, deleteFile, clearFiles, clearPreview } from '../store/slices/fileSlice';
import { explainWithGemini, generateDocsWithGemini, clearGeminiResult } from '../store/slices/geminiSlice';

export default function FilesTab({ projectId }) {
  const dispatch = useDispatch();
  const { list: files, preview, loading, error } = useSelector((state) => state.files);
  const { result: aiResult, mode: aiMode, loading: aiLoading, error: aiError } = useSelector((state) => state.gemini);

  const [selectedFile, setSelectedFile] = useState(null);

  useEffect(() => {
    dispatch(fetchFiles(projectId));
    return () => {
      dispatch(clearFiles());
      dispatch(clearGeminiResult());
    };
  }, [projectId, dispatch]);

  const handleUpload = async (e) => {
    e.preventDefault();
    if (!selectedFile) return;
    const res = await dispatch(uploadFile({ projectId, file: selectedFile }));
    if (!res.error) {
      setSelectedFile(null);
      e.target.reset();
    }
  };

  const handlePreview = (fileDoc) => {
    dispatch(clearGeminiResult());
    dispatch(previewFile(fileDoc));
  };

  return (
    <div>
      {error && <div className="alert-error">{error}</div>}
      {aiError && <div className="alert-error">{aiError}</div>}

      {/* Upload Form */}
      <form
        onSubmit={handleUpload}
        style={{
          display: 'flex',
          gap: '0.75rem',
          alignItems: 'center',
          flexWrap: 'wrap',
          marginBottom: '1.25rem',
          paddingBottom: '1rem',
          borderBottom: '1px solid var(--border)',
        }}
      >
        <input
          type="file"
          className="input"
          style={{ flex: 1, minWidth: '220px' }}
          onChange={(e) => setSelectedFile(e.target.files[0] || null)}
          required
        />
        <button type="submit" className="btn btn-primary" disabled={!selectedFile}>
          <Upload size={16} /> Upload File
        </button>
      </form>

      <div style={{ display: 'grid', gridTemplateColumns: preview ? '320px 1fr' : '1fr', gap: '1.25rem' }}>
        {/* File List */}
        <div>
          {loading && files.length === 0 ? (
            <p style={{ color: 'var(--text-muted)' }}>Loading files...</p>
          ) : files.length === 0 ? (
            <p style={{ color: 'var(--text-muted)' }}>No files uploaded yet. Upload a `.js`, `.py`, or image file!</p>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.6rem' }}>
              {files.map((file) => (
                <div
                  key={file._id}
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    padding: '0.75rem',
                    background: 'var(--bg)',
                    border: '1px solid var(--border)',
                    borderRadius: '8px',
                    gap: '0.5rem',
                  }}
                >
                  <div style={{ minWidth: 0 }}>
                    <div style={{ fontWeight: 500, fontSize: '0.9rem', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                      <FileCode size={14} style={{ marginRight: '0.35rem', verticalAlign: 'middle' }} />
                      {file.originalName}
                    </div>
                    <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                      {(file.size / 1024).toFixed(1)} KB • by {file.uploadedBy?.name || 'Member'}
                    </div>
                  </div>
                  <div style={{ display: 'flex', gap: '0.4rem' }}>
                    <button className="btn btn-secondary" style={{ padding: '0.35rem 0.6rem' }} onClick={() => handlePreview(file)}>
                      <Eye size={14} /> Preview
                    </button>
                    <button className="btn btn-danger" style={{ padding: '0.35rem 0.55rem' }} onClick={() => dispatch(deleteFile(file._id))}>
                      <Trash2 size={14} />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* File Preview & Gemini Code Explain */}
        {preview && (
          <div style={{ background: 'var(--bg)', border: '1px solid var(--border)', borderRadius: '8px', padding: '1rem' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.75rem' }}>
              <strong>{preview.originalName}</strong>
              <button className="btn btn-secondary" style={{ padding: '0.25rem 0.5rem' }} onClick={() => dispatch(clearPreview())}>
                <X size={14} />
              </button>
            </div>

            {preview.type === 'image' ? (
              <img src={preview.url} alt={preview.originalName} style={{ maxWidth: '100%', borderRadius: '6px' }} />
            ) : preview.type === 'text' ? (
              <>
                <pre
                  style={{
                    maxHeight: '320px',
                    overflow: 'auto',
                    padding: '0.85rem',
                    background: 'var(--surface)',
                    border: '1px solid var(--border)',
                    borderRadius: '6px',
                    fontSize: '0.85rem',
                  }}
                >
                  <code>{preview.content}</code>
                </pre>

                <div style={{ display: 'flex', gap: '0.6rem', marginTop: '0.85rem', flexWrap: 'wrap' }}>
                  <button
                    className="btn btn-ai"
                    disabled={aiLoading}
                    onClick={() => dispatch(explainWithGemini({ text: preview.content, type: 'code' }))}
                  >
                    <Sparkles size={15} />
                    {aiLoading ? 'Analyzing...' : 'Explain this code'}
                  </button>
                  <button
                    className="btn btn-ai"
                    disabled={aiLoading}
                    onClick={() => dispatch(generateDocsWithGemini({ code: preview.content, filename: preview.originalName }))}
                  >
                    <Sparkles size={15} />
                    {aiLoading ? 'Generating...' : 'Generate Docs'}
                  </button>
                </div>
              </>
            ) : (
              <p style={{ color: 'var(--text-muted)' }}>{preview.message}</p>
            )}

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
                <strong style={{ color: 'var(--accent)', display: 'inline-flex', alignItems: 'center', gap: '0.4rem', marginBottom: '0.5rem' }}>
                  <Sparkles size={15} />
                  Gemini AI ({aiMode === 'docs' ? 'Auto-Generated Docs' : 'Code Explanation'})
                </strong>
                <div className="markdown-body" dangerouslySetInnerHTML={{ __html: marked.parse(aiResult) }} />
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
