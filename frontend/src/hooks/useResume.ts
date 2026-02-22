import { useState, useCallback, useEffect } from 'react';

interface Resume {
  id: string;
  filename: string;
  file_url: string;
  text_content?: string;
  file_size: number;
  is_primary: boolean;
  uploaded_at: string;
}

export const useResume = () => {
  const [resumes, setResumes] = useState<Resume[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string>('');

  // Fetch resumes on mount
  useEffect(() => {
    fetchResumes();
  }, []);

  const fetchResumes = useCallback(async () => {
    try {
      setLoading(true);
      setError('');

      const accessToken = localStorage.getItem('accessToken');
      const response = await fetch('/api/resumes', {
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${accessToken}`,
        },
      });

      if (!response.ok) {
        throw new Error('Failed to fetch resumes');
      }

      const data = await response.json();
      setResumes(data.data || []);
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Error loading resumes';
      setError(message);
    } finally {
      setLoading(false);
    }
  }, []);

  const uploadResume = useCallback(async (file: File) => {
    try {
      setLoading(true);
      setError('');

      const formData = new FormData();
      formData.append('file', file);

      const accessToken = localStorage.getItem('accessToken');
      const response = await fetch('/api/resumes/upload', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${accessToken}`,
        },
        body: formData,
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Failed to upload resume');
      }

      const data = await response.json();
      setResumes([data.data, ...resumes]);
      return data.data;
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Error uploading resume';
      setError(message);
      throw err;
    } finally {
      setLoading(false);
    }
  }, [resumes]);

  const deleteResume = useCallback(async (resumeId: string) => {
    try {
      setLoading(true);
      setError('');

      const accessToken = localStorage.getItem('accessToken');
      const response = await fetch(`/api/resumes/${resumeId}`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${accessToken}`,
        },
      });

      if (!response.ok) {
        throw new Error('Failed to delete resume');
      }

      setResumes(resumes.filter(r => r.id !== resumeId));
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Error deleting resume';
      setError(message);
      throw err;
    } finally {
      setLoading(false);
    }
  }, [resumes]);

  const getResumePreview = useCallback(async (resumeId: string) => {
    try {
      const accessToken = localStorage.getItem('accessToken');
      const response = await fetch(`/api/resumes/${resumeId}/preview`, {
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${accessToken}`,
        },
      });

      if (!response.ok) {
        throw new Error('Failed to fetch preview');
      }

      const data = await response.json();
      return data.data;
    } catch (err) {
      console.error('Error getting preview:', err);
      throw err;
    }
  }, []);

  return {
    resumes,
    loading,
    error,
    fetchResumes,
    uploadResume,
    deleteResume,
    getResumePreview,
  };
};
