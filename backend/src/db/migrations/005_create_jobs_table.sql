-- Create jobs table
CREATE TABLE IF NOT EXISTS jobs (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  linkedin_job_id VARCHAR(255) UNIQUE NOT NULL,
  title VARCHAR(255) NOT NULL,
  company_name VARCHAR(255) NOT NULL,
  company_linkedin_id VARCHAR(255),
  location VARCHAR(255),
  salary_min INTEGER,
  salary_max INTEGER,
  salary_currency VARCHAR(10),
  description TEXT,
  employment_type VARCHAR(50),
  experience_level VARCHAR(50),
  required_skills TEXT[],
  job_url VARCHAR(512) NOT NULL,
  date_posted TIMESTAMP,
  has_easy_apply BOOLEAN DEFAULT FALSE,
  retrieved_at TIMESTAMP DEFAULT NOW(),
  indexed BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW(),
  deleted_at TIMESTAMP
);

-- Create indexes
CREATE INDEX idx_jobs_linkedin_job_id ON jobs(linkedin_job_id);
CREATE INDEX idx_jobs_company_name ON jobs(company_name);
CREATE INDEX idx_jobs_location ON jobs(location);
CREATE INDEX idx_jobs_title ON jobs(title);
CREATE INDEX idx_jobs_has_easy_apply ON jobs(has_easy_apply) WHERE deleted_at IS NULL;
CREATE INDEX idx_jobs_retrieved_at ON jobs(retrieved_at);
CREATE INDEX idx_jobs_salary_range ON jobs(salary_min, salary_max) WHERE deleted_at IS NULL;
CREATE INDEX idx_jobs_date_posted ON jobs(date_posted);

-- Full text search index
CREATE INDEX idx_jobs_search ON jobs USING GIN(
  to_tsvector('english', COALESCE(title, '') || ' ' || COALESCE(description, ''))
);

-- Create updated_at trigger
CREATE OR REPLACE FUNCTION update_jobs_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER update_jobs_updated_at_trigger
BEFORE UPDATE ON jobs
FOR EACH ROW
EXECUTE FUNCTION update_jobs_updated_at();
