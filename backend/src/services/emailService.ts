// Email Service - Mock implementation

const APP_URL = process.env.APP_URL || 'http://localhost:5000';

/**
 * Mock send verification email
 */
export async function sendVerificationEmail(email: string, token: string): Promise<void> {
  const verificationUrl = `${APP_URL}/verify-email?token=${token}`;
  console.log(`[Email Mock] Sending verification email to: ${email}`);
  console.log(`[Email Mock] Verification URL: ${verificationUrl}`);
  // Mock send - in production, use SendGrid or similar
  return Promise.resolve();
}

/**
 * Mock send password reset email
 */
export async function sendPasswordResetEmail(email: string, token: string): Promise<void> {
  const resetUrl = `${APP_URL}/reset-password?token=${token}`;
  console.log(`[Email Mock] Sending password reset email to: ${email}`);
  console.log(`[Email Mock] Reset URL: ${resetUrl}`);
  // Mock send
  return Promise.resolve();
}

/**
 * Mock send application notification email
 */
export async function sendApplicationNotificationEmail(
  email: string,
  jobTitle: string,
  companyName: string
): Promise<void> {
  console.log(`[Email Mock] Sending application notification to: ${email}`);
  console.log(`[Email Mock] Job: ${jobTitle} at ${companyName}`);
  // Mock send
  return Promise.resolve();
}

/**
 * Mock send application status update email
 */
export async function sendApplicationStatusUpdateEmail(
  email: string,
  jobTitle: string,
  status: string
): Promise<void> {
  console.log(`[Email Mock] Sending status update email to: ${email}`);
  console.log(`[Email Mock] Job: ${jobTitle}, Status: ${status}`);
  // Mock send
  return Promise.resolve();
}
