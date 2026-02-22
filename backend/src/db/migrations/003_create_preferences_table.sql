-- Create preferences table
CREATE TABLE IF NOT EXISTS preferences (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL UNIQUE REFERENCES users(id) ON DELETE CASCADE,
  job_titles TEXT[] DEFAULT ARRAY[]::TEXT[],
  locations TEXT[] DEFAULT ARRAY[]::TEXT[],
  min_salary INTEGER,
  max_salary INTEGER,
  experience_level VARCHAR(50) CHECK (experience_level IN ('entry', 'mid', 'senior', 'director')),
  employment_type TEXT[] DEFAULT ARRAY['full-time']::TEXT[],
  companies_exclude TEXT[] DEFAULT ARRAY[]::TEXT[],
  companies_only TEXT[] DEFAULT ARRAY[]::TEXT[],
  keywords_exclude TEXT[] DEFAULT ARRAY[]::TEXT[],
  auto_apply_enabled BOOLEAN DEFAULT FALSE,
  auto_apply_frequency VARCHAR(50) DEFAULT 'daily' CHECK (auto_apply_frequency IN ('hourly', 'daily', 'weekly')),
  ai_score_threshold INTEGER DEFAULT 70 CHECK (ai_score_threshold >= 0 AND ai_score_threshold <= 100),
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW(),
  deleted_at TIMESTAMP
);

-- Create indexes
CREATE INDEX idx_preferences_user_id ON preferences(user_id);
CREATE INDEX idx_preferences_created_at ON preferences(created_at);

-- Create updated_at trigger
CREATE OR REPLACE FUNCTION update_preferences_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER update_preferences_updated_at_trigger
BEFORE UPDATE ON preferences
FOR EACH ROW
EXECUTE FUNCTION update_preferences_updated_at();
