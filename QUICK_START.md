# 🚀 Quick Start - Subir Localmente em 5 Minutos

## ⚠️ Importante

Puppeteer é muito pesado para instalar via npm (precisa baixar Chromium ~300MB). Se a instalação travar, faça o seguinte:

## Opção 1: Skip Puppeteer (Teste rápido)

```bash
# 1. Abra um terminal na pasta backend
cd C:\Users\Lucas\Projetos\EasyApplyOperacao\backend

# 2. Instale dependências SEM puppeteer
npm install --ignore-scripts --legacy-peer-deps

# 3. Remova as linhas de puppeteer do package.json temporariamente
# (OU use o comando abaixo para instalar só o essencial)

npm install express typescript dotenv cors cookie-parser zod bcryptjs jsonwebtoken --legacy-peer-deps
npm install -D @types/express @types/node ts-node @jest/globals jest ts-jest

# 4. Rode o servidor (sem LinkedIn, jobs, ou apply - API básica apenas)
npx ts-node src/index.ts
```

## Opção 2: Instalação Completa (Recomendado, mas demora)

```bash
# Terminal 1 - Backend
cd C:\Users\Lucas\Projetos\EasyApplyOperacao\backend
npm install --legacy-peer-deps
npm run dev
# Espere 5-10 minutos pelo Puppeteer download

# Terminal 2 - Frontend
cd C:\Users\Lucas\Projetos\EasyApplyOperacao\frontend
npm install
npm run dev
```

## Opção 3: Teste Apenas Frontend

```bash
# Terminal 1 - Frontend
cd C:\Users\Lucas\Projetos\EasyApplyOperacao\frontend
npm install
npm run dev

# Abra http://localhost:5173 no navegador
# Frontend vai tentar conectar na API, mas como backend não está rodando,
# verá erros (isso é esperado para teste de UI apenas)
```

## Qual Escolher?

| Opção | Tempo | Features | Recomendado |
|-------|-------|----------|-----------|
| **1 (Skip Puppeteer)** | 5 min | Auth básico, API estrutura | ✅ Testes rápidos |
| **2 (Completo)** | 20-30 min | Tudo + LinkedIn automation | ✅ Teste completo |
| **3 (Frontend Only)** | 5 min | UI/UX apenas | ✅ Design review |

---

## 🎯 Teste Recomendado (Opção 1 + 3)

### Terminal 1: Backend Mínimo (Opção 1)
```bash
cd backend
npm install express typescript --legacy-peer-deps
npm install -D ts-node @types/node @types/express
npx ts-node src/index.ts
```

### Terminal 2: Frontend
```bash
cd frontend
npm install
npm run dev
```

### No Navegador:
```
http://localhost:5173
```

---

## ✅ O que Funciona?

### Com Opção 1 (Backend Mínimo)
- ✅ Frontend carrega
- ✅ UI responsiva
- ✅ Formulários
- ✅ Componentes
- ❌ Autenticação (precisa Supabase)
- ❌ LinkedIn
- ❌ Jobs/Apply

### Com Opção 2 (Completo)
- ✅ Tudo acima
- ✅ Auth funcional (precisa Supabase key)
- ✅ LinkedIn connection
- ✅ Job search
- ✅ Manual apply

---

## 🔑 Configuração Mínima

### Para Autenticação Funcionar:
1. Crie conta em https://supabase.com
2. Crie novo projeto
3. Vá em Settings → API
4. Copie `SUPABASE_URL` e `SUPABASE_ANON_KEY`
5. Atualize `.env`:
```
SUPABASE_URL=your-url-aqui
SUPABASE_ANON_KEY=your-key-aqui
```

### Para AI Scoring Funcionar:
1. Crie conta em https://platform.openai.com
2. Gere uma API key
3. Atualize `.env`:
```
OPENAI_API_KEY=sk-seu-key-aqui
```

---

## 🐛 Troubleshooting

### "npm ERR! code ERESOLVE"
```bash
npm install --legacy-peer-deps
```

### "Port 5000 already in use"
```bash
# Mude a porta em .env
PORT=3001
```

### "Cannot find module"
```bash
# Limpe node_modules e reinstale
rm -r node_modules package-lock.json
npm install --legacy-peer-deps
```

### Puppeteer não baixa
```bash
# Pule Puppeteer por enquanto
npm install --ignore-scripts
```

---

## 📝 URLs Importantes

- **Frontend:** http://localhost:5173
- **Backend API:** http://localhost:5000
- **Health Check:** http://localhost:5000/health
- **Supabase:** https://supabase.com
- **OpenAI:** https://platform.openai.com

---

## 🎬 Teste Rápido (2 minutos)

```bash
# Terminal 1
cd backend && npm install express typescript --legacy-peer-deps && npx ts-node src/index.ts

# Terminal 2
cd frontend && npm install && npm run dev

# Browser
http://localhost:5173
```

Pronto! Frontend deve carregar em segundos! 🎉

---

## ⏭️ Próximos Passos

1. **Frontend teste:** Clique em torno, veja UI
2. **Auth setup:** Configure Supabase key
3. **Backend teste:** Teste endpoints com Postman
4. **Full test:** Rode Opção 2 completa
5. **Deploy:** Siga SETUP_GUIDE.md

---

**Boa sorte! 🚀**
