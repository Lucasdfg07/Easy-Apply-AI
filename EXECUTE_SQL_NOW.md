# ⚡ EXECUTE SQL NO SUPABASE AGORA!

## 🚀 Instruções Rápidas

### Passo 1: Acesse o Supabase
```
https://app.supabase.com
Login com sua conta
```

### Passo 2: SQL Editor
```
Painel esquerdo → SQL Editor
```

### Passo 3: Copie o SQL

**COPIE TUDO ABAIXO E COLE NO SUPABASE:**

```sql
-- ============================================================
-- Simple Apply AI - Supabase Schema Setup
-- ============================================================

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

-- 2. LinkedIn Auth table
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

-- 4. Jobs table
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

-- 6. Applications table (PRINCIPAL - RASTREAMENTO DE CANDIDATURAS)
CREATE TABLE IF NOT EXISTS applications (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  job_id VARCHAR(255) NOT NULL REFERENCES jobs(id),
  company_name VARCHAR(255) NOT NULL,
  job_title VARCHAR(255) NOT NULL,
  status VARCHAR(50) NOT NULL DEFAULT 'pending',
  applied_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  ai_score SMALLINT DEFAULT 0,
  match_reason TEXT,
  linkedin_url VARCHAR(500),
  notes TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- ============================================================
-- INDEXES
-- ============================================================

CREATE INDEX IF NOT EXISTS idx_users_email ON users(email);
CREATE INDEX IF NOT EXISTS idx_users_deleted_at ON users(deleted_at);
CREATE INDEX IF NOT EXISTS idx_linkedin_auth_user_id ON linkedin_auth(user_id);
CREATE INDEX IF NOT EXISTS idx_resumes_user_id ON resumes(user_id);
CREATE INDEX IF NOT EXISTS idx_resumes_deleted_at ON resumes(deleted_at);
CREATE INDEX IF NOT EXISTS idx_jobs_has_easy_apply ON jobs(has_easy_apply);
CREATE INDEX IF NOT EXISTS idx_jobs_retrieved_at ON jobs(retrieved_at);
CREATE INDEX IF NOT EXISTS idx_applications_user_id ON applications(user_id);
CREATE INDEX IF NOT EXISTS idx_applications_job_id ON applications(job_id);
CREATE INDEX IF NOT EXISTS idx_applications_status ON applications(status);
CREATE INDEX IF NOT EXISTS idx_applications_applied_at ON applications(applied_at);
CREATE INDEX IF NOT EXISTS idx_applications_user_job_unique ON applications(user_id, job_id);

-- ============================================================
-- FIM
-- ============================================================
```

### Passo 4: Cole no Supabase
```
1. Selecione TUDO o SQL acima (Ctrl+A)
2. Copie (Ctrl+C)
3. Cole no SQL Editor do Supabase (Ctrl+V)
4. Clique "RUN" (botão azul)
5. Aguarde a execução
```

### Passo 5: Verificar
```
Vá para "Table Editor" (esquerda)
Você deve ver:
✅ users
✅ applications
✅ jobs
✅ linkedin_auth
✅ resumes
✅ user_preferences
```

---

## ✅ PRONTO!

Quando o SQL terminar de executar, seu Supabase terá todas as tabelas criadas!

Depois, reinicie o backend:
```bash
cd backend
npm run dev

# Deve mostrar:
# ✅ Supabase conectado
```

E teste em:
```
http://localhost:5173
```
