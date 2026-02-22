# PRD: Simple Apply AI - LinkedIn MVP

**Status:** Draft → Ready
**Version:** 1.0
**Date:** 2026-02-22
**Owner:** @aios-master

---

## 1. Executive Summary

**Product Name:** Simple Apply AI
**Tagline:** "Automate your LinkedIn job applications with AI"

**Mission:** Empower job seekers to apply to relevant LinkedIn jobs automatically while maintaining personalized, quality applications through AI-generated custom answers.

**Core Value Proposition:**
- Users spend 2-3 hours/week searching & applying to jobs
- Simple Apply AI reduces this to 5 minutes of setup
- AI filtering ensures only relevant jobs are targeted
- Custom answers increase response rates vs generic applications

---

## 2. Product Overview

### 2.1 What is Simple Apply AI?

A web application that:
1. Authenticates users via LinkedIn OAuth
2. Searches LinkedIn jobs based on user preferences
3. AI-scores jobs for relevance (0-100 scale)
4. Auto-applies to high-relevance jobs with custom answers
5. Tracks application status on LinkedIn

### 2.2 Target User

**Primary Persona:** "Career-Focused Developer"
- Age: 25-40
- Technical background (software developer, data analyst, designer)
- Actively job searching (passive + active)
- Frustrated with manual application process
- Willing to pay for convenience

**Secondary Persona:** "Job Market Explorer"
- Not actively job searching but exploring market
- Wants data on what's available
- Values insights & analytics

---

## 3. Problem Statement

### Pain Points
1. **Time-Consuming:** Manual job search + application is 2-3 hours/week
2. **Repetitive:** Same resume, cover letter, answers for 100s of applications
3. **Inefficient Matching:** Apply to 50 jobs, maybe 2-3 are actually relevant
4. **No Tracking:** Don't know which companies viewed profile, who responded
5. **Discoveraging:** Low response rates because applications are generic

### Market Gap
- LinkedIn built for networking, not bulk applying
- No native bulk-apply tool
- Existing tools are expensive ($50-100/month) or limited
- **Opportunity:** Simple, AI-powered, affordable solution

---

## 4. Product Scope

### 4.1 In Scope (MVP - LinkedIn Only)

**Core Features:**
- User registration & email verification
- LinkedIn OAuth 2.0 integration
- Job preference configuration (title, location, salary, level)
- Resume/profile upload & parsing
- LinkedIn job search API integration
- AI job relevance scoring
- AI custom answer generation
- One-click manual apply
- Scheduled auto-apply (daily/weekly)
- Application tracking dashboard
- Basic analytics

**Integrations:**
- LinkedIn API v2 (official)
- OpenAI API (GPT-4o for answers)
- Supabase (auth + database)
- Redis (job queue)

**Platforms:**
- Web app (desktop first)
- Responsive design (mobile-friendly)

### 4.2 Out of Scope (v1)

- Multiple job boards (Indeed, ZipRecruiter, etc)
- Mobile apps (iOS/Android native)
- Interview prep module
- Profile optimization suggestions
- Team collaboration features
- Cover letter generation (only custom answers)
- Browser extension

---

## 5. User Personas & Use Cases

### Persona 1: "Active Searcher" (60% of users)

**Name:** Alex, 28, Software Developer

**Situation:**
- Recently laid off, actively job searching
- Applies to 5-10 jobs/day manually
- Spends 10+ hours/week on job applications

**Goal:**
- Apply to more jobs with less effort
- Increase interview callbacks
- Stay organized

**Use Case Flow:**
1. Sign up, link LinkedIn
2. Set preferences (Senior Dev, San Francisco, $150k+)
3. Upload resume
4. Enable auto-apply (daily at 9 AM)
5. Check dashboard each morning
6. Respond to interviews

**Expected Outcome:**
- 30+ applications/week (vs 10 manual)
- 3-5 interview callbacks (vs 0-1)
- Save 8 hours/week

---

### Persona 2: "Market Explorer" (30% of users)

**Name:** Jordan, 35, Engineering Manager

**Situation:**
- Not actively searching but curious about market
- Wants to know what opportunities exist
- Wants to understand salary ranges in market

**Goal:**
- Explore opportunities passively
- Understand market trends
- Be ready if right opportunity comes

**Use Case Flow:**
1. Sign up, link LinkedIn
2. Set preferences (broad: 5 locations, multiple levels)
3. Enable auto-apply (2-3x/week)
4. Monitor analytics dashboard
5. Review top companies hiring
6. Let applications pile up, respond to interesting ones

**Expected Outcome:**
- 50+ applications/month (passive)
- Insights on market trends
- Ready to move if opportunity arises

---

### Persona 3: "Career Changer" (10% of users)

**Name:** Casey, 32, Transitioning to Tech

**Situation:**
- Switching from non-tech to tech career
- Wants to maximize chances (quantity + quality)
- Budget-conscious but willing to pay for tools

**Goal:**
- Apply to entry/junior roles efficiently
- Get responses despite career change
- Learn what companies value

**Use Case Flow:**
1. Sign up, link LinkedIn
2. Set preferences (Junior/Entry level, open to contract)
3. Upload portfolio + resume (non-tech background)
4. Review AI scoring before each apply
5. Monitor responses, refine preferences
6. Track what works vs doesn't

**Expected Outcome:**
- 20-30 applications/week
- Better match quality (AI filters for open-minded companies)
- Feedback on career positioning

---

## 6. Acceptance Criteria

### MVP Success Metrics

| Metric | Target | Notes |
|--------|--------|-------|
| User Registration | 100 signups (week 1) | Beta/friends |
| LinkedIn OAuth | 90%+ success rate | Test error handling |
| Job Search | <2s response time | API performance |
| Auto-Apply | 5-10 jobs/day | Rate limit for safety |
| Response Rate | +30% vs manual | Track vs control group |
| User Retention | 60%+ after 2 weeks | Engagement check |
| Dashboard Load | <1s | UX requirement |
| AI Score Accuracy | 85%+ match | Manual validation |

### Quality Gates (Before Launch)

- [ ] All auth flows tested
- [ ] LinkedIn API integration stable
- [ ] AI scoring validated (85%+ accuracy)
- [ ] Security audit passed
- [ ] Rate limiting implemented
- [ ] Error handling comprehensive
- [ ] Dashboard responsive on mobile
- [ ] Documentation complete
- [ ] Beta testing with 10 users

---

## 7. Business Model

### Freemium Pricing (Future, not MVP)

**Free Tier:**
- 5 applications/month
- Manual apply only
- Basic dashboard
- Community support

**Pro ($9.99/month):**
- Unlimited applications
- Auto-apply scheduler
- AI scoring & custom answers
- Advanced analytics
- Email notifications
- Priority support

**Target:** 1000 free users → 200 paying (20% conversion) → $2000 MRR

### MVP Launch (Free)
- All features free for beta testing
- Pricing tier locked until v1.1

---

## 8. Technical Requirements

### Frontend Requirements
- React 19 + TypeScript
- Responsive (mobile-first design)
- Real-time dashboard updates
- OAuth redirect handling
- File upload (resume)
- Chart library (analytics)

### Backend Requirements
- Node.js + Express
- PostgreSQL database
- Redis queue
- LinkedIn API v2 integration
- OpenAI API integration
- JWT authentication
- Rate limiting middleware
- Email service (SendGrid/Mailgun)

### Security Requirements
- OAuth 2.0 (LinkedIn)
- JWT tokens (15 min expiry)
- Password hashing (bcrypt)
- HTTPS only
- Rate limiting (100 requests/min)
- Input validation & sanitization
- No credential storage (LinkedIn tokens auto-refresh)
- GDPR compliance ready

---

## 9. Timeline & Milestones

### Sprint 1 (Weeks 1-2): Foundation
- User auth (registration, email, password)
- Database schema
- LinkedIn OAuth flow
- Dashboard shell

### Sprint 2 (Weeks 3-4): Core Features
- Job search API integration
- Preferences configuration UI
- Resume upload & parsing
- Manual apply (one-click)
- Application tracking DB

### Sprint 3 (Weeks 5-6): Automation
- AI job scoring
- AI custom answer generation
- Job queue (scheduler)
- Auto-apply execution
- Email notifications

### Sprint 4 (Weeks 7+): Polish & Launch
- Analytics dashboard
- Error handling & edge cases
- Security hardening
- Beta testing
- Performance optimization
- Documentation
- Launch (limited beta)

**Target Launch:** Week 8 (April 2026)

---

## 10. Success Definition

### MVP is "Done" when:

✅ User can register & authenticate
✅ Can link LinkedIn account
✅ Can configure job preferences
✅ Can upload resume
✅ Can trigger manual apply
✅ Can see applied jobs in dashboard
✅ Can enable auto-apply scheduler
✅ Can see application status (pending/viewed)
✅ AI scoring works (80%+ accuracy)
✅ Custom answers are generated (reasonable quality)
✅ System handles 100+ users without issues
✅ No major security vulnerabilities

### v1 is "Success" when:

- 100+ users registered
- 20+ users applying daily
- 30%+ increase in response rate
- <1% bug reports
- System uptime 99%+
- User NPS > 40

---

## 11. Risks & Mitigation

| Risk | Impact | Probability | Mitigation |
|------|--------|-------------|-----------|
| LinkedIn blocks automation | High | Medium | Rate limit (5-10/hour), respawn approach |
| AI quality issues | Medium | Low | Manual validation phase, human review |
| Scaling costs (OpenAI) | Medium | Medium | Usage limits, cost caps, optimization |
| User data privacy | High | Low | GDPR compliance, no data sharing |
| LinkedIn API changes | Medium | Low | Monitor API docs, version pinning |
| Competitor (LinkedIn native) | Medium | Low | Speed to market, focus on UX |

---

## 12. Appendix

### A. Glossary

- **AI Scoring:** Algorithm that rates job match (0-100)
- **Custom Answer:** AI-generated response to job application question
- **Auto-Apply:** Scheduled, automated job applications
- **OAuth:** Authentication via LinkedIn without storing credentials
- **Queue:** Background job scheduler (Bull/Redis)

### B. Related Documents

- `/docs/architecture/simple-apply-ai-architecture.md` - Technical design
- `/docs/stories/epics/epic-simple-apply-ai-mvp.md` - Epic & Stories
- `/docs/db/schema.md` - Database schema

---

**Created by:** @aios-master (YOLO Mode)
**Last Updated:** 2026-02-22
**Next Review:** Sprint 1 completion
