# Simple Apply AI - MVP

🚀 **Automate your LinkedIn job applications with AI**

Simple Apply AI is a web application that uses Puppeteer and AI to automatically apply to LinkedIn Easy Apply jobs, saving you hours of time in your job search.

## Features ✨

- 🔐 **Secure LinkedIn Login** - Puppeteer automation with encrypted cookie storage
- 🔍 **Smart Job Search** - Search LinkedIn Easy Apply jobs with your criteria
- 🤖 **AI Scoring** - OpenAI powered relevance scoring (0-100)
- ✅ **One-Click Apply** - Manual apply to jobs with auto-form filling
- ⏰ **Auto-Apply Scheduler** - Automatic daily/weekly job applications
- 📊 **Dashboard** - Track applications, view stats, monitor responses
- 📄 **Resume Manager** - Upload and parse PDF/DOCX resumes
- 🎯 **Preferences** - Configure salary, location, job titles, experience level

## Tech Stack 🛠️

### Backend
- **Node.js 20** with Express.js
- **TypeScript** for type safety
- **PostgreSQL 15** (Supabase) database
- **Puppeteer** for web automation
- **OpenAI API** for AI scoring
- **Redis** for job queuing

### Frontend
- **React 19** with TypeScript
- **React Hook Form** for form handling
- **Tailwind CSS** for styling
- **React Query** for server state
- **Axios** for API calls

## Quick Start 🚀

### Prerequisites

```bash
Node.js 20+
npm or yarn
PostgreSQL database (Supabase)
LinkedIn account
OpenAI API key
```

### Installation

1. **Clone repository**
```bash
git clone <repo-url>
cd EasyApplyOperacao
```

2. **Setup Backend**
```bash
cd backend
npm install
cp .env.example .env
```

3. **Configure Environment**
Edit `backend/.env`:
```
SUPABASE_URL=your-supabase-url
SUPABASE_ANON_KEY=your-key
JWT_SECRET=your-secret-key
JWT_REFRESH_SECRET=your-refresh-secret
OPENAI_API_KEY=your-openai-key
ENCRYPTION_KEY=your-encryption-key
NODE_ENV=development
PORT=5000
FRONTEND_URL=http://localhost:3000
```

4. **Setup Database**
```bash
npm run migrate
npm run seed
```

5. **Start Backend**
```bash
npm run dev
```

Backend runs on `http://localhost:5000`

6. **Setup Frontend**
```bash
cd frontend
npm install
```

7. **Start Frontend**
```bash
npm run dev
```

Frontend runs on `http://localhost:3000`

## Usage 📖

### 1. Register & Login
- Sign up with email
- Verify email
- Login to dashboard

### 2. Connect LinkedIn
- Click "Connect LinkedIn"
- Enter your LinkedIn credentials
- Grant permissions
- Session saved securely

### 3. Configure Preferences
- Set job titles (e.g., "Senior Engineer", "PM")
- Select locations
- Set salary range
- Choose experience level
- Configure auto-apply (hourly, daily, weekly)

### 4. Upload Resume
- Drag-drop or click to upload
- Supports PDF, DOCX, TXT
- AI uses for job matching

### 5. Search & Apply
- **Manual:** Click a job, review score, apply with one click
- **Auto:** Enable auto-apply, system runs on schedule
- **Dashboard:** Track all applications and responses

### 6. Monitor Progress
- View dashboard with stats
- See application funnel
- Track profile views and messages
- Get notified of responses

## API Endpoints 📡

### Auth
- `POST /auth/signup` - Register
- `POST /auth/login` - Login
- `POST /auth/verify-email` - Verify email
- `POST /auth/refresh-token` - Refresh JWT

### LinkedIn
- `POST /linkedin/login` - Connect LinkedIn
- `GET /linkedin/session-status` - Check session
- `POST /linkedin/logout` - Disconnect

### Preferences
- `GET /preferences` - Get user preferences
- `PUT /preferences` - Update preferences

### Resumes
- `POST /resumes/upload` - Upload resume
- `GET /resumes` - List resumes
- `GET /resumes/:id` - Get specific resume

### Jobs
- `GET /jobs/search` - Search LinkedIn jobs
- `GET /jobs/cached` - Get cached jobs

### Applications
- `POST /apply/manual` - Apply to job
- `GET /apply/applications` - List applications
- `GET /apply/stats` - Get application stats

## Environment Variables

### Required
```
SUPABASE_URL              # Supabase project URL
SUPABASE_ANON_KEY         # Supabase anonymous key
JWT_SECRET                # JWT signing secret (min 32 chars)
JWT_REFRESH_SECRET        # Refresh token secret (min 32 chars)
OPENAI_API_KEY            # OpenAI API key
ENCRYPTION_KEY            # For encrypting LinkedIn cookies
```

### Optional
```
NODE_ENV                  # development|production
PORT                      # Backend port (default: 5000)
FRONTEND_URL              # Frontend URL (default: http://localhost:3000)
SENDGRID_API_KEY          # For email notifications
SENDGRID_FROM_EMAIL       # Sender email
```

## Database Schema 📊

### Tables
1. **users** - User accounts
2. **linkedin_auth** - Encrypted LinkedIn sessions
3. **preferences** - User job preferences
4. **resumes** - Uploaded resumes
5. **jobs** - Cached LinkedIn jobs
6. **applications** - Application tracking

See `/backend/src/db/README.md` for full schema details.

## Security 🔒

- ✅ Passwords hashed with bcrypt (12 rounds)
- ✅ JWT tokens (15 min expiry)
- ✅ LinkedIn cookies encrypted AES-256
- ✅ Rate limiting (5 failed logins → 15 min lockout)
- ✅ HTTPS required
- ✅ CORS enabled
- ✅ Input validation & sanitization
- ✅ SQL injection prevention

## Rate Limiting ⏱️

- LinkedIn login: 1 request per 30 seconds
- Job applications: 10 per hour (LinkedIn safety)
- API requests: 100/min by IP

## Testing 🧪

```bash
# Run backend tests
npm test

# Run with coverage
npm run test:coverage

# Watch mode
npm run test:watch
```

## Troubleshooting 🔧

### "LinkedIn session not found"
- Reconnect LinkedIn account
- Session expires after 30 days

### "Easy Apply button not found"
- Job may not support Easy Apply
- Try another job

### "AI scoring failed"
- Check OpenAI API key
- Verify API usage limits

### "Database connection failed"
- Verify Supabase credentials
- Check SUPABASE_URL and SUPABASE_ANON_KEY

## Roadmap 🗺️

### v1.0 (MVP - Current)
- ✅ LinkedIn Easy Apply automation
- ✅ AI job scoring
- ✅ Dashboard with stats
- ✅ Resume management
- ✅ Auto-apply scheduler

### v1.1
- [ ] Email notifications
- [ ] Interview prep module
- [ ] Cover letter generation
- [ ] Mobile app

### v2.0
- [ ] Multiple job boards (Indeed, ZipRecruiter)
- [ ] Team collaboration
- [ ] Advanced analytics
- [ ] API access

## Contributing 🤝

Contributions welcome! Please follow:
1. Create feature branch
2. Make changes
3. Add tests
4. Submit PR

## License 📄

MIT License - see LICENSE file

## Support 💬

- GitHub Issues: Report bugs
- Email: support@simpleapply.ai
- Documentation: See `/docs`

## Legal Notice ⚖️

- Use responsibly and ethically
- Respect LinkedIn's terms of service
- Don't spam or abuse applications
- Rate limiting enforced for safety
- Your data is encrypted and protected

---

**Built with ❤️ for job seekers**

v1.0.0 - February 2026
