-- Create applications table
CREATE TABLE IF NOT EXISTS applications (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  job_id UUID NOT NULL REFERENCES jobs(id) ON DELETE CASCADE,
  applied_at TIMESTAMP DEFAULT NOW(),
  status VARCHAR(50) DEFAULT 'pending' CHECK (status IN ('pending', 'viewed', 'message', 'rejected', 'accepted')),
  status_updated_at TIMESTAMP DEFAULT NOW(),
  ai_score NUMERIC(5,2) CHECK (ai_score >= 0 AND ai_score <= 100),
  custom_answers_used TEXT[],
  linkedin_profile_views INTEGER DEFAULT 0,
  linkedin_message_received BOOLEAN DEFAULT FALSE,
  message_preview TEXT,
  notes TEXT,
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW(),
  deleted_at TIMESTAMP
);

-- Create indexes
CREATE INDEX idx_applications_user_id ON applications(user_id);
CREATE INDEX idx_applications_job_id ON applications(job_id);
CREATE INDEX idx_applications_status ON applications(status) WHERE deleted_at IS NULL;
CREATE INDEX idx_applications_applied_at ON applications(applied_at);
CREATE INDEX idx_applications_user_status ON applications(user_id, status) WHERE deleted_at IS NULL;
CREATE INDEX idx_applications_ai_score ON applications(ai_score) WHERE deleted_at IS NULL;
CREATE INDEX idx_applications_linkedin_message ON applications(linkedin_message_received) WHERE deleted_at IS NULL;

-- Unique constraint: user can only apply once per job
CREATE UNIQUE INDEX idx_applications_user_job ON applications(user_id, job_id) WHERE deleted_at IS NULL;

-- Create updated_at trigger
CREATE OR REPLACE FUNCTION update_applications_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER update_applications_updated_at_trigger
BEFORE UPDATE ON applications
FOR EACH ROW
EXECUTE FUNCTION update_applications_updated_at();

-- Function to get application funnel data
CREATE OR REPLACE FUNCTION get_application_funnel(p_user_id UUID, p_days INTEGER DEFAULT 30)
RETURNS TABLE (
  total_applied BIGINT,
  total_viewed BIGINT,
  total_messages BIGINT,
  total_rejected BIGINT,
  total_accepted BIGINT,
  view_rate NUMERIC,
  message_rate NUMERIC,
  acceptance_rate NUMERIC
) AS $$
BEGIN
  RETURN QUERY
  SELECT
    COALESCE(COUNT(CASE WHEN a.status IN ('pending', 'viewed', 'message', 'rejected', 'accepted') THEN 1 END), 0)::BIGINT,
    COALESCE(COUNT(CASE WHEN a.status IN ('viewed', 'message', 'rejected', 'accepted') THEN 1 END), 0)::BIGINT,
    COALESCE(COUNT(CASE WHEN a.status IN ('message', 'accepted') THEN 1 END), 0)::BIGINT,
    COALESCE(COUNT(CASE WHEN a.status = 'rejected' THEN 1 END), 0)::BIGINT,
    COALESCE(COUNT(CASE WHEN a.status = 'accepted' THEN 1 END), 0)::BIGINT,
    COALESCE(ROUND(
      COUNT(CASE WHEN a.status IN ('viewed', 'message', 'rejected', 'accepted') THEN 1 END)::NUMERIC /
      NULLIF(COUNT(CASE WHEN a.status IN ('pending', 'viewed', 'message', 'rejected', 'accepted') THEN 1 END), 0) * 100,
      2
    ), 0)::NUMERIC,
    COALESCE(ROUND(
      COUNT(CASE WHEN a.status IN ('message', 'accepted') THEN 1 END)::NUMERIC /
      NULLIF(COUNT(CASE WHEN a.status IN ('pending', 'viewed', 'message', 'rejected', 'accepted') THEN 1 END), 0) * 100,
      2
    ), 0)::NUMERIC,
    COALESCE(ROUND(
      COUNT(CASE WHEN a.status = 'accepted' THEN 1 END)::NUMERIC /
      NULLIF(COUNT(CASE WHEN a.status IN ('pending', 'viewed', 'message', 'rejected', 'accepted') THEN 1 END), 0) * 100,
      2
    ), 0)::NUMERIC
  FROM applications a
  WHERE a.user_id = p_user_id
    AND a.deleted_at IS NULL
    AND a.applied_at >= NOW() - INTERVAL '1 day' * p_days;
END;
$$ LANGUAGE plpgsql STABLE;
