import React, { useState, useRef } from 'react';
import { useResume } from '../hooks/useResume';
import './ResumeUpload.css';

export const ResumeUpload: React.FC = () => {
  const { resumes, uploadResume, deleteResume, loading, error } = useResume();
  const [dragActive, setDragActive] = useState(false);
  const [uploadError, setUploadError] = useState('');
  const [successMessage, setSuccessMessage] = useState('');
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === 'dragenter' || e.type === 'dragover') {
      setDragActive(true);
    } else if (e.type === 'dragleave') {
      setDragActive(false);
    }
  };

  const handleDrop = async (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);

    const files = e.dataTransfer.files;
    if (files && files.length > 0) {
      await handleFileUpload(files[0]);
    }
  };

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (files && files.length > 0) {
      handleFileUpload(files[0]);
    }
  };

  const handleFileUpload = async (file: File) => {
    setUploadError('');
    setSuccessMessage('');

    try {
      await uploadResume(file);
      setSuccessMessage('✓ Resume uploaded successfully!');
      setTimeout(() => setSuccessMessage(''), 3000);
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Upload failed';
      setUploadError(message);
    }
  };

  const handleDeleteClick = async (resumeId: string) => {
    if (window.confirm('Are you sure you want to delete this resume?')) {
      try {
        await deleteResume(resumeId);
        setSuccessMessage('✓ Resume deleted successfully!');
        setTimeout(() => setSuccessMessage(''), 3000);
      } catch (err) {
        const message = err instanceof Error ? err.message : 'Delete failed';
        setUploadError(message);
      }
    }
  };

  const primaryResume = resumes?.find(r => r.is_primary);

  return (
    <div className="resume-upload">
      <h2>Your Resume</h2>

      {error && <div className="error-message">{error}</div>}
      {uploadError && <div className="error-message">{uploadError}</div>}
      {successMessage && <div className="success-message">{successMessage}</div>}

      {!primaryResume ? (
        <div className="upload-section">
          <div
            className={`drop-zone ${dragActive ? 'active' : ''}`}
            onDragEnter={handleDrag}
            onDragLeave={handleDrag}
            onDragOver={handleDrag}
            onDrop={handleDrop}
            onClick={() => fileInputRef.current?.click()}
          >
            <div className="drop-icon">📄</div>
            <p className="drop-text">Drag your resume here or click to browse</p>
            <p className="drop-subtext">PDF, DOCX, or TXT (max 5MB)</p>
          </div>

          <input
            ref={fileInputRef}
            type="file"
            accept=".pdf,.docx,.txt,application/pdf,application/vnd.openxmlformats-officedocument.wordprocessingml.document,text/plain"
            onChange={handleFileSelect}
            disabled={loading}
            style={{ display: 'none' }}
          />
        </div>
      ) : (
        <div className="resume-section">
          <div className="resume-card">
            <div className="resume-header">
              <div className="resume-icon">📄</div>
              <div className="resume-info">
                <h3>{primaryResume.filename}</h3>
                <p className="resume-meta">
                  {(primaryResume.file_size / 1024).toFixed(1)} KB
                  {primaryResume.uploaded_at && (
                    <span>
                      {' '} • Uploaded {new Date(primaryResume.uploaded_at).toLocaleDateString()}
                    </span>
                  )}
                </p>
              </div>
            </div>

            <div className="resume-actions">
              <button
                className="btn-secondary"
                onClick={() => fileInputRef.current?.click()}
                disabled={loading}
              >
                Replace
              </button>
              <button
                className="btn-danger"
                onClick={() => handleDeleteClick(primaryResume.id)}
                disabled={loading}
              >
                Delete
              </button>
            </div>
          </div>

          <input
            ref={fileInputRef}
            type="file"
            accept=".pdf,.docx,.txt"
            onChange={handleFileSelect}
            disabled={loading}
            style={{ display: 'none' }}
          />
        </div>
      )}

      {loading && (
        <div className="loading-message">
          <span className="spinner"></span> Uploading resume...
        </div>
      )}
    </div>
  );
};
