# ⚡ PRÓXIMOS 3 PASSOS (5 MINUTOS)

## ✅ PASSO 1: Executar SQL no Supabase (2 minutos)

### Abra no navegador:
```
https://app.supabase.com
```

### Clique em "SQL Editor" (esquerda)

### Copie TUDO isto:
```sql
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

CREATE TABLE IF NOT EXISTS applications (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  job_id VARCHAR(255),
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
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS linkedin_auth (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  encrypted_cookies TEXT NOT NULL,
  cookies_expiry TIMESTAMP NOT NULL,
  last_login TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  UNIQUE(user_id)
);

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

CREATE TABLE IF NOT EXISTS user_preferences (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL UNIQUE REFERENCES users(id) ON DELETE CASCADE,
  job_titles TEXT[] NOT NULL DEFAULT ARRAY[]::TEXT[],
  locations TEXT[] NOT NULL DEFAULT ARRAY[]::TEXT[],
  salary_min INTEGER,
  salary_max INTEGER,
  experience_level VARCHAR(50),
  employment_types TEXT[] DEFAULT ARRAY[]::TEXT[],
  auto_apply_enabled BOOLEAN DEFAULT FALSE,
  ai_score_threshold SMALLINT DEFAULT 50,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_users_email ON users(email);
CREATE INDEX IF NOT EXISTS idx_applications_user_id ON applications(user_id);
CREATE INDEX IF NOT EXISTS idx_applications_status ON applications(status);
CREATE INDEX IF NOT EXISTS idx_applications_applied_at ON applications(applied_at);
```

### Cole no SQL Editor do Supabase

### Clique "RUN" (botão azul)

### Aguarde a mensagem de sucesso ✅

---

## ✅ PASSO 2: Reiniciar Backend (1 minuto)

### Abra um terminal/PowerShell

### Execute:
```bash
cd C:\Users\Lucas\Projetos\EasyApplyOperacao\backend
npm run dev
```

### Aguarde ver:
```
✅ Supabase conectado
✅ Server running on http://localhost:5000
```

---

## ✅ PASSO 3: Testar (1 minuto)

### No navegador, acesse:
```
http://localhost:5173
```

### Faça login:
```
Email: seu@email.com
Senha: qualquersenha123
```

### Clique "Sign Up" (primeira vez)

### ✅ Você verá o dashboard!

### Verifique que foi salvo:
```
1. Abra: https://app.supabase.com
2. Table Editor (esquerda)
3. Clique em "users"
4. Seu email deve estar lá! ✅
```

---

## 🎉 PRONTO!

Agora você tem:
```
✅ Login funcionando com Supabase real
✅ Dados persistidos
✅ Histórico de candidaturas (quando se candidatar)
✅ Dashboard mostrando tudo em tempo real
```

---

## 🔥 PRÓXIMAS FEATURES

### Depois que tudo estiver funcionando:

1. **Buscar vagas** (com Puppeteer)
2. **Se candidatar** (uma por uma)
3. **Ver histórico na dashboard**
4. **Rastrear status** (visualizada, mensagem, aceita)
5. **Ver estatísticas**

---

## ⚠️ IMPORTANTE

Se receber erro SQL ao executar:
```
1. Execute em blocos menores
2. Ou execute um de cada vez
3. Copie apenas uma CREATE TABLE por vez
```

---

## 🚀 VOCÊ ESTÁ A 5 MINUTOS DE SUCESSO!

Siga os 3 passos acima e seu sistema estará PRONTO! 🎯

**Próximo passo:** Comece pelo PASSO 1 (SQL no Supabase)
