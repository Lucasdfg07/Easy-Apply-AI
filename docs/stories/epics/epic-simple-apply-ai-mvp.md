# EPIC: Simple Apply AI - LinkedIn MVP

**Epic ID:** SAI-001
**Status:** Draft
**Priority:** P0 (Critical)
**Target Release:** Week 8 (April 2026)
**Owner:** @pm

---

## Epic Summary

Build a minimum viable product for Simple Apply AI that enables job seekers to automatically apply to LinkedIn jobs using AI-powered scoring and custom answer generation.

---

## Epic Scope

### In Scope
✅ User authentication (signup/login)
✅ LinkedIn OAuth integration
✅ Job search from LinkedIn
✅ AI job relevance scoring
✅ Manual one-click apply
✅ Scheduled auto-apply
✅ Application tracking dashboard
✅ Email notifications
✅ Basic analytics

### Out of Scope
❌ Multiple job boards
❌ Mobile app
❌ Interview prep
❌ Cover letter generation
❌ Browser extension
❌ Team features

---

## User Stories

### Story 1: User Authentication

**Story ID:** SAI-001-001
**Title:** Implement user registration & login system
**Type:** Feature
**Points:** 8

**Description:**
As a new user, I want to sign up with email/password and securely log in, so I can access the Simple Apply AI platform.

**Acceptance Criteria:**
- [ ] User can register with email + password
- [ ] Email verification required (send verification link)
- [ ] User can login with verified email
- [ ] Password reset flow implemented
- [ ] Passwords hashed with bcrypt (12 rounds)
- [ ] JWT tokens issued (15 min expiry)
- [ ] Refresh tokens (30 day expiry)
- [ ] Logout clears tokens
- [ ] Rate limiting on login attempts (5 failed → 15 min lockout)

**Technical Notes:**
- Use Supabase Auth for JWT management
- Email via SendGrid
- HTTPS only
- Secure cookies (HttpOnly, Secure flags)

---

### Story 2: LinkedIn Browser Session Login

**Story ID:** SAI-001-002
**Title:** Implement LinkedIn login via browser session (secure cookie-based)
**Type:** Feature
**Points:** 5

**Description:**
As a user, I want to securely log into LinkedIn through the app, so the app can apply to jobs on my behalf with my session.

**Acceptance Criteria:**
- [ ] Modal/popup for LinkedIn login (embedded browser)
- [ ] User logs into LinkedIn directly (in iframe/webview)
- [ ] After login, capture session cookies
- [ ] Encrypt and store cookies in database (AES-256)
- [ ] Verify cookies work (test fetch with cookies)
- [ ] Handle cookie expiry (prompt to re-login after 30 days)
- [ ] Secure storage (never log cookies, no plaintext)
- [ ] Logout clears cookies from database
- [ ] Error handling (login failure, timeout)
- [ ] No credentials stored (only cookies)
- [ ] Test with real LinkedIn account (sandbox account)

**Technical Notes:**
- Use Puppeteer with stealth plugin (avoid detection)
- Store encrypted session cookies in DB
- Cookie refresh: prompt user to re-login if expired
- Headless browser: run in background, no user interaction needed
- HTTPS only
- Encryption: crypto-js AES-256

---

### Story 3: Database Schema & Setup

**Story ID:** SAI-001-003
**Title:** Design and implement PostgreSQL database schema
**Type:** Infrastructure
**Points:** 5

**Description:**
Set up PostgreSQL database with all tables needed for user data, preferences, jobs, and applications.

**Acceptance Criteria:**
- [ ] All 10 tables created (users, linkedin_auth, preferences, resumes, jobs, applications, etc)
- [ ] Proper indexes on foreign keys and search columns
- [ ] Constraints (unique emails, NOT NULL, foreign keys)
- [ ] Soft deletes implemented (deleted_at)
- [ ] Migration system set up (Knex or TypeORM)
- [ ] Database connection pooling configured
- [ ] Backups automated (daily)
- [ ] Supabase project created
- [ ] Test data seeding script

**Technical Notes:**
- PostgreSQL 15
- Supabase managed instance
- Connection pooling: PgBouncer via Supabase
- Auto-backups: 14-day retention

---

### Story 4: User Preferences Configuration

**Story ID:** SAI-001-004
**Title:** Build preferences configuration UI and storage
**Type:** Feature
**Points:** 8

**Description:**
As a user, I want to configure my job search preferences (title, location, salary, level), so the app knows what jobs to target.

**Acceptance Criteria:**
- [ ] Preferences form created (React component)
- [ ] Job title keywords input (multi-select)
- [ ] Location input (geocoding, autocomplete)
- [ ] Salary range slider (min/max)
- [ ] Experience level selection (entry/mid/senior/director)
- [ ] Employment type checkboxes (full-time, contract, freelance)
- [ ] Companies to exclude (optional)
- [ ] Companies to include only (optional)
- [ ] Save/update preferences to database
- [ ] Validation before save
- [ ] Success/error messages
- [ ] Mobile responsive
- [ ] Form can be edited multiple times

**Technical Notes:**
- Use React Hook Form
- Form validation with Zod
- Geocoding: use Google Maps API or Mapbox
- Preferences endpoint: PUT /preferences

---

### Story 5: Resume Upload & Parsing

**Story ID:** SAI-001-005
**Title:** Implement resume upload and text extraction
**Type:** Feature
**Points:** 8

**Description:**
As a user, I want to upload my resume, so the app can use it for job matching and application answers.

**Acceptance Criteria:**
- [ ] Resume upload UI (drag-and-drop, file picker)
- [ ] Accepted formats: PDF, DOCX, TXT
- [ ] File size limit: 5MB
- [ ] Extract text from PDF/DOCX
- [ ] Store resume file in S3 with private ACL
- [ ] Store extracted text in database
- [ ] Display resume preview (text)
- [ ] Allow re-upload (replace previous)
- [ ] Delete resume option
- [ ] Security: virus scan uploaded files
- [ ] Error handling for corrupted files

**Technical Notes:**
- PDF parsing: pdf-parse or pdfjs
- DOCX parsing: docx or mammoth
- File storage: AWS S3 or Supabase Storage
- Virus scanning: ClamAV or external service
- Backend: POST /users/resume

---

### Story 6: LinkedIn Job Search Web Scraping (Easy Apply Only)

**Story ID:** SAI-001-006
**Title:** Scrape LinkedIn jobs with Easy Apply filter
**Type:** Feature
**Points:** 8

**Description:**
As the system, I want to scrape LinkedIn jobs and filter for Easy Apply only, so we can automatically apply to suitable jobs.

**Acceptance Criteria:**
- [ ] Puppeteer headless browser initialized
- [ ] Navigate to LinkedIn jobs/search page
- [ ] Use user's session cookies (authenticated)
- [ ] Search with keywords + location filters
- [ ] Parse job listings (ID, title, company, location, salary, description)
- [ ] Identify "Easy Apply" button on each job
- [ ] Filter: Only jobs with Easy Apply enabled
- [ ] Extract job details from job card
- [ ] Pagination support (load more jobs)
- [ ] Cache job data in Redis (24h expiry)
- [ ] Handle LinkedIn blocks (captcha, rate limits)
- [ ] Pause if account at risk
- [ ] Error logging and monitoring
- [ ] Test with various search criteria

**Technical Notes:**
- Browser: Puppeteer with stealth plugin
- Delays: 2-5 seconds between actions (random)
- Rate limit: 1 search per 30 seconds
- Easy Apply selector: Find "Easy Apply" button on job
- Caching: Redis with 24h TTL
- Monitoring: log all scrape runs, errors, blocks

---

### Story 7: AI Job Relevance Scoring

**Story ID:** SAI-001-007
**Title:** Implement AI scoring using OpenAI
**Type:** Feature
**Points:** 8

**Description:**
As the system, I want to score job relevance using AI, so we only apply to suitable jobs.

**Acceptance Criteria:**
- [ ] OpenAI API integrated (GPT-4o)
- [ ] Scoring prompt: evaluate job match 0-100
- [ ] Input: job details + user preferences + resume
- [ ] Output: score (0-100) + brief reason
- [ ] Cache scores for same job (Redis)
- [ ] Batch scoring for multiple jobs
- [ ] Cost optimization: ~$0.01 per job
- [ ] Error handling: fallback score if API fails
- [ ] Log all scoring decisions
- [ ] Dashboard to see scores
- [ ] Threshold configurable (default 70+)

**Technical Notes:**
- Model: GPT-4o (latest)
- Prompt engineering: detailed instructions
- Temperature: 0.3 (consistent)
- Caching: same job → use cached score
- Rate limiting: 5 scores per hour max

---

### Story 8: Manual One-Click Apply (Easy Apply)

**Story ID:** SAI-001-008
**Title:** Implement manual Easy Apply job application via web scraping
**Type:** Feature
**Points:** 8

**Description:**
As a user, I want to apply to a specific Easy Apply job with one click, so I can quickly apply without manual LinkedIn interaction.

**Acceptance Criteria:**
- [ ] Job detail page shows "Apply" button
- [ ] Click apply → shows AI score first
- [ ] If score < 70: warn user, ask confirm
- [ ] Check: has user already applied?
- [ ] Navigate to job on LinkedIn using Puppeteer
- [ ] Locate "Easy Apply" button
- [ ] Click "Easy Apply" button
- [ ] Auto-fill pre-populated fields (resume, phone, etc)
- [ ] If custom questions: generate answers with AI
- [ ] Click final "Submit" button
- [ ] Verify application success
- [ ] Log application to database
- [ ] Show confirmation message
- [ ] Update dashboard immediately
- [ ] Handle failures (job not Easy Apply, already applied, etc)

**Technical Notes:**
- Endpoint: POST /apply/manual
- Puppeteer with user's session cookies
- Selectors: Hardcoded for Easy Apply flow (may need updates)
- Answer generation: OpenAI GPT-4o (for custom questions)
- Database: insert to applications table
- Rate limit: 1 apply per 30 seconds (safety)
- Error handling: Job not Easy Apply, duplicate, blocked

---

### Story 9: Auto-Apply Scheduling & Execution

**Story ID:** SAI-001-009
**Title:** Implement scheduled automatic applications
**Type:** Feature
**Points:** 13

**Description:**
As a user, I want the app to auto-apply to jobs on a schedule, so I don't have to do anything.

**Acceptance Criteria:**
- [ ] Frequency selection: hourly, daily, weekly
- [ ] Enable/disable auto-apply toggle
- [ ] Schedule UI to pick time of day
- [ ] Bull queue set up (Redis)
- [ ] Cron jobs created for each frequency
- [ ] Search LinkedIn for matching jobs
- [ ] Score all jobs (batch with OpenAI)
- [ ] Filter: score > threshold + not already applied
- [ ] For each matching job: auto-apply (1 per 5 min to avoid detection)
- [ ] Log batch run (jobs_found, jobs_applied, errors)
- [ ] Send summary email after batch
- [ ] Handle failures gracefully (retry)
- [ ] Queue status visible in dashboard
- [ ] Can trigger manual run immediately
- [ ] Prevent duplicate applications

**Technical Notes:**
- Queue: Bull on Redis
- Scheduling: node-cron or Bull scheduling
- Rate limit: 10 applies per hour
- Batch size: 10-20 jobs per run
- Retry logic: exponential backoff
- Monitoring: log all runs to database

---

### Story 10: Application Status Tracking

**Story ID:** SAI-001-010
**Title:** Track and sync application status from LinkedIn
**Type:** Feature
**Points:** 8

**Description:**
As a user, I want to see the status of my applications (pending, viewed, message received), so I can know which ones are being reviewed.

**Acceptance Criteria:**
- [ ] Poll LinkedIn API every 12 hours
- [ ] Get application status: pending/viewed/message/accepted/rejected
- [ ] Count profile views per application
- [ ] Detect messages received (notifications)
- [ ] Update applications table with latest status
- [ ] Show timeline of status changes
- [ ] Email notification on message/view (optional)
- [ ] Dashboard shows status breakdown
- [ ] Manual sync button (user can trigger)
- [ ] Error handling (LinkedIn API issues)
- [ ] Track metrics: response rate, view rate

**Technical Notes:**
- Endpoint: GET /applications/{id}
- Polling frequency: every 12 hours
- Can use Bull queue for async sync
- Database: update applications.status
- Notifications: SendGrid email

---

### Story 11: Dashboard & Analytics

**Story ID:** SAI-001-011
**Title:** Build dashboard with application tracking and analytics
**Type:** Feature
**Points:** 13

**Description:**
As a user, I want a dashboard showing my applications, stats, and insights, so I can track progress.

**Acceptance Criteria:**
- [ ] Dashboard homepage with summary widgets
- [ ] Total applications count
- [ ] Last 7-day trend (applications by day)
- [ ] Status breakdown: pending/viewed/message/applied
- [ ] Top 10 companies hiring
- [ ] Top job titles applied to
- [ ] Response rate percentage
- [ ] Application history table (sortable, filterable)
- [ ] Detail view for each application
- [ ] Filter by status, date, company
- [ ] Charts: Recharts for visualizations
- [ ] Mobile responsive
- [ ] Real-time updates (React Query)
- [ ] Export data as CSV

**Technical Notes:**
- Frontend: React + React Query
- Charts: Recharts (lightweight)
- Data refresh: every 5 minutes (manual)
- Endpoints: GET /analytics/dashboard, GET /analytics/funnel
- Performance: optimize queries with indexes

---

### Story 12: Email Notifications

**Story ID:** SAI-001-012
**Title:** Implement email notifications for applications and status
**Type:** Feature
**Points:** 5

**Description:**
As a user, I want to receive email notifications, so I stay updated on important events.

**Acceptance Criteria:**
- [ ] Welcome email on signup
- [ ] Email verification required
- [ ] Daily digest email (if auto-apply enabled)
  - [ ] Jobs applied today
  - [ ] New messages received
  - [ ] Profile views
- [ ] Notification on message received
- [ ] Notification on profile viewed (daily digest)
- [ ] Unsubscribe link in all emails
- [ ] Email templates HTML formatted
- [ ] SendGrid integration
- [ ] Errors logged, don't crash app
- [ ] Respect user preferences (opt-in/out)

**Technical Notes:**
- Email service: SendGrid
- Templates: Handlebars
- Service: NotificationService
- Endpoint: POST /notifications/preferences
- Scheduling: Bull queue for digest

---

### Story 13: Error Handling & Edge Cases

**Story ID:** SAI-001-013
**Title:** Implement comprehensive error handling and edge case handling
**Type:** Infrastructure
**Points:** 8

**Description:**
As a system, I want to handle errors gracefully, so the app is robust and user-friendly.

**Acceptance Criteria:**
- [ ] All API errors return proper HTTP status codes
- [ ] Error messages are user-friendly (not technical)
- [ ] Errors logged to Sentry for monitoring
- [ ] Retry logic for transient failures
- [ ] Circuit breaker for external APIs (LinkedIn, OpenAI)
- [ ] Handle duplicate applications
- [ ] Handle expired LinkedIn tokens (auto-refresh)
- [ ] Handle rate limiting gracefully
- [ ] Session timeout handling
- [ ] Network error handling
- [ ] File upload errors (size, format, virus)
- [ ] Database connection errors
- [ ] Testing: error scenarios in unit tests

**Technical Notes:**
- Error handling middleware in Express
- Status codes: 400, 401, 403, 404, 429, 500, 503
- Logging: Pino + Sentry
- Retry strategy: exponential backoff
- Circuit breaker: node-breaker or similar

---

### Story 14: Security & Compliance

**Story ID:** SAI-001-014
**Title:** Implement security best practices and GDPR compliance
**Type:** Infrastructure
**Points:** 8

**Description:**
As a platform, I want to protect user data and comply with regulations, so users trust us.

**Acceptance Criteria:**
- [ ] Data encryption at rest (AES-256)
- [ ] HTTPS for all communication
- [ ] Secure password hashing (bcrypt 12 rounds)
- [ ] JWT token management
- [ ] Encrypted LinkedIn token storage
- [ ] No sensitive data in logs
- [ ] GDPR: consent on signup
- [ ] GDPR: data export endpoint
- [ ] GDPR: delete account endpoint
- [ ] GDPR: privacy policy linked
- [ ] Security headers: HSTS, CSP, X-Frame-Options
- [ ] SQL injection prevention (parameterized queries)
- [ ] XSS prevention (input sanitization)
- [ ] CSRF protection (tokens)
- [ ] Rate limiting on all endpoints
- [ ] Input validation on all forms
- [ ] Security audit (OWASP top 10)

**Technical Notes:**
- Encryption: bcryptjs, crypto-js
- JWT: RS256 algorithm
- Helmet.js for security headers
- Express validator for input validation
- GDPR resources: docs/legal/privacy.md

---

### Story 15: Testing & Quality Assurance

**Story ID:** SAI-001-015
**Title:** Build test suite and establish QA practices
**Type:** Infrastructure
**Points:** 13

**Description:**
As a team, we want comprehensive testing to catch bugs early and ensure quality.

**Acceptance Criteria:**
- [ ] Unit tests for all services (Jest)
- [ ] Integration tests for API endpoints
- [ ] E2E tests for critical user flows (Cypress)
- [ ] Test coverage: >80% for critical paths
- [ ] All tests passing in CI/CD
- [ ] Mock external APIs (LinkedIn, OpenAI)
- [ ] Test data seeding
- [ ] Performance tests for job search
- [ ] Load testing (100 concurrent users)
- [ ] Security tests (OWASP)
- [ ] Accessibility tests (a11y)
- [ ] Manual QA checklist
- [ ] Bug reporting template

**Technical Notes:**
- Testing framework: Jest
- E2E: Cypress
- Mocking: nock for HTTP, jest.mock
- Coverage tool: c8
- CI/CD: GitHub Actions
- Performance: Artillery for load testing

---

### Story 16: Deployment & Operations

**Story ID:** SAI-001-016
**Title:** Set up deployment pipeline and operations
**Type:** Infrastructure
**Points:** 8

**Description:**
As a team, we want automated deployment and monitoring, so we can release confidently.

**Acceptance Criteria:**
- [ ] Frontend deployed on Vercel
- [ ] Backend deployed on Railway/Render
- [ ] Database on Supabase
- [ ] Redis on Upstash
- [ ] GitHub Actions CI/CD pipeline
- [ ] Environment variables configured
- [ ] Health check endpoint (/health)
- [ ] Monitoring: Sentry + PostHog
- [ ] Logging: Pino + Google Cloud Logging
- [ ] Database backups automated
- [ ] Disaster recovery plan
- [ ] Rollback procedure documented
- [ ] Secrets management (no hardcoded keys)

**Technical Notes:**
- CI/CD: GitHub Actions
- Frontend: Vercel auto-deploy
- Backend: Railway auto-deploy
- Database: Supabase managed
- Monitoring: Sentry + PostHog
- Logs: Google Cloud Logging

---

## Epic Timeline

```
Week 1-2: Stories 1, 3 (Auth + DB)
Week 3-4: Stories 2, 4, 5 (LinkedIn + Preferences)
Week 5-6: Stories 6, 7, 8 (Search + AI + Manual Apply)
Week 7: Stories 9, 10, 11, 12 (Auto-apply + Tracking + Dashboard)
Week 8: Stories 13, 14, 15, 16 (QA + Security + Deployment)
```

---

## Success Criteria

### MVP Launch Checklist
- [x] PRD completed
- [x] Architecture documented
- [x] Epic created with 16 stories
- [ ] All 16 stories completed
- [ ] Test coverage >80%
- [ ] Security audit passed
- [ ] 10+ beta users testing
- [ ] No critical bugs remaining
- [ ] Documentation complete

### KPIs to Track
- User signup rate
- LinkedIn OAuth success rate
- Auto-apply execution rate
- Application success rate (% that get responses)
- User retention (week 1, week 2)
- NPS score

---

## Dependencies

- PostgreSQL 15
- Node.js 20+
- React 19+
- LinkedIn API v2 access
- OpenAI API key
- Supabase project
- Redis instance

---

## Risks & Mitigation

| Risk | Impact | Mitigation |
|------|--------|-----------|
| LinkedIn API changes | High | Monitor API, version pinning, feature flags |
| OpenAI costs spike | Medium | Usage limits, cost caps, optimization |
| User detection (spam) | Medium | Rate limiting, custom answers, monitoring |
| Performance issues | Medium | Load testing, caching, optimization |
| Data security breach | High | Encryption, security audit, insurance |

---

**Epic Created by:** @aios-master
**Date:** 2026-02-22
**Version:** 1.0
