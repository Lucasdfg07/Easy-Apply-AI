# Simple Apply AI - Technical Architecture

**Document Type:** Architecture Design Document
**Version:** 1.0
**Date:** 2026-02-22
**Owner:** @aios-master

---

## 1. System Overview

```
┌─────────────────┐
│   React SPA     │
│  (Vercel CDN)   │
└────────┬────────┘
         │ HTTPS API
         ↓
┌──────────────────────────────────┐
│    Node.js Backend               │
│   (Railway/Render)               │
│                                  │
│  • Auth Service                  │
│  • User Management               │
│  • Job Search Service            │
│  • LinkedIn Integration          │
│  • AI Service (OpenAI)           │
│  • Apply Executor                │
│  • Queue Manager                 │
│  • Notification Service          │
└────────┬─────────────────────────┘
         │
    ┌────┼──────────────────┐
    ↓    ↓                  ↓
┌────────────────┐  ┌──────────────┐  ┌────────────┐
│ PostgreSQL     │  │ Redis Queue  │  │ OpenAI API │
│ (Supabase)     │  │ (Cache)      │  │ (External) │
└────────────────┘  └──────────────┘  └────────────┘
         ↑
    LinkedIn API v2
```

---

## 2. Technology Stack

### Frontend
```yaml
Framework: React 19 + TypeScript
Build: Vite
Styling: Tailwind CSS
State Management: React Query + Zustand
Form Handling: React Hook Form
Charts: Recharts
Auth: NextAuth.js / Auth0 (client-side)
Hosting: Vercel
```

### Backend
```yaml
Runtime: Node.js 20 LTS
Framework: Express.js
Language: TypeScript
Database: PostgreSQL 15
Cache/Queue: Redis 7
Authentication: Supabase (JWT)
API Documentation: OpenAPI/Swagger
Logging: Pino
Testing: Jest + Supertest
CI/CD: GitHub Actions
Hosting: Railway / Render
```

### External Services
```yaml
LinkedIn API: v2 (Official)
AI/LLM: OpenAI GPT-4o
Email: SendGrid / Mailgun
Monitoring: Sentry
Analytics: PostHog
```

---

## 3. Architecture Layers

### 3.1 Presentation Layer (Frontend)

**Location:** `/frontend` (Vercel)

**Components:**
- Authentication UI (signup, login, password reset)
- LinkedIn OAuth redirect handler
- Preferences form (job search criteria)
- Resume uploader
- Dashboard (main view)
- Application history
- Analytics view

**Key Features:**
- Client-side OAuth handling
- Real-time job count updates
- Responsive design (mobile-friendly)
- Progressive enhancement (works without JS)

**Technologies:**
- React 19
- TypeScript
- Tailwind CSS
- React Query (server state)
- Zustand (client state)

---

### 3.2 API Layer (Backend)

**Location:** `/backend` (Railway/Render)

**Base URL:** `https://api.simpleapply.ai`

**Core Routes:**

```
AUTH
├─ POST /auth/signup           # Register user
├─ POST /auth/login            # Login
├─ POST /auth/linkedin/callback # LinkedIn OAuth handler
├─ POST /auth/refresh          # Refresh JWT
└─ POST /auth/logout           # Logout

USER
├─ GET /users/me               # Current user profile
├─ PUT /users/me               # Update profile
├─ POST /users/resume          # Upload resume
└─ DELETE /users/me            # Delete account

PREFERENCES
├─ GET /preferences            # Get user preferences
├─ PUT /preferences            # Update preferences
├─ POST /preferences/validate  # Validate before save
└─ GET /preferences/templates  # Job search templates

JOBS
├─ GET /jobs/search            # Search LinkedIn jobs
│  └─ Query: title, location, salary, limit
├─ GET /jobs/:id               # Get specific job
├─ GET /jobs/saved             # User's saved jobs
└─ POST /jobs/sync             # Manual sync (admin)

APPLICATIONS
├─ POST /apply/manual          # Manual one-click apply
│  └─ Body: jobId
├─ GET /applications           # User's applications
├─ GET /applications/stats     # Stats (applied, viewed, etc)
├─ PUT /applications/:id/sync  # Sync status with LinkedIn
└─ DELETE /applications/:id    # Remove from tracking

AUTO-APPLY
├─ POST /auto-apply/enable     # Enable scheduler
├─ POST /auto-apply/disable    # Disable scheduler
├─ GET /auto-apply/status      # Current status
├─ POST /auto-apply/run-now    # Manual trigger
└─ GET /auto-apply/history     # Past runs

ANALYTICS
├─ GET /analytics/dashboard    # Dashboard data
├─ GET /analytics/funnel       # Conversion funnel
├─ GET /analytics/companies    # Top companies
└─ GET /analytics/trends       # Market trends

ADMIN
├─ GET /admin/queue-status     # Queue health
├─ POST /admin/queue/retry     # Retry failed jobs
└─ GET /admin/usage            # API usage stats
```

**Response Format:**
```json
{
  "success": true,
  "data": { /* payload */ },
  "error": null,
  "meta": {
    "timestamp": "2026-02-22T10:00:00Z",
    "version": "1.0"
  }
}
```

---

### 3.3 Service Layer

**Location:** `/backend/src/services`

**Key Services:**

#### AuthService
```typescript
- authenticate(email, password): Promise<JWT>
- validateToken(token): Promise<User>
- refreshToken(refreshToken): Promise<JWT>
- linkedinCallback(code): Promise<User>
```

#### LinkedInService
```typescript
- searchJobs(criteria): Promise<Job[]>
- getJobDetails(jobId): Promise<Job>
- applyToJob(jobId, answers): Promise<Application>
- getProfileStatus(): Promise<ProfileStatus>
- validateCredentials(): Promise<boolean>
```

#### AIService (OpenAI)
```typescript
- scoreJob(job, preferences): Promise<number> // 0-100
- generateCustomAnswer(job, resume, question): Promise<string>
- validateAnswerQuality(answer): Promise<QualityScore>
- optimizePreferences(history): Promise<Recommendations>
```

#### ApplyService
```typescript
- applyManual(userId, jobId): Promise<Application>
- applyAuto(userId, jobs[]): Promise<Application[]>
- retryFailed(applicationId): Promise<Application>
- trackStatus(applicationId): Promise<Status>
```

#### JobQueueService (Bull/Redis)
```typescript
- scheduleAutoApply(userId, frequency): Promise<Job>
- enqueueApplications(applications[]): Promise<void>
- processQueue(): Promise<void>
- getQueueStats(): Promise<QueueStats>
```

#### NotificationService
```typescript
- sendVerificationEmail(email): Promise<void>
- sendApplicationNotification(userId, job): Promise<void>
- sendDailyDigest(userId): Promise<void>
```

---

### 3.4 Data Layer

**Location:** `/backend/src/db`

**Database: PostgreSQL (Supabase)**

**Tables:**

```sql
-- Users table
users {
  id: UUID (PK)
  email: VARCHAR (unique)
  password_hash: VARCHAR
  display_name: VARCHAR
  avatar_url: VARCHAR
  created_at: TIMESTAMP
  updated_at: TIMESTAMP
  deleted_at: TIMESTAMP (soft delete)
}

-- LinkedIn authentication
linkedin_auth {
  id: UUID (PK)
  user_id: UUID (FK users.id)
  access_token: VARCHAR (encrypted)
  refresh_token: VARCHAR (encrypted)
  expires_at: TIMESTAMP
  created_at: TIMESTAMP
  updated_at: TIMESTAMP
}

-- User preferences
preferences {
  id: UUID (PK)
  user_id: UUID (FK users.id) (unique)
  job_titles: TEXT[] (array of keywords)
  locations: TEXT[] (array of location strings)
  min_salary: INTEGER
  max_salary: INTEGER
  experience_level: VARCHAR enum(entry, mid, senior, director)
  employment_type: VARCHAR[] enum(full_time, contract, freelance)
  companies_exclude: TEXT[] (don't apply to these)
  companies_only: TEXT[] (only these, or null = all)
  keywords_exclude: TEXT[] (exclude jobs with these)
  auto_apply_enabled: BOOLEAN
  auto_apply_frequency: VARCHAR enum(hourly, daily, weekly)
  created_at: TIMESTAMP
  updated_at: TIMESTAMP
}

-- Resume / About
resumes {
  id: UUID (PK)
  user_id: UUID (FK users.id)
  filename: VARCHAR
  file_url: VARCHAR (S3)
  text_content: TEXT (parsed text)
  file_size: INTEGER
  uploaded_at: TIMESTAMP
  is_primary: BOOLEAN
}

-- LinkedIn Jobs (cached)
jobs {
  id: UUID (PK)
  linkedin_job_id: VARCHAR (unique)
  title: VARCHAR
  company_name: VARCHAR
  company_linkedin_id: VARCHAR
  location: VARCHAR
  salary_min: INTEGER
  salary_max: INTEGER
  salary_currency: VARCHAR
  description: TEXT
  employment_type: VARCHAR
  experience_level: VARCHAR
  required_skills: TEXT[]
  job_url: VARCHAR
  date_posted: TIMESTAMP
  retrieved_at: TIMESTAMP (cache expiry)
  indexed: BOOLEAN
}

-- Applications (core tracking)
applications {
  id: UUID (PK)
  user_id: UUID (FK users.id)
  job_id: UUID (FK jobs.id)
  applied_at: TIMESTAMP
  status: VARCHAR enum(pending, viewed, message, rejected, accepted)
  status_updated_at: TIMESTAMP
  ai_score: NUMERIC (0-100)
  custom_answers_used: TEXT[] (which questions were answered with AI)
  linkedin_profile_views: INTEGER
  linkedin_message_received: BOOLEAN
  message_preview: TEXT
  notes: TEXT (user notes)
  created_at: TIMESTAMP
  updated_at: TIMESTAMP
}

-- Auto-apply execution history
auto_apply_runs {
  id: UUID (PK)
  user_id: UUID (FK users.id)
  batch_id: VARCHAR (unique per run)
  jobs_found: INTEGER
  jobs_filtered: INTEGER
  jobs_applied: INTEGER
  jobs_failed: INTEGER
  run_duration_ms: INTEGER
  status: VARCHAR enum(success, partial, failed)
  error_message: TEXT
  next_run_at: TIMESTAMP
  executed_at: TIMESTAMP
}

-- Job queue logs (for debugging)
queue_logs {
  id: UUID (PK)
  batch_id: VARCHAR
  job_id: VARCHAR
  user_id: UUID
  action: VARCHAR enum(enqueue, process, retry, complete, fail)
  result: JSON
  duration_ms: INTEGER
  created_at: TIMESTAMP
}

-- Audit log
audit_logs {
  id: UUID (PK)
  user_id: UUID
  action: VARCHAR
  resource_type: VARCHAR
  resource_id: VARCHAR
  details: JSON
  ip_address: VARCHAR
  created_at: TIMESTAMP
}
```

**Indexes:**
```sql
CREATE INDEX idx_linkedin_auth_user_id ON linkedin_auth(user_id);
CREATE INDEX idx_preferences_user_id ON preferences(user_id);
CREATE INDEX idx_resumes_user_id ON resumes(user_id);
CREATE INDEX idx_applications_user_id ON applications(user_id);
CREATE INDEX idx_applications_job_id ON applications(job_id);
CREATE INDEX idx_applications_status ON applications(status);
CREATE INDEX idx_auto_apply_runs_user_id ON auto_apply_runs(user_id);
CREATE INDEX idx_jobs_retrieved_at ON jobs(retrieved_at);
```

---

## 4. Integration Points

### LinkedIn Web Scraping (Puppeteer)

**Authentication:**
- User logs in via browser modal (secure)
- Stores session cookies (encrypted in DB)
- Cookie refresh on expiry
- Headless Chrome automation

**Data Scraped:**
```
GET /jobs/search?keywords=...&location=...
  ↓ Filter: Easy Apply jobs only
  ↓ Extract: jobId, title, company, location, salary, description
  ↓ Check: "Easy Apply" button exists

POST /jobs/{jobId}/apply
  ↓ Click "Easy Apply" button
  ↓ Autofill pre-populated fields
  ↓ Submit application
  ↓ Confirm success
```

**Safety Measures:**
- User agents randomization
- Random delays between actions (2-5s)
- Max 5-10 applications per hour
- Monitor for captcha/blocks
- Pause if account at risk
- Detailed request logging

**Rate Limiting Strategy:**
- 1 request per 3-5 seconds
- 10 applications/hour max
- 50 applications/day max
- Break between sessions (random 1-4 hours)

### OpenAI API

**Model:** GPT-4o

**Usage:**

```typescript
// 1. Job Scoring
prompt: `Rate this job match (0-100) based on user preferences:
  Job: [title, company, skills]
  User: [experience, skills, preferences]`

// 2. Custom Answer Generation
prompt: `Generate a professional answer to this job application question:
  Question: [question text]
  Job: [job title, company]
  User Resume: [resume text]
  Be concise, specific, honest.`

// 3. Preference Optimization (future)
prompt: `Based on application history, suggest keyword improvements:
  Applied: [list of jobs]
  Responses: [list of outcomes]`
```

**Cost Optimization:**
- Cache for repeated jobs
- Batch scoring when possible
- Rate limit: 5 scores/apply per user/hour

---

## 5. Data Flow

### 5.1 User Registration & OAuth

```
User clicks "Sign up with LinkedIn"
  ↓
LinkedIn OAuth dialog
  ↓
User grants permissions
  ↓
LinkedIn returns auth code
  ↓
Backend: POST /auth/linkedin/callback
  ↓
Exchange code for access token
  ↓
Fetch LinkedIn profile (name, email)
  ↓
Create user record
  ↓
Store encrypted access_token
  ↓
Generate JWT (15 min expiry)
  ↓
Redirect to app with JWT
  ↓
Frontend stores JWT in secure cookie/localStorage
  ↓
User logged in ✅
```

### 5.2 Job Search & Apply Flow

```
1. USER SETS PREFERENCES
   - Job titles, location, salary, level
   - Stored in preferences table
   - AI scoring thresholds (default: 70+)

2. MANUAL APPLY
   User clicks "Apply"
     ↓
   Frontend: POST /apply/manual { jobId }
     ↓
   Backend:
     - Fetch job details from cache/API
     - Generate AI score
     - If score > threshold:
         - Generate custom answer (if required)
         - Call LinkedIn API: POST /applications
         - Log application
         - Send confirmation email
       Else:
         - Return "Below threshold" message
     ↓
   Frontend shows result
     ✅ Applied or ⛔ Not applied

3. AUTO-APPLY FLOW
   Every day/hour (user-configured):
     ↓
   Bull Queue: SearchAndApply job
     ↓
   Backend:
     - Search LinkedIn API for matching jobs
     - Score all jobs (batch with OpenAI)
     - Filter: score > threshold + not previously applied
     - Enqueue ApplyJob for each
     ↓
   Bull Queue: Process ApplyJob queue
     ↓
   For each job:
     - Generate custom answers (if needed)
     - Call LinkedIn API: POST /applications
     - Log to applications table
     - Rate limit: 1 job per 5 minutes
     ↓
   After batch completes:
     - Send user summary email
     - Log to auto_apply_runs table
     ✅ Done

4. STATUS TRACKING
   Every 12 hours:
     ↓
   Bull Queue: SyncApplicationStatus job
     ↓
   For each pending/viewed application:
     - Call LinkedIn API to get status
     - Check for messages
     - Update applications table
     ↓
   Send notification if: message received or profile viewed
     ✅ Done
```

---

## 6. Security Architecture

### 6.1 Authentication & Authorization

```
User Login
  ↓
Email + Password (bcrypt + salt)
  ↓
Generate JWT (RS256 signed)
  ├─ Payload: { sub: userId, email, iat, exp }
  ├─ Expiry: 15 minutes
  └─ Refresh token: 30 days
  ↓
Frontend: Store JWT in HttpOnly cookie
  ↓
Every API request:
  - Include JWT in Authorization header
  - Backend: Verify JWT signature
  - Extract userId, check permissions
  ↓
Expired JWT:
  - Frontend: POST /auth/refresh with refresh token
  - Backend: Issue new JWT
  ↓
On logout: Invalidate tokens (logout table)
```

### 6.2 Sensitive Data Encryption

```
LinkedIn Tokens:
- Encrypted at rest (AES-256-GCM)
- Encryption key in env var (rotate regularly)
- Decrypted only when used
- Never logged

Password:
- Hashed with bcrypt (12 rounds)
- Never stored in plain text
- Never transmitted in logs

Resume:
- Stored in S3 with private ACL
- Encrypted at rest
- Signed URLs (1 hour expiry)
- Served over HTTPS only
```

### 6.3 API Rate Limiting

```
By IP: 100 requests per minute
By User: 1000 requests per hour
By Endpoint:
  - /jobs/search: 50 req/hour
  - /apply/manual: 20 req/hour
  - /auth/login: 5 failed attempts → 15 min lockout

Apply Limits:
  - Auto-apply: 10 applications per hour max
  - Manual apply: 5 per minute (prevent spam)

LinkedIn API limits:
  - 300 requests per minute
  - Monitor usage, alert if >80%
```

### 6.4 GDPR Compliance

```
- Data: Only collect what's necessary
- Consent: Explicit opt-in for LinkedIn permissions
- Retention: Delete data after 90 days of inactivity
- Right to be forgotten: /users/me DELETE endpoint
- Data portability: /users/me/export endpoint (JSON)
- Privacy policy: Linked in signup
- Terms of service: Accepted at registration
```

---

## 7. Deployment Architecture

### Frontend (Vercel)

```
GitHub Repo
  ↓
Vercel auto-deploy on push to main
  ↓
Build: npm run build (Vite)
  ↓
Deploy to global CDN
  ↓
Environment vars: .env.production
  ↓
Domain: app.simpleapply.ai
  ↓
SSL/TLS: Vercel managed
```

### Backend (Railway / Render)

```
GitHub Repo (/backend directory)
  ↓
Railway/Render auto-deploy on push
  ↓
Build: npm ci && npm run build
  ↓
Deploy Docker container
  ↓
Environment vars: .env (secrets)
  ↓
Health check: GET /health
  ↓
Auto-scale: 2-5 containers (based on CPU/memory)
  ↓
Domain: api.simpleapply.ai
  ↓
SSL/TLS: Auto-renewed
```

### Database (Supabase)

```
PostgreSQL 15
  ↓
Automated backups (daily)
  ↓
Point-in-time recovery (14 days)
  ↓
Replicas: Read-only (optional scaling)
  ↓
Connection pooling: PgBouncer (via Supabase)
```

### Redis (Upstash)

```
Managed Redis instance
  ↓
For: Job queue + caching
  ↓
Auto-scaling: Upstash managed
  ↓
Persistence: AOF enabled
  ↓
Backup: Upstash automatic
```

---

## 8. Monitoring & Observability

### Logging

```typescript
// Pino logger configuration
{
  level: process.env.LOG_LEVEL || 'info',
  transport: {
    target: 'pino-stackdriver'  // Google Cloud Logging
  }
}

// Log levels
INFO: Normal operations
WARN: Potential issues (rate limit approaching)
ERROR: Recoverable errors (failed API call, retry)
FATAL: Unrecoverable (database down, immediate alert)
```

### Monitoring

```yaml
Sentry (Error Tracking):
  - Error rates per endpoint
  - Alert: >10 errors/minute
  - Performance: >5s response time

PostHog (Product Analytics):
  - User journeys
  - Feature adoption
  - Retention metrics

Health Checks:
  - GET /health → checks DB + Redis connectivity
  - Called every 30 seconds by uptime monitor
  - Alert if unhealthy
```

### Alerts

```
Critical:
  - Database down → PagerDuty immediate
  - Error rate > 5% → Slack #alerts
  - LinkedIn API down → Manual check

Warning:
  - Response time > 2s → Slack #monitoring
  - Queue backlog > 1000 → Slack #alerts
  - Redis memory > 80% → Slack #monitoring
```

---

## 9. Performance Targets

| Metric | Target | Rationale |
|--------|--------|-----------|
| Page Load | <2s | SPA, cached API |
| API Response | <500ms | Simple queries |
| Job Search | <2s | LinkedIn API limits |
| AI Scoring | <5s | OpenAI batch processing |
| Auto-apply run | <10 min | 10 applications per run |
| Database query | <100ms | Indexes optimized |
| File upload | <5s | Resume parsing async |

---

## 10. Scalability Plan

### Phase 1 (0-1000 users)
- Single backend instance
- Shared database
- Redis on Upstash
- No caching layer needed

### Phase 2 (1000-10000 users)
- 2-3 backend instances
- Database read replicas
- Redis cluster
- Add CDN caching for static

### Phase 3 (10000+ users)
- Kubernetes (K8s) deployment
- Database sharding by user_id
- Elasticsearch for job search
- Dedicated LinkedIn API account

---

## 11. Appendix

### API Documentation
Full OpenAPI spec: `/docs/api/openapi.yaml`

### Database Migrations
Schema version control: `/backend/db/migrations/`

### Environment Variables
```bash
# Backend
DATABASE_URL=postgresql://user:pass@host/db
REDIS_URL=redis://host:6379
JWT_SECRET=xxx
JWT_REFRESH_SECRET=yyy
LINKEDIN_CLIENT_ID=xxx
LINKEDIN_CLIENT_SECRET=yyy
OPENAI_API_KEY=xxx
SENDGRID_API_KEY=xxx

# Frontend
REACT_APP_API_URL=https://api.simpleapply.ai
REACT_APP_LINKEDIN_CLIENT_ID=xxx
```

---

**Document Created:** @aios-master
**Last Updated:** 2026-02-22
