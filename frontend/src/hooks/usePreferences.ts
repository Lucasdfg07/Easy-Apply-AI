import { useState, useCallback, useEffect } from 'react';

interface Preferences {
  id: string;
  user_id: string;
  job_titles: string[];
  locations: string[];
  min_salary?: number;
  max_salary?: number;
  experience_level?: string;
  employment_type: string[];
  auto_apply_enabled: boolean;
  auto_apply_frequency: string;
  ai_score_threshold: number;
}

export const usePreferences = () => {
  const [preferences, setPreferences] = useState<Preferences | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string>('');

  // Fetch preferences on mount
  useEffect(() => {
    fetchPreferences();
  }, []);

  const fetchPreferences = useCallback(async () => {
    try {
      setLoading(true);
      setError('');

      const accessToken = localStorage.getItem('accessToken');
      const response = await fetch('/api/preferences', {
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${accessToken}`,
        },
      });

      if (!response.ok) {
        if (response.status === 404) {
          // No preferences yet
          setPreferences(null);
          return;
        }
        throw new Error('Failed to fetch preferences');
      }

      const data = await response.json();
      setPreferences(data.data);
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Error loading preferences';
      setError(message);
    } finally {
      setLoading(false);
    }
  }, []);

  const updatePreferences = useCallback(async (data: any) => {
    try {
      setLoading(true);
      setError('');

      const accessToken = localStorage.getItem('accessToken');
      const response = await fetch('/api/preferences', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${accessToken}`,
        },
        body: JSON.stringify(data),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Failed to update preferences');
      }

      const result = await response.json();
      setPreferences(result.data);
      return result.data;
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Error updating preferences';
      setError(message);
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  const validatePreferences = useCallback(async (data: any) => {
    try {
      const response = await fetch('/api/preferences/validate', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(data),
      });

      const result = await response.json();
      return result.data;
    } catch (err) {
      console.error('Validation request failed:', err);
      throw err;
    }
  }, []);

  return {
    preferences,
    loading,
    error,
    fetchPreferences,
    updatePreferences,
    validatePreferences,
  };
};
