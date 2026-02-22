import { describe, it, expect, beforeAll, afterAll } from '@jest/globals';
import { cryptoService } from '../src/services/cryptoService';
import { linkedinService } from '../src/services/linkedinService';
import request from 'supertest';
import app from '../src/app';

describe('Crypto Service', () => {
  const testCookies = [
    {
      name: 'li_at',
      value: 'test-token-value',
      domain: '.linkedin.com',
      path: '/',
      expires: Math.floor(Date.now() / 1000) + 86400,
      httpOnly: true,
      secure: true,
      sameSite: 'Lax',
    },
  ];

  describe('encryptCookies & decryptCookies', () => {
    it('should encrypt and decrypt cookies', () => {
      const encrypted = cryptoService.encryptCookies(testCookies as any);
      expect(encrypted).toBeDefined();
      expect(typeof encrypted).toBe('string');

      const decrypted = cryptoService.decryptCookies(encrypted);
      expect(decrypted).toEqual(testCookies);
    });

    it('should produce different ciphertext for same plaintext', () => {
      const encrypted1 = cryptoService.encryptCookies(testCookies as any);
      const encrypted2 = cryptoService.encryptCookies(testCookies as any);

      expect(encrypted1).not.toBe(encrypted2);
    });

    it('should reject invalid ciphertext', () => {
      expect(() => {
        cryptoService.decryptCookies('invalid-ciphertext');
      }).toThrow();
    });
  });

  describe('encryptString & decryptString', () => {
    it('should encrypt and decrypt strings', () => {
      const plaintext = 'secret-data';
      const encrypted = cryptoService.encryptString(plaintext);
      const decrypted = cryptoService.decryptString(encrypted);

      expect(decrypted).toBe(plaintext);
    });
  });

  describe('generateToken', () => {
    it('should generate unique tokens', () => {
      const token1 = cryptoService.generateToken();
      const token2 = cryptoService.generateToken();

      expect(token1).not.toBe(token2);
      expect(token1.length).toBe(64); // 32 bytes = 64 hex chars
    });
  });
});

describe('LinkedIn Service', () => {
  describe('Cookie validation', () => {
    it('should detect invalid cookies', async () => {
      const invalidCookies = cryptoService.encryptCookies([
        {
          name: 'test',
          value: 'invalid',
          domain: '.linkedin.com',
          path: '/',
          expires: 0,
          httpOnly: true,
          secure: true,
          sameSite: 'Lax',
        },
      ] as any);

      const isValid = await linkedinService.validateCookies(invalidCookies);
      expect(isValid).toBe(false);
    });
  });

  describe('Session management', () => {
    const testUserId = 'test-user-id';

    it('should check non-existent session', async () => {
      const status = await linkedinService.checkSessionStatus(testUserId);
      expect(status.valid).toBe(false);
    });

    it('should clear cookies', async () => {
      // First verify no cookies exist
      const beforeStatus = await linkedinService.checkSessionStatus(testUserId);
      expect(beforeStatus.valid).toBe(false);

      // Clear (should not error even if nothing to clear)
      await linkedinService.clearCookies(testUserId);

      // Verify still empty
      const afterStatus = await linkedinService.checkSessionStatus(testUserId);
      expect(afterStatus.valid).toBe(false);
    });
  });
});

describe('LinkedIn Routes', () => {
  let accessToken: string;

  beforeAll(async () => {
    // Setup: Create user and get token (reuse from auth tests)
    const signupRes = await request(app)
      .post('/auth/signup')
      .send({
        email: 'linkedin-test@example.com',
        password: 'TestPassword123',
        displayName: 'Test User',
      });

    // Would need to mock this in real scenario
    accessToken = 'mock-token';
  });

  describe('POST /linkedin/login', () => {
    it('should require authentication', async () => {
      const response = await request(app)
        .post('/linkedin/login')
        .send({
          email: 'test@linkedin.com',
          password: 'password',
        });

      expect(response.status).toBe(401);
    });

    it('should require email and password', async () => {
      const response = await request(app)
        .post('/linkedin/login')
        .set('Authorization', `Bearer ${accessToken}`)
        .send({
          email: 'test@linkedin.com',
        });

      expect(response.status).toBe(400);
    });

    // Note: Actual login test would require valid LinkedIn credentials
    // and Puppeteer to be available
  });

  describe('GET /linkedin/session-status', () => {
    it('should require authentication', async () => {
      const response = await request(app)
        .get('/linkedin/session-status');

      expect(response.status).toBe(401);
    });

    it('should return status for authenticated user', async () => {
      const response = await request(app)
        .get('/linkedin/session-status')
        .set('Authorization', `Bearer ${accessToken}`);

      expect(response.body).toHaveProperty('success');
      expect(response.body.data).toHaveProperty('valid');
    });
  });

  describe('POST /linkedin/logout', () => {
    it('should clear LinkedIn session', async () => {
      const response = await request(app)
        .post('/linkedin/logout')
        .set('Authorization', `Bearer ${accessToken}`);

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
    });
  });

  describe('POST /linkedin/refresh-cookies', () => {
    it('should require authentication', async () => {
      const response = await request(app)
        .post('/linkedin/refresh-cookies')
        .send({
          email: 'test@linkedin.com',
          password: 'password',
        });

      expect(response.status).toBe(401);
    });

    it('should require email and password', async () => {
      const response = await request(app)
        .post('/linkedin/refresh-cookies')
        .set('Authorization', `Bearer ${accessToken}`)
        .send({
          email: 'test@linkedin.com',
        });

      expect(response.status).toBe(400);
    });
  });
});
