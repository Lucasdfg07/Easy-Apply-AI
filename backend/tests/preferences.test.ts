import { describe, it, expect } from '@jest/globals';
import { preferencesService } from '../src/services/preferencesService';
import request from 'supertest';
import app from '../src/app';

describe('Preferences Service', () => {
  describe('validation', () => {
    it('should validate correct preferences', async () => {
      const data = {
        job_titles: ['Senior Engineer'],
        locations: ['San Francisco'],
        min_salary: 100000,
        experience_level: 'senior',
      };

      const result = await preferencesService.validatePreferences(data);
      expect(result.valid).toBe(true);
    });

    it('should reject missing job titles', async () => {
      const data = {
        locations: ['San Francisco'],
      };

      const result = await preferencesService.validatePreferences(data);
      expect(result.valid).toBe(false);
      expect(result.errors).toBeDefined();
    });

    it('should reject invalid experience level', async () => {
      const data = {
        job_titles: ['Engineer'],
        experience_level: 'invalid',
      };

      const result = await preferencesService.validatePreferences(data);
      expect(result.valid).toBe(false);
    });

    it('should accept empty optional fields', async () => {
      const data = {
        job_titles: ['Engineer'],
      };

      const result = await preferencesService.validatePreferences(data);
      expect(result.valid).toBe(true);
    });
  });

  describe('salary validation', () => {
    it('should validate salary range', async () => {
      const result = await preferencesService.validatePreferences({
        job_titles: ['Engineer'],
        min_salary: 100000,
        max_salary: 200000,
      });

      expect(result.valid).toBe(true);
    });
  });
});

describe('Preferences Routes', () => {
  let accessToken: string;

  beforeAll(async () => {
    // Setup: Would get from signup response
    accessToken = 'mock-token';
  });

  describe('GET /preferences', () => {
    it('should require authentication', async () => {
      const response = await request(app)
        .get('/preferences');

      expect(response.status).toBe(401);
    });

    it('should return preferences for authenticated user', async () => {
      const response = await request(app)
        .get('/preferences')
        .set('Authorization', `Bearer ${accessToken}`);

      expect(response.body).toHaveProperty('success');
    });
  });

  describe('PUT /preferences', () => {
    it('should require authentication', async () => {
      const response = await request(app)
        .put('/preferences')
        .send({
          job_titles: ['Engineer'],
        });

      expect(response.status).toBe(401);
    });

    it('should update preferences', async () => {
      const response = await request(app)
        .put('/preferences')
        .set('Authorization', `Bearer ${accessToken}`)
        .send({
          job_titles: ['Senior Engineer', 'Engineering Manager'],
          locations: ['San Francisco', 'New York'],
          min_salary: 120000,
          max_salary: 180000,
          experience_level: 'senior',
          auto_apply_enabled: true,
          auto_apply_frequency: 'daily',
        });

      expect(response.status).toBe(200 || 400); // 400 if validation fails
      expect(response.body).toHaveProperty('success');
    });

    it('should reject invalid data', async () => {
      const response = await request(app)
        .put('/preferences')
        .set('Authorization', `Bearer ${accessToken}`)
        .send({
          job_titles: [],
          experience_level: 'invalid',
        });

      expect(response.status).toBe(400);
    });
  });

  describe('POST /preferences/validate', () => {
    it('should validate preferences data', async () => {
      const response = await request(app)
        .post('/preferences/validate')
        .send({
          job_titles: ['Engineer'],
        });

      expect(response.status).toBe(200);
      expect(response.body.data.valid).toBe(true);
    });

    it('should return errors for invalid data', async () => {
      const response = await request(app)
        .post('/preferences/validate')
        .send({
          experience_level: 'invalid',
        });

      expect(response.status).toBe(200);
      expect(response.body.data.valid).toBe(false);
      expect(response.body.data.errors).toBeDefined();
    });
  });
});
