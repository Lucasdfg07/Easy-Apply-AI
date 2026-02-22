import { useState, useCallback } from 'react';

interface SessionStatus {
  valid: boolean;
  expiresAt?: string;
}

export const useLinkedInAuth = () => {
  const [linkedinConnected, setLinkedinConnected] = useState(false);
  const [sessionStatus, setSessionStatus] = useState<SessionStatus | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string>('');

  const loginWithBrowser = useCallback(async (email: string, password: string) => {
    setLoading(true);
    setError('');

    try {
      const accessToken = localStorage.getItem('accessToken');

      const response = await fetch('/api/linkedin/login', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${accessToken}`,
        },
        body: JSON.stringify({ email, password }),
      });

      if (!response.ok) {
        const data = await response.json();
        throw new Error(data.error || 'LinkedIn login failed');
      }

      const data = await response.json();
      setLinkedinConnected(true);
      setSessionStatus({
        valid: true,
        expiresAt: data.expiresAt,
      });

      return data;
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Login failed';
      setError(message);
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  const checkSessionStatus = useCallback(async () => {
    try {
      const accessToken = localStorage.getItem('accessToken');

      const response = await fetch('/api/linkedin/session-status', {
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${accessToken}`,
        },
      });

      if (!response.ok) {
        throw new Error('Failed to check session status');
      }

      const data = await response.json();
      setSessionStatus(data.data);
      setLinkedinConnected(data.data.valid);

      return data.data;
    } catch (err) {
      setLinkedinConnected(false);
      setSessionStatus({ valid: false });
      console.error('Session check failed:', err);
      return { valid: false };
    }
  }, []);

  const logoutLinkedIn = useCallback(async () => {
    try {
      const accessToken = localStorage.getItem('accessToken');

      await fetch('/api/linkedin/logout', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${accessToken}`,
        },
      });

      setLinkedinConnected(false);
      setSessionStatus({ valid: false });
    } catch (err) {
      console.error('Logout failed:', err);
    }
  }, []);

  const refreshCookies = useCallback(async (email: string, password: string) => {
    setLoading(true);
    setError('');

    try {
      const accessToken = localStorage.getItem('accessToken');

      const response = await fetch('/api/linkedin/refresh-cookies', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${accessToken}`,
        },
        body: JSON.stringify({ email, password }),
      });

      if (!response.ok) {
        const data = await response.json();
        throw new Error(data.error || 'Cookie refresh failed');
      }

      const data = await response.json();
      setSessionStatus({
        valid: true,
        expiresAt: data.expiresAt,
      });

      return data;
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Refresh failed';
      setError(message);
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  return {
    linkedinConnected,
    sessionStatus,
    loading,
    error,
    loginWithBrowser,
    logoutLinkedIn,
    checkSessionStatus,
    refreshCookies,
  };
};
