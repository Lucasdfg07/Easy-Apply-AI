# 📋 Fluxo de Candidaturas - Simple Apply AI

## 🎯 O que você verá na Dashboard

### 1. Ao fazer Login
```
Bem-vindo, seu@email.com!

📊 Estatísticas
├── Total de candidaturas: 0
├── Pendentes: 0
├── Visualizadas: 0
├── Mensagens recebidas: 0
├── Aceitas: 0
└── Taxa de conversão: 0%
```

### 2. Depois de buscar vagas
```
Buscar Vagas
├── Filtrar por: Desenvolvedor Full Stack
├── Localização: São Paulo
└── Resultados encontrados: 25 vagas com Easy Apply
```

### 3. Depois de se candidatar
```
Minhas Candidaturas (últimas 10)
├─ Senior Developer @ Tech Corp
│  ├─ Status: Pendente ⏳
│  ├─ Data: 22/02/2026 às 14:30
│  ├─ Score IA: 85%
│  └─ Relevância: Muito alta ✅
│
├─ Backend Engineer @ StartUp
│  ├─ Status: Visualizada 👀
│  ├─ Data: 22/02/2026 às 14:15
│  ├─ Score IA: 72%
│  └─ Relevância: Alta
│
└─ Frontend Developer @ Design Co
   ├─ Status: Mensagem recebida 💬
   ├─ Data: 21/02/2026 às 10:45
   ├─ Score IA: 68%
   └─ Relevância: Média
```

---

## 🔄 Fluxo Completo de Candidatura

```
┌─────────────────────────────────────────────────────┐
│ 1. USUÁRIO FAZ LOGIN                                │
│    └─ Credenciais salvas no Supabase                │
└─────────────────────────────────────────────────────┘
                         ↓
┌─────────────────────────────────────────────────────┐
│ 2. USUÁRIO CONFIGURA PREFERÊNCIAS                   │
│    ├─ Títulos de trabalho desejados                 │
│    ├─ Localizações                                  │
│    ├─ Faixa salarial                                │
│    ├─ Tipos de contrato                             │
│    └─ Threshold de score IA                         │
└─────────────────────────────────────────────────────┘
                         ↓
┌─────────────────────────────────────────────────────┐
│ 3. BUSCAR VAGAS (Manual ou Auto)                    │
│    ├─ Sistema conecta via Puppeteer ao LinkedIn     │
│    ├─ Filtra por "Easy Apply" APENAS                │
│    ├─ Extrai: Título, Empresa, Localização, URL    │
│    └─ Salva em tabela 'jobs'                        │
└─────────────────────────────────────────────────────┘
                         ↓
┌─────────────────────────────────────────────────────┐
│ 4. IA AVALIA RELEVÂNCIA                             │
│    ├─ OpenAI compara currículo com vaga            │
│    ├─ Retorna score 0-100                           │
│    ├─ Filtra por threshold do usuário               │
│    └─ Armazena score na tabela 'jobs'               │
└─────────────────────────────────────────────────────┘
                         ↓
┌─────────────────────────────────────────────────────┐
│ 5. CANDIDAR (Manual ou Automático)                  │
│    ├─ Sistema usa Puppeteer para clicar em "Apply"  │
│    ├─ Preenche formulário Easy Apply (se houver)    │
│    ├─ Envia candidatura                             │
│    └─ Insere registro em 'applications'             │
│       ├─ status: 'pending'                          │
│       ├─ applied_at: AGORA                          │
│       ├─ ai_score: 85                               │
│       └─ match_reason: "Você tem 5 anos de exp..."  │
└─────────────────────────────────────────────────────┘
                         ↓
┌─────────────────────────────────────────────────────┐
│ 6. RASTREAMENTO EM TEMPO REAL                       │
│    ├─ Sistema monitora página do LinkedIn           │
│    ├─ Detecta status da candidatura:                │
│    │  ├─ "Viewed" → Status = viewed                 │
│    │  ├─ "Message" → Status = message               │
│    │  ├─ "Accepted" → Status = accepted             │
│    │  └─ "Rejected" → Status = rejected             │
│    └─ Atualiza tabela 'applications' automaticamente│
└─────────────────────────────────────────────────────┘
                         ↓
┌─────────────────────────────────────────────────────┐
│ 7. DASHBOARD ATUALIZA                               │
│    ├─ Mostra todas as candidaturas com status       │
│    ├─ Calcula estatísticas em tempo real:           │
│    │  ├─ Taxa de visualização (viewed/total)        │
│    │  ├─ Taxa de mensagens (message/total)          │
│    │  ├─ Taxa de conversão (accepted/total)         │
│    │  └─ Score médio das vagas                      │
│    └─ Usuário vê atualizações ao atualizar página   │
└─────────────────────────────────────────────────────┘
```

---

## 📊 Status das Candidaturas

| Status | Descrição | Ícone | Ação Esperada |
|--------|-----------|-------|---------------|
| **pending** | Candidatura enviada, aguardando resposta | ⏳ | Esperar resposta |
| **viewed** | Recrutador visualizou seu perfil | 👀 | Acompanhar |
| **message** | Recrutador enviou mensagem | 💬 | Responder |
| **accepted** | Vaga aceita / Entrevista marcada | ✅ | Preparar entrevista |
| **rejected** | Candidatura rejeitada | ❌ | Seguir em frente |

---

## 💾 Dados Salvos no Supabase

### Tabela: `users`
```
id: 550e8400-e29b-41d4-a716-446655440000
email: seu@email.com
password_hash: $2b$12$...
display_name: Seu Nome
email_verified: true
created_at: 2026-02-22T14:30:00Z
```

### Tabela: `applications`
```
id: 6ba7b810-9dad-11d1-80b4-00c04fd430c8
user_id: 550e8400-e29b-41d4-a716-446655440000
job_id: linkedin_job_12345
company_name: Tech Corp
job_title: Senior Developer
status: pending
applied_at: 2026-02-22T14:35:00Z
ai_score: 85
match_reason: "Você tem 8 anos de experiência em Node.js"
created_at: 2026-02-22T14:35:00Z
```

### Tabela: `jobs`
```
id: linkedin_job_12345
title: Senior Developer
company_name: Tech Corp
location: São Paulo, SP
salary: R$ 15k - 25k
has_easy_apply: true
job_url: https://linkedin.com/jobs/...
ai_score: 85
retrieved_at: 2026-02-22T14:30:00Z
```

---

## 🔍 Consultas que a Dashboard Executa

### 1. Carregar todas as candidaturas do usuário
```sql
SELECT * FROM applications
WHERE user_id = 'usuario_id'
ORDER BY applied_at DESC
LIMIT 10
```

### 2. Obter estatísticas
```sql
SELECT
  COUNT(*) as total,
  COUNT(*) FILTER (WHERE status = 'pending') as pending,
  COUNT(*) FILTER (WHERE status = 'viewed') as viewed,
  COUNT(*) FILTER (WHERE status = 'message') as message,
  COUNT(*) FILTER (WHERE status = 'accepted') as accepted,
  COUNT(*) FILTER (WHERE status = 'rejected') as rejected,
  (COUNT(*) FILTER (WHERE status = 'accepted') / COUNT(*) * 100) as conversion_rate
FROM applications
WHERE user_id = 'usuario_id'
```

### 3. Candidaturas por status
```sql
SELECT status, COUNT(*)
FROM applications
WHERE user_id = 'usuario_id'
GROUP BY status
```

---

## 🎯 Candidaturas com Web Scraper

### Como funciona:

1. **Puppeteer acessa LinkedIn** (com sua conta)
   ```
   → Faz login
   → Navega para página de vagas
   → Filtra por "Easy Apply"
   ```

2. **Extrai dados das vagas**
   ```
   → Título
   → Empresa
   → Localização
   → Salary (se mostrado)
   → Link para aplicar
   ```

3. **IA avalia relevância**
   ```
   → Compara com seu currículo
   → Gera score 0-100
   → Filtra por sua preferência
   ```

4. **Aplica automaticamente**
   ```
   → Clica em "Easy Apply"
   → Preenche campos simples
   → Envia candidatura
   → Registra em 'applications'
   ```

5. **Monitora resposta**
   ```
   → Verifica status periodicamente
   → Atualiza status em 'applications'
   → Notifica você na dashboard
   ```

---

## 📈 Métricas que você verá

### Dashboard Principal
```
📊 Candidaturas Totais: 47
├─ ⏳ Pendentes: 30
├─ 👀 Visualizadas: 12
├─ 💬 Mensagens: 3
├─ ✅ Aceitas: 1
└─ ❌ Rejeitadas: 1

📈 Taxa de Conversão: 2.1%
🔥 Mais Recente: Senior Dev @ Tech Corp (hoje 14:30)
```

### Gráfico de Score IA
```
Distribuição de Relevância

100-90: ████████░░ (8 vagas)
89-80:  ██████░░░░ (6 vagas)
79-70:  ████░░░░░░ (4 vagas)
69-60:  ██░░░░░░░░ (2 vagas)
```

---

## 🚀 Próximas Features

- [ ] Notificações por email quando receber mensagem
- [ ] Integração com WhatsApp
- [ ] Dashboard em tempo real (WebSocket)
- [ ] Agendamento automático de entrevistas
- [ ] Relatório semanal de progresso
- [ ] Análise de padrões (qual tipo de empresa mais responde)

---

## ✨ Resumo

**O que você pode fazer:**

1. ✅ Fazer login e ver histórico de candidaturas
2. ✅ Buscar novas vagas com filtros
3. ✅ Ver score de relevância (IA) para cada vaga
4. ✅ Se candidatar com 1 clique
5. ✅ Ver status de cada candidatura
6. ✅ Rastrear em tempo real quem viu/respondeu
7. ✅ Dashboard com estatísticas detalhadas

**Status Atual:**
- Backend: ✅ Pronto
- Frontend: ✅ Pronto
- Supabase: ⏳ Aguardando suas credenciais
- Rastreamento: ✅ Pronto

**Próximo Passo:** Configure o Supabase seguindo `SUPABASE_CONFIG.md` 🚀
