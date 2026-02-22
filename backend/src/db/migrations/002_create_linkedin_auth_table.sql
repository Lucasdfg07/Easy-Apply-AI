-- Create linkedin_auth table
CREATE TABLE IF NOT EXISTS linkedin_auth (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL UNIQUE REFERENCES users(id) ON DELETE CASCADE,
  encrypted_cookies TEXT NOT NULL,
  cookies_expiry TIMESTAMP NOT NULL,
  last_login TIMESTAMP DEFAULT NOW(),
  error_logs JSONB,
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);

-- Create indexes
CREATE INDEX idx_linkedin_auth_user_id ON linkedin_auth(user_id);
CREATE INDEX idx_linkedin_auth_cookies_expiry ON linkedin_auth(cookies_expiry);
CREATE INDEX idx_linkedin_auth_created_at ON linkedin_auth(created_at);

-- Create updated_at trigger
CREATE OR REPLACE FUNCTION update_linkedin_auth_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER update_linkedin_auth_updated_at_trigger
BEFORE UPDATE ON linkedin_auth
FOR EACH ROW
EXECUTE FUNCTION update_linkedin_auth_updated_at();

-- Cleanup expired cookies (optional: run periodically)
-- DELETE FROM linkedin_auth WHERE cookies_expiry < NOW();
