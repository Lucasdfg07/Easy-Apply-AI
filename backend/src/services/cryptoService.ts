import crypto from 'crypto';

interface CookieData {
  name: string;
  value: string;
  domain: string;
  path: string;
  expires: number;
  httpOnly: boolean;
  secure: boolean;
  sameSite: string;
}

export class CryptoService {
  private readonly algorithm = 'aes-256-gcm';
  private readonly encryptionKey = this.getEncryptionKey();

  private getEncryptionKey(): Buffer {
    const keyEnv = process.env.ENCRYPTION_KEY;
    if (!keyEnv) {
      throw new Error('ENCRYPTION_KEY environment variable not set');
    }

    // Key should be 32 bytes for AES-256
    const key = crypto.scryptSync(keyEnv, 'salt', 32);
    return key;
  }

  encryptCookies(cookies: CookieData[]): string {
    try {
      const json = JSON.stringify(cookies);
      const iv = crypto.randomBytes(16);
      const cipher = crypto.createCipheriv(this.algorithm, this.encryptionKey, iv);

      let encrypted = cipher.update(json, 'utf8', 'hex');
      encrypted += cipher.final('hex');

      const authTag = cipher.getAuthTag();

      // Return: iv + authTag + encrypted
      const combined = iv.toString('hex') + authTag.toString('hex') + encrypted;

      return combined;
    } catch (error) {
      throw new Error(`Cookie encryption failed: ${error}`);
    }
  }

  decryptCookies(encrypted: string): CookieData[] {
    try {
      // Parse: iv (32 chars) + authTag (32 chars) + encrypted
      const iv = Buffer.from(encrypted.slice(0, 32), 'hex');
      const authTag = Buffer.from(encrypted.slice(32, 64), 'hex');
      const encryptedData = encrypted.slice(64);

      const decipher = crypto.createDecipheriv(this.algorithm, this.encryptionKey, iv);
      decipher.setAuthTag(authTag);

      let decrypted = decipher.update(encryptedData, 'hex', 'utf8');
      decrypted += decipher.final('utf8');

      return JSON.parse(decrypted);
    } catch (error) {
      throw new Error(`Cookie decryption failed: ${error}`);
    }
  }

  encryptString(plaintext: string): string {
    try {
      const iv = crypto.randomBytes(16);
      const cipher = crypto.createCipheriv(this.algorithm, this.encryptionKey, iv);

      let encrypted = cipher.update(plaintext, 'utf8', 'hex');
      encrypted += cipher.final('hex');

      const authTag = cipher.getAuthTag();
      const combined = iv.toString('hex') + authTag.toString('hex') + encrypted;

      return combined;
    } catch (error) {
      throw new Error(`String encryption failed: ${error}`);
    }
  }

  decryptString(encrypted: string): string {
    try {
      const iv = Buffer.from(encrypted.slice(0, 32), 'hex');
      const authTag = Buffer.from(encrypted.slice(32, 64), 'hex');
      const encryptedData = encrypted.slice(64);

      const decipher = crypto.createDecipheriv(this.algorithm, this.encryptionKey, iv);
      decipher.setAuthTag(authTag);

      let decrypted = decipher.update(encryptedData, 'hex', 'utf8');
      decrypted += decipher.final('utf8');

      return decrypted;
    } catch (error) {
      throw new Error(`String decryption failed: ${error}`);
    }
  }

  generateToken(): string {
    return crypto.randomBytes(32).toString('hex');
  }

  hashPassword(password: string): string {
    return crypto.createHash('sha256').update(password).digest('hex');
  }
}

export const cryptoService = new CryptoService();
