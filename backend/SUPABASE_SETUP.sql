-- ============================================================
-- Simple Apply AI - Supabase Schema Setup
-- ============================================================
-- Execute este script no Supabase SQL Editor para criar as tabelas

-- 1. Users table
CREATE TABLE IF NOT EXISTS users (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  email VARCHAR(255) UNIQUE NOT NULL,
  password_hash VARCHAR(255) NOT NULL,
  display_name VARCHAR(255),
  email_verified BOOLEAN DEFAULT FALSE,
  linkedin_session TEXT,
  preferences JSONB DEFAULT '{}',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  deleted_at TIMESTAMP
);

-- 2. LinkedIn Auth table (para armazenar cookies)
CREATE TABLE IF NOT EXISTS linkedin_auth (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  encrypted_cookies TEXT NOT NULL,
  cookies_expiry TIMESTAMP NOT NULL,
  last_login TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  UNIQUE(user_id)
);

-- 3. Resumes table
CREATE TABLE IF NOT EXISTS resumes (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  file_name VARCHAR(255) NOT NULL,
  file_type VARCHAR(50) NOT NULL,
  file_size INTEGER,
  text_content TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  deleted_at TIMESTAMP
);

-- 4. Jobs table (cache de vagas do LinkedIn)
CREATE TABLE IF NOT EXISTS jobs (
  id VARCHAR(255) PRIMARY KEY,
  title VARCHAR(255) NOT NULL,
  company_name VARCHAR(255) NOT NULL,
  location VARCHAR(255),
  salary VARCHAR(100),
  description TEXT,
  job_url VARCHAR(500),
  has_easy_apply BOOLEAN DEFAULT TRUE,
  posted_date TIMESTAMP,
  retrieved_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  ai_score SMALLINT DEFAULT 0,
  matched_for_user_id UUID,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 5. User Preferences table
CREATE TABLE IF NOT EXISTS user_preferences (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL UNIQUE REFERENCES users(id) ON DELETE CASCADE,
  job_titles TEXT[] NOT NULL DEFAULT ARRAY[]::TEXT[],
  locations TEXT[] NOT NULL DEFAULT ARRAY[]::TEXT[],
  salary_min INTEGER,
  salary_max INTEGER,
  experience_level VARCHAR(50),
  employment_types TEXT[] DEFAULT ARRAY[]::TEXT[],
  company_include TEXT[] DEFAULT ARRAY[]::TEXT[],
  company_exclude TEXT[] DEFAULT ARRAY[]::TEXT[],
  keyword_exclude TEXT[] DEFAULT ARRAY[]::TEXT[],
  auto_apply_enabled BOOLEAN DEFAULT FALSE,
  auto_apply_frequency VARCHAR(50) DEFAULT 'hourly',
  ai_score_threshold SMALLINT DEFAULT 50,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 6. Applications table (rastreamento de candidaturas)
CREATE TABLE IF NOT EXISTS applications (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  job_id VARCHAR(255) NOT NULL REFERENCES jobs(id),
  company_name VARCHAR(255) NOT NULL,
  job_title VARCHAR(255) NOT NULL,
  status VARCHAR(50) NOT NULL DEFAULT 'pending', -- pending, viewed, message, accepted, rejected
  applied_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  ai_score SMALLINT DEFAULT 0,
  match_reason TEXT,
  linkedin_url VARCHAR(500),
  notes TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- ============================================================
-- Indexes para melhor performance
-- ============================================================

CREATE INDEX IF NOT EXISTS idx_users_email ON users(email);
CREATE INDEX IF NOT EXISTS idx_users_deleted_at ON users(deleted_at);
CREATE INDEX IF NOT EXISTS idx_linkedin_auth_user_id ON linkedin_auth(user_id);
CREATE INDEX IF NOT EXISTS idx_resumes_user_id ON resumes(user_id);
CREATE INDEX IF NOT EXISTS idx_resumes_deleted_at ON resumes(deleted_at);
CREATE INDEX IF NOT EXISTS idx_jobs_has_easy_apply ON jobs(has_easy_apply);
CREATE INDEX IF NOT EXISTS idx_jobs_retrieved_at ON jobs(retrieved_at);
CREATE INDEX IF NOT EXISTS idx_jobs_matched_user_id ON jobs(matched_for_user_id);
CREATE INDEX IF NOT EXISTS idx_user_preferences_user_id ON user_preferences(user_id);
CREATE INDEX IF NOT EXISTS idx_applications_user_id ON applications(user_id);
CREATE INDEX IF NOT EXISTS idx_applications_job_id ON applications(job_id);
CREATE INDEX IF NOT EXISTS idx_applications_status ON applications(status);
CREATE INDEX IF NOT EXISTS idx_applications_applied_at ON applications(applied_at);
CREATE INDEX IF NOT EXISTS idx_applications_user_job_unique ON applications(user_id, job_id);

-- ============================================================
-- Row Level Security (RLS) - Opcional, para segurança
-- ============================================================

-- Habilitar RLS
ALTER TABLE users ENABLE ROW LEVEL SECURITY;
ALTER TABLE linkedin_auth ENABLE ROW LEVEL SECURITY;
ALTER TABLE resumes ENABLE ROW LEVEL SECURITY;
ALTER TABLE user_preferences ENABLE ROW LEVEL SECURITY;
ALTER TABLE applications ENABLE ROW LEVEL SECURITY;

-- Politicas de acesso (usuários só veem seus próprios dados)
CREATE POLICY "Users can view their own data"
  ON users FOR SELECT
  USING (auth.uid()::text = id::text);

CREATE POLICY "Users can view their own linkedin auth"
  ON linkedin_auth FOR SELECT
  USING (user_id = auth.uid());

CREATE POLICY "Users can view their own resumes"
  ON resumes FOR SELECT
  USING (user_id = auth.uid());

CREATE POLICY "Users can view their own preferences"
  ON user_preferences FOR SELECT
  USING (user_id = auth.uid());

CREATE POLICY "Users can view their own applications"
  ON applications FOR SELECT
  USING (user_id = auth.uid());

-- ============================================================
-- Funções úteis
-- ============================================================

-- Função para obter estatísticas de candidaturas
CREATE OR REPLACE FUNCTION get_application_stats(p_user_id UUID)
RETURNS TABLE (
  total_applications BIGINT,
  pending_count BIGINT,
  viewed_count BIGINT,
  message_count BIGINT,
  accepted_count BIGINT,
  rejected_count BIGINT,
  conversion_rate NUMERIC
) AS $$
BEGIN
  RETURN QUERY
  SELECT
    COUNT(*)::BIGINT as total_applications,
    COUNT(*) FILTER (WHERE status = 'pending')::BIGINT as pending_count,
    COUNT(*) FILTER (WHERE status = 'viewed')::BIGINT as viewed_count,
    COUNT(*) FILTER (WHERE status = 'message')::BIGINT as message_count,
    COUNT(*) FILTER (WHERE status = 'accepted')::BIGINT as accepted_count,
    COUNT(*) FILTER (WHERE status = 'rejected')::BIGINT as rejected_count,
    CASE
      WHEN COUNT(*) = 0 THEN 0
      ELSE ROUND(COUNT(*) FILTER (WHERE status = 'accepted')::NUMERIC / COUNT(*)::NUMERIC * 100, 2)
    END as conversion_rate
  FROM applications
  WHERE user_id = p_user_id;
END;
$$ LANGUAGE plpgsql;

-- ============================================================
-- Dados de exemplo (comentado por padrão)
-- ============================================================

-- Descomente para adicionar dados de teste:
/*
INSERT INTO jobs (id, title, company_name, location, has_easy_apply, job_url) VALUES
  ('job_1', 'Senior Full Stack Developer', 'Tech Corp', 'São Francisco, CA', true, 'https://linkedin.com/jobs/1'),
  ('job_2', 'Backend Engineer', 'StartUp Inc', 'Nova York, NY', true, 'https://linkedin.com/jobs/2'),
  ('job_3', 'Frontend Developer', 'Design Studio', 'Austin, TX', true, 'https://linkedin.com/jobs/3');
*/

-- ============================================================
-- FIM DO SETUP
-- ============================================================
