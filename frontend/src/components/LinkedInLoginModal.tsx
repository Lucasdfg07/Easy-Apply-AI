import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import { useLinkedInAuth } from '../hooks/useLinkedInAuth';
import './LinkedInLoginModal.css';

interface LoginFormData {
  email: string;
  password: string;
}

interface Props {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
}

export const LinkedInLoginModal: React.FC<Props> = ({ isOpen, onClose, onSuccess }) => {
  const { loginWithBrowser } = useLinkedInAuth();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string>('');
  const [needs2FA, setNeeds2FA] = useState(false);
  const { register, handleSubmit, formState: { errors } } = useForm<LoginFormData>();

  const onSubmit = async (data: LoginFormData) => {
    setLoading(true);
    setError('');
    setNeeds2FA(false);

    try {
      await loginWithBrowser(data.email, data.password);
      onSuccess();
      onClose();
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Login failed';

      if (message.includes('2FA')) {
        setNeeds2FA(true);
        setError('Two-factor authentication is enabled on your LinkedIn account. Please log in manually.');
      } else {
        setError(message);
      }
    } finally {
      setLoading(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h2>Connect LinkedIn Account</h2>
          <button className="close-btn" onClick={onClose}>✕</button>
        </div>

        {needs2FA && (
          <div className="info-message">
            <p>⚠️ Two-factor authentication detected</p>
            <p>Please ensure you can access your authenticator app before proceeding.</p>
          </div>
        )}

        {error && <div className="error-message">{error}</div>}

        <form onSubmit={handleSubmit(onSubmit)} className="linkedin-login-form">
          <p className="form-description">
            We need your LinkedIn credentials to automatically apply to jobs on your behalf. Your credentials are encrypted and never stored.
          </p>

          <div className="form-group">
            <label>LinkedIn Email</label>
            <input
              {...register('email', {
                required: 'Email is required',
                pattern: {
                  value: /^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i,
                  message: 'Invalid email address',
                },
              })}
              placeholder="your@email.com"
              type="email"
              autoComplete="email"
              disabled={loading}
            />
            {errors.email && <span className="error">{errors.email.message}</span>}
          </div>

          <div className="form-group">
            <label>LinkedIn Password</label>
            <input
              {...register('password', {
                required: 'Password is required',
              })}
              placeholder="••••••••"
              type="password"
              autoComplete="current-password"
              disabled={loading}
            />
            {errors.password && <span className="error">{errors.password.message}</span>}
            <small>Your password is never stored. It's only used to log in.</small>
          </div>

          <div className="form-actions">
            <button
              type="button"
              className="btn-secondary"
              onClick={onClose}
              disabled={loading}
            >
              Cancel
            </button>
            <button
              type="submit"
              className="btn-primary"
              disabled={loading}
            >
              {loading ? (
                <>
                  <span className="spinner"></span>
                  Connecting...
                </>
              ) : (
                'Connect LinkedIn'
              )}
            </button>
          </div>

          <div className="security-notice">
            <p>🔒 <strong>Security:</strong> Your credentials are encrypted and deleted immediately after login. Only your session cookies are stored.</p>
          </div>
        </form>
      </div>
    </div>
  );
};
