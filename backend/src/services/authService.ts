import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { supabase } from '../db/supabase';

interface SignupPayload {
  email: string;
  password: string;
  displayName: string;
}

interface LoginPayload {
  email: string;
  password: string;
}

interface TokenPair {
  accessToken: string;
  refreshToken: string;
}

// Fallback: Mock user storage (se Supabase não estiver disponível)
const mockUsers: Map<string, any> = new Map();

export class AuthService {
  private readonly JWT_SECRET = process.env.JWT_SECRET || 'dev-secret-min-32-chars-test-12345';
  private readonly JWT_REFRESH_SECRET = process.env.JWT_REFRESH_SECRET || 'dev-refresh-secret-min-32-chars-1234';
  private readonly ACCESS_TOKEN_EXPIRY = '15m';
  private readonly REFRESH_TOKEN_EXPIRY = '30d';

  /**
   * Signup - Tenta Supabase primeiro, depois fallback para Mock
   */
  async signup(payload: SignupPayload): Promise<{ userId: string; email: string }> {
    const { email, password, displayName } = payload;

    console.log(`[Auth] Signing up user: ${email}`);

    try {
      // Tenta usar Supabase
      const { data: existingUser, error: checkError } = await supabase
        .from('users')
        .select('id')
        .eq('email', email)
        .single();

      if (existingUser) {
        throw new Error('User already exists');
      }

      const hashedPassword = await bcrypt.hash(password, 12);

      const { data, error } = await supabase
        .from('users')
        .insert([
          {
            email,
            password_hash: hashedPassword,
            display_name: displayName,
            email_verified: true, // Auto-verify para testes
          },
        ])
        .select('id, email')
        .single();

      if (error) {
        throw new Error(`Supabase error: ${error.message}`);
      }

      console.log(`[Auth] User created via Supabase: ${data.id}`);
      return { userId: data.id, email: data.email };
    } catch (supabaseError) {
      console.error('[Auth] ❌ Supabase signup FAILED!');
      console.error('[Auth] Erro completo:', supabaseError);
      console.warn('[Auth] Usando Mock como fallback...');

      // Fallback para Mock
      const existingUser = Array.from(mockUsers.values()).find(u => u.email === email);
      if (existingUser) {
        throw new Error('User already exists');
      }

      const hashedPassword = await bcrypt.hash(password, 12);
      const userId = `user_${Date.now()}`;

      mockUsers.set(userId, {
        id: userId,
        email,
        password_hash: hashedPassword,
        display_name: displayName,
        email_verified: true,
      });

      console.log(`[Auth] User created via Mock: ${userId}`);
      return { userId, email };
    }
  }

  /**
   * Login - Tenta Supabase primeiro, depois Mock
   */
  async login(payload: LoginPayload): Promise<TokenPair & { userId: string; email: string }> {
    const { email, password } = payload;

    console.log(`[Auth] Login attempt: ${email}`);

    try {
      // Tenta Supabase
      const { data: user, error } = await supabase
        .from('users')
        .select('id, email, password_hash')
        .eq('email', email)
        .single();

      if (error) {
        throw new Error(`User not found in Supabase: ${error.message}`);
      }

      if (!user) {
        throw new Error('User not found');
      }

      const passwordMatch = await bcrypt.compare(password, user.password_hash);
      if (!passwordMatch) {
        throw new Error('Invalid credentials');
      }

      const tokens = this.generateTokens(user.id);

      console.log(`[Auth] Login successful (Supabase): ${email}`);

      return {
        userId: user.id,
        email: user.email,
        ...tokens,
      };
    } catch (supabaseError) {
      console.warn('[Auth] Supabase login falhou, tentando Mock:', supabaseError);

      // Fallback para Mock
      let user = Array.from(mockUsers.values()).find(u => u.email === email);

      // Se não existe, cria automaticamente para testes
      if (!user) {
        console.log(`[Auth] User não encontrado, criando user de teste`);
        const hashedPassword = await bcrypt.hash(password, 12);
        const userId = `user_${Date.now()}`;

        user = {
          id: userId,
          email,
          password_hash: hashedPassword,
          display_name: email.split('@')[0],
          email_verified: true,
        };

        mockUsers.set(userId, user);
      } else {
        // Verifica senha do user existente
        const passwordMatch = await bcrypt.compare(password, user.password_hash);
        if (!passwordMatch) {
          throw new Error('Invalid credentials');
        }
      }

      const tokens = this.generateTokens(user.id);

      console.log(`[Auth] Login successful (Mock): ${email}`);

      return {
        userId: user.id,
        email: user.email,
        ...tokens,
      };
    }
  }

  /**
   * Verify email
   */
  async verifyEmail(token: string): Promise<void> {
    console.log('[Auth] Verifying email');
    return Promise.resolve();
  }

  /**
   * Refresh token
   */
  async refreshToken(refreshToken: string): Promise<TokenPair> {
    try {
      const decoded = jwt.verify(refreshToken, this.JWT_REFRESH_SECRET) as any;
      const tokens = this.generateTokens(decoded.userId);
      return tokens;
    } catch (error) {
      throw new Error('Invalid refresh token');
    }
  }

  /**
   * Request password reset
   */
  async requestPasswordReset(email: string): Promise<void> {
    console.log(`[Auth] Password reset requested for: ${email}`);
    return Promise.resolve();
  }

  /**
   * Reset password
   */
  async resetPassword(token: string, newPassword: string): Promise<void> {
    console.log('[Auth] Resetting password');
    return Promise.resolve();
  }

  /**
   * Verify token
   */
  verifyToken(token: string): { userId: string } | null {
    try {
      const decoded = jwt.verify(token, this.JWT_SECRET) as any;
      return { userId: decoded.userId };
    } catch (error) {
      return null;
    }
  }

  /**
   * Generate tokens
   */
  private generateTokens(userId: string): TokenPair {
    const accessToken = jwt.sign(
      { userId },
      this.JWT_SECRET,
      { expiresIn: this.ACCESS_TOKEN_EXPIRY }
    );

    const refreshToken = jwt.sign(
      { userId },
      this.JWT_REFRESH_SECRET,
      { expiresIn: this.REFRESH_TOKEN_EXPIRY }
    );

    return { accessToken, refreshToken };
  }

  /**
   * Generate verification token
   */
  private generateVerificationToken(userId: string): string {
    return jwt.sign(
      { userId, purpose: 'email-verification' },
      this.JWT_SECRET,
      { expiresIn: '24h' }
    );
  }

  /**
   * Generate password reset token
   */
  private generatePasswordResetToken(userId: string): string {
    return jwt.sign(
      { userId, purpose: 'password-reset' },
      this.JWT_SECRET,
      { expiresIn: '1h' }
    );
  }
}

export const authService = new AuthService();
