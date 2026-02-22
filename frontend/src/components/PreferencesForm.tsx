import React, { useEffect, useState } from 'react';
import { useForm, Controller } from 'react-hook-form';
import { usePreferences } from '../hooks/usePreferences';
import './PreferencesForm.css';

interface PreferencesFormData {
  job_titles: string[];
  locations: string[];
  min_salary: number | null;
  max_salary: number | null;
  experience_level: string;
  employment_type: string[];
  companies_exclude: string[];
  companies_only: string[];
  keywords_exclude: string[];
  auto_apply_enabled: boolean;
  auto_apply_frequency: string;
  ai_score_threshold: number;
}

export const PreferencesForm: React.FC = () => {
  const { preferences, updatePreferences, loading, error } = usePreferences();
  const [successMessage, setSuccessMessage] = useState('');
  const [jobTitleInput, setJobTitleInput] = useState('');

  const { register, control, watch, setValue, handleSubmit, formState: { errors }, reset } = useForm<PreferencesFormData>({
    defaultValues: {
      job_titles: [],
      locations: [],
      experience_level: 'mid',
      employment_type: ['full-time'],
      auto_apply_frequency: 'daily',
      ai_score_threshold: 70,
    },
  });

  // Load preferences on mount
  useEffect(() => {
    if (preferences) {
      reset(preferences);
    }
  }, [preferences, reset]);

  const job_titles = watch('job_titles');
  const employment_type = watch('employment_type');

  const addJobTitle = (title: string) => {
    if (title.trim() && !job_titles.includes(title.trim())) {
      setValue('job_titles', [...job_titles, title.trim()]);
      setJobTitleInput('');
    }
  };

  const removeJobTitle = (title: string) => {
    setValue('job_titles', job_titles.filter(t => t !== title));
  };

  const toggleEmploymentType = (type: string) => {
    const updated = employment_type.includes(type)
      ? employment_type.filter(t => t !== type)
      : [...employment_type, type];
    setValue('employment_type', updated);
  };

  const onSubmit = async (data: PreferencesFormData) => {
    try {
      setSuccessMessage('');
      await updatePreferences(data);
      setSuccessMessage('✓ Preferences saved successfully!');
      setTimeout(() => setSuccessMessage(''), 3000);
    } catch (err) {
      console.error('Failed to save preferences:', err);
    }
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="preferences-form">
      <h2>Job Search Preferences</h2>

      {error && <div className="error-message">{error}</div>}
      {successMessage && <div className="success-message">{successMessage}</div>}

      {/* Job Titles */}
      <div className="form-section">
        <h3>Job Titles</h3>
        <p className="section-description">What job titles are you interested in?</p>

        <div className="job-titles-input">
          <input
            type="text"
            placeholder="e.g., Senior Software Engineer"
            value={jobTitleInput}
            onChange={(e) => setJobTitleInput(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') {
                e.preventDefault();
                addJobTitle(jobTitleInput);
              }
            }}
          />
          <button
            type="button"
            onClick={() => addJobTitle(jobTitleInput)}
            className="btn-add"
          >
            Add
          </button>
        </div>

        <div className="job-titles-list">
          {job_titles.map((title) => (
            <div key={title} className="tag">
              {title}
              <button
                type="button"
                onClick={() => removeJobTitle(title)}
                className="tag-remove"
              >
                ✕
              </button>
            </div>
          ))}
        </div>

        {errors.job_titles && <span className="error">{errors.job_titles.message}</span>}
      </div>

      {/* Locations */}
      <div className="form-section">
        <h3>Locations</h3>
        <p className="section-description">Where do you want to work? (optional)</p>

        <input
          {...register('locations')}
          type="text"
          placeholder="e.g., San Francisco, CA"
          className="form-input"
        />
      </div>

      {/* Salary Range */}
      <div className="form-section">
        <h3>Salary Range (optional)</h3>

        <div className="salary-inputs">
          <div>
            <label>Minimum</label>
            <input
              {...register('min_salary', { valueAsNumber: true })}
              type="number"
              placeholder="100000"
              className="form-input"
            />
          </div>
          <div>
            <label>Maximum</label>
            <input
              {...register('max_salary', { valueAsNumber: true })}
              type="number"
              placeholder="200000"
              className="form-input"
            />
          </div>
        </div>
      </div>

      {/* Experience Level */}
      <div className="form-section">
        <h3>Experience Level</h3>

        <select
          {...register('experience_level')}
          className="form-input"
        >
          <option value="entry">Entry Level</option>
          <option value="mid">Mid Level</option>
          <option value="senior">Senior</option>
          <option value="director">Director/Manager</option>
        </select>
      </div>

      {/* Employment Type */}
      <div className="form-section">
        <h3>Employment Type</h3>

        <div className="checkboxes">
          {['full-time', 'contract', 'freelance'].map((type) => (
            <label key={type} className="checkbox-label">
              <input
                type="checkbox"
                checked={employment_type.includes(type)}
                onChange={() => toggleEmploymentType(type)}
              />
              <span>{type.charAt(0).toUpperCase() + type.slice(1).replace('-', ' ')}</span>
            </label>
          ))}
        </div>
      </div>

      {/* Auto-Apply Settings */}
      <div className="form-section">
        <h3>Auto-Apply Settings</h3>

        <label className="checkbox-label large">
          <input
            {...register('auto_apply_enabled')}
            type="checkbox"
          />
          <span>Enable automatic job applications</span>
        </label>

        <div className="form-group">
          <label>How often should we apply?</label>
          <select
            {...register('auto_apply_frequency')}
            className="form-input"
          >
            <option value="hourly">Hourly</option>
            <option value="daily">Daily</option>
            <option value="weekly">Weekly</option>
          </select>
        </div>

        <div className="form-group">
          <label>Minimum AI Match Score: {watch('ai_score_threshold')}%</label>
          <input
            {...register('ai_score_threshold', { valueAsNumber: true })}
            type="range"
            min="0"
            max="100"
            step="5"
            className="form-range"
          />
          <small>Only apply to jobs matching this score or higher</small>
        </div>
      </div>

      {/* Submit */}
      <div className="form-actions">
        <button
          type="submit"
          disabled={loading}
          className="btn-primary"
        >
          {loading ? 'Saving...' : 'Save Preferences'}
        </button>
      </div>
    </form>
  );
};
