# 🔗 Configuração Supabase - Simple Apply AI

## ⚡ PASSO-A-PASSO (5 MINUTOS)

### Passo 1: Criar Projeto Supabase

1. Acesse **https://supabase.com**
2. Clique em **"New Project"**
3. Preencha:
   - **Database Password:** (copie e salve!)
   - **Region:** escolha a mais próxima
4. Clique **"Create new project"** e aguarde 2-3 minutos

### Passo 2: Copiar Credenciais

1. No dashboard do Supabase, vá para **Settings → API**
2. Copie os valores:

```
SUPABASE_URL=https://xxxxxxx.supabase.co
SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
```

### Passo 3: Atualizar .env

Edite o arquivo `.env` no backend:

```bash
# Supabase
SUPABASE_URL=https://xxxxxxx.supabase.co
SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
```

### Passo 4: Criar Tabelas

1. No Supabase, vá para **SQL Editor**
2. Abra o arquivo: `SUPABASE_SETUP.sql`
3. Copie TODO o conteúdo
4. Cole no SQL Editor do Supabase
5. Clique **"Run"**

✅ Tabelas criadas!

### Passo 5: Reiniciar Backend

```bash
cd backend
npm run dev
```

Veja a mensagem:
```
✅ Supabase conectado
```

---

## ✅ Verificar Conexão

### No navegador:
```
http://localhost:5173

Email: seu@email.com
Senha: qualquersenha123

✅ Deve fazer login e salvar no Supabase!
```

### Via curl:
```bash
curl -X POST http://localhost:5000/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"seu@email.com","password":"qualquersenha123"}'

# Se funcionar, retorna:
{
  "success": true,
  "data": {
    "userId": "550e8400...",
    "email": "seu@email.com",
    "accessToken": "eyJhbGc..."
  }
}
```

### Verificar tabelas no Supabase:
1. Vá para **Table Editor** no Supabase
2. Veja:
   - `users` (deve ter sua conta)
   - `applications` (deve ter suas candidaturas)
   - `jobs` (banco de vagas)

---

## 🔐 Segurança

### O que está protegido:
- ✅ Senhas com bcrypt 12 rounds
- ✅ JWT tokens com 15min expiry
- ✅ Row Level Security (RLS) habilitado
- ✅ Cada usuário vê apenas seus dados

### O que ainda precisa:
- [ ] Variáveis secretas em CI/CD
- [ ] HTTPS em produção
- [ ] Rate limiting global
- [ ] Backup automático

---

## 🚀 Próximas Features

### Candidaturas com Supabase:
```
1. User faz login
2. Sistema busca vagas
3. Aplica a vagas
4. Salva em applications table
5. User vê histórico na dashboard
```

### Rastreamento de vagas:
- Verá todas as vagas em que se candidatou
- Verá status (pending, viewed, accepted)
- Verá data de candidatura
- Verá score de relevância (IA)

---

## 📊 Estrutura do Banco

```sql
users (contas de usuários)
├── id (UUID)
├── email
├── password_hash
├── display_name
└── preferences (JSON)

applications (candidaturas)
├── id (UUID)
├── user_id → users
├── job_id → jobs
├── company_name
├── job_title
├── status (pending/viewed/accepted)
├── applied_at
└── ai_score

jobs (cache de vagas)
├── id (job_id do LinkedIn)
├── title
├── company_name
├── location
├── has_easy_apply
└── retrieved_at

linkedin_auth (cookies)
├── user_id → users
├── encrypted_cookies
└── cookies_expiry

resumes (currículos)
├── user_id → users
├── file_name
├── text_content
└── created_at
```

---

## 🐛 Troubleshooting

### "Failed to fetch"
```
→ Verificar se backend está rodando
→ curl http://localhost:5000/health
→ Verificar CORS em app.ts
```

### "SUPABASE_URL not found"
```
→ Editar .env corretamente
→ Reiniciar backend: npm run dev
→ Verificar espaços em branco
```

### Tabelas não criadas
```
→ SQL Editor → Pegar SUPABASE_SETUP.sql
→ Executar linha por linha se houver erro
→ Verificar erros no Supabase logs
```

### Dados não persistem
```
→ Verificar RLS policies
→ Verificar se user_id está correto
→ Checar logs: curl com verbose
```

---

## 📚 Documentação Supabase

- **Docs:** https://supabase.com/docs
- **Auth:** https://supabase.com/docs/guides/auth
- **Database:** https://supabase.com/docs/guides/database
- **SQL:** https://supabase.com/docs/guides/sql-editor

---

## ✨ Próximo Passo

Depois que o Supabase estiver funcionando, você verá:

1. ✅ Login persisted
2. ✅ Histórico de candidaturas
3. ✅ Dashboard com stats reais
4. ✅ Rastreamento de vagas

**Status:** Aguardando suas credenciais do Supabase! 🚀
