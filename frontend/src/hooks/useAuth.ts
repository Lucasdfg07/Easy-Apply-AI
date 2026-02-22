import { useState, useCallback } from 'react';

interface User {
  userId: string;
  email: string;
}

export const useAuth = () => {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string>('');

  const login = useCallback(async (email: string, password: string) => {
    setLoading(true);
    setError('');

    try {
      const response = await fetch('http://localhost:5000/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ email, password }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Login failed');
      }

      const data = await response.json();

      if (!data.data || !data.data.userId) {
        throw new Error('Invalid response from server');
      }

      setUser({ userId: data.data.userId, email: data.data.email });

      // Store token
      localStorage.setItem('accessToken', data.data.accessToken);

      return data;
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Login failed';
      setError(message);
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  const logout = useCallback(async () => {
    try {
      await fetch('http://localhost:5000/auth/logout', {
        method: 'POST',
        credentials: 'include',
      });
      setUser(null);
      localStorage.removeItem('accessToken');
    } catch (err) {
      console.error('Logout failed:', err);
    }
  }, []);

  const refreshToken = useCallback(async () => {
    try {
      const response = await fetch('http://localhost:5000/auth/refresh-token', {
        method: 'POST',
        credentials: 'include',
      });

      if (!response.ok) {
        throw new Error('Token refresh failed');
      }

      const data = await response.json();
      localStorage.setItem('accessToken', data.data.accessToken);

      return data;
    } catch (err) {
      setError('Session expired. Please login again.');
      setUser(null);
      localStorage.removeItem('accessToken');
      throw err;
    }
  }, []);

  const getAccessToken = useCallback(() => {
    return localStorage.getItem('accessToken');
  }, []);

  return {
    user,
    loading,
    error,
    login,
    logout,
    refreshToken,
    getAccessToken,
    isAuthenticated: !!user,
  };
};
