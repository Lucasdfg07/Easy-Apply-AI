# Setup Guide - Simple Apply AI MVP

Complete step-by-step guide to setup and run the MVP locally or deploy to production.

---

## 🏠 Local Development Setup

### Step 1: Prerequisites

Install required software:
```bash
# Check Node.js version (20+)
node --version
npm --version

# Install PostgreSQL (if not using Supabase)
# or create a Supabase project at https://supabase.com
```

### Step 2: Clone Repository

```bash
git clone <repo-url>
cd EasyApplyOperacao
```

### Step 3: Backend Setup

```bash
cd backend

# Install dependencies
npm install

# Create .env file
cp .env.example .env

# Edit .env with your keys:
# - SUPABASE_URL
# - SUPABASE_ANON_KEY
# - JWT_SECRET (generate: openssl rand -base64 32)
# - OPENAI_API_KEY
# - ENCRYPTION_KEY (generate: openssl rand -base64 32)
nano .env
```

### Step 4: Database Setup

```bash
# Run migrations
npm run migrate

# Seed test data
npm run seed
```

### Step 5: Start Backend

```bash
# Development mode (with hot reload)
npm run dev

# Backend is now at http://localhost:5000
```

### Step 6: Frontend Setup

In a new terminal:
```bash
cd frontend

# Install dependencies
npm install

# Create .env.local (optional)
echo "VITE_API_URL=http://localhost:5000" > .env.local

# Start development server
npm run dev

# Frontend is now at http://localhost:5000 (Vite default)
# Usually it's http://localhost:5173
```

### Step 7: Test the App

1. Open http://localhost:5173
2. Sign up with email
3. Verify email (check console or check DB)
4. Login
5. Connect LinkedIn
6. Setup preferences
7. Try manual apply

---

## 🧪 Testing

```bash
# Run all tests
cd backend
npm test

# Run with coverage
npm run test:coverage

# Watch mode (rerun on file change)
npm run test:watch

# Run specific test
npm test -- filename.test.ts
```

---

## 🚀 Production Deployment

### Option A: Deploy to Vercel (Frontend) + Railway (Backend)

#### Frontend Deployment (Vercel)

1. **Connect GitHub**
   ```bash
   git push origin main
   ```

2. **Deploy to Vercel**
   - Go to https://vercel.com/import
   - Select your GitHub repo
   - Select "Next.js" (or "React")
   - Set environment variables:
     ```
     VITE_API_URL=https://api.yourdomain.com
     ```
   - Deploy

#### Backend Deployment (Railway)

1. **Create Railway Account**
   - Go to https://railway.app

2. **Create PostgreSQL Database**
   - Click "New Database"
   - Select "PostgreSQL"
   - Create

3. **Deploy Backend**
   ```bash
   # Install Railway CLI
   npm install -g @railway/cli

   # Login
   railway login

   # Create project
   railway init

   # Link database
   railway link

   # Deploy
   railway up
   ```

4. **Set Environment Variables** in Railway dashboard:
   ```
   SUPABASE_URL=your-url
   SUPABASE_ANON_KEY=your-key
   JWT_SECRET=your-secret
   OPENAI_API_KEY=your-key
   ENCRYPTION_KEY=your-key
   NODE_ENV=production
   PORT=5000
   FRONTEND_URL=https://yourfrontend.com
   ```

5. **Run Migrations**
   ```bash
   railway run npm run migrate
   ```

### Option B: Deploy to Heroku

```bash
# Install Heroku CLI
npm install -g heroku

# Login
heroku login

# Create app
heroku create your-app-name

# Add PostgreSQL addon
heroku addons:create heroku-postgresql:hobby-dev

# Set environment variables
heroku config:set JWT_SECRET=your-secret
heroku config:set OPENAI_API_KEY=your-key
# ... set all other vars

# Deploy
git push heroku main

# Run migrations
heroku run npm run migrate
```

### Option C: Deploy to AWS

1. **Create EC2 Instance**
   - Ubuntu 22.04 LTS
   - t3.small or larger

2. **SSH into Instance**
   ```bash
   ssh -i your-key.pem ubuntu@your-instance-ip
   ```

3. **Install Dependencies**
   ```bash
   curl -fsSL https://deb.nodesource.com/setup_20.x | sudo -E bash -
   sudo apt-get install -y nodejs
   sudo apt-get install -y postgresql postgresql-contrib
   ```

4. **Clone & Setup**
   ```bash
   git clone <repo>
   cd EasyApplyOperacao/backend
   npm install
   cp .env.example .env
   nano .env  # set all variables
   npm run migrate
   npm run build
   ```

5. **Run with PM2**
   ```bash
   npm install -g pm2
   pm2 start dist/index.js --name "simple-apply"
   pm2 startup
   pm2 save
   ```

6. **Setup Nginx**
   ```bash
   sudo apt-get install nginx
   sudo nano /etc/nginx/sites-available/default

   # Configure as reverse proxy to port 5000
   server {
       listen 80;
       server_name your-domain.com;

       location / {
           proxy_pass http://localhost:5000;
       }
   }

   sudo systemctl restart nginx
   ```

7. **Setup SSL (Let's Encrypt)**
   ```bash
   sudo apt-get install certbot python3-certbot-nginx
   sudo certbot --nginx -d your-domain.com
   ```

---

## 📊 Database Setup

### Using Supabase (Easiest)

1. Create account at https://supabase.com
2. Create new project
3. Get `SUPABASE_URL` and `SUPABASE_ANON_KEY` from project settings
4. Run migrations: `npm run migrate`

### Using Local PostgreSQL

1. Create database:
   ```bash
   createdb simple_apply_ai
   ```

2. Update `.env`:
   ```
   DATABASE_URL=postgresql://user:password@localhost:5432/simple_apply_ai
   ```

3. Run migrations:
   ```bash
   npm run migrate
   ```

---

## 🔑 Getting API Keys

### OpenAI API Key

1. Go to https://platform.openai.com/account/api-keys
2. Create new secret key
3. Copy and paste into `.env`

### Supabase Keys

1. Create project at https://supabase.com
2. Go to Settings → API
3. Copy `SUPABASE_URL` and `SUPABASE_ANON_KEY`

### LinkedIn (for future OAuth)

1. Go to https://www.linkedin.com/developers/apps
2. Create new app
3. Get Client ID and Secret
4. Add redirect URI: `https://yourapp.com/auth/linkedin/callback`

---

## 🐛 Troubleshooting

### "Cannot find module 'x'"
```bash
# Reinstall node_modules
rm -rf node_modules package-lock.json
npm install
```

### "Port 5000 already in use"
```bash
# Kill process on port 5000
lsof -ti:5000 | xargs kill -9
# Or use different port
PORT=3001 npm run dev
```

### "Database connection failed"
```bash
# Check credentials in .env
# Check database is running
# Check network connectivity
psql -U user -d database -c "SELECT 1"
```

### "OpenAI API error"
```bash
# Check API key is correct
# Check rate limits at https://platform.openai.com/account/rate-limits
# Check quota at https://platform.openai.com/account/billing/overview
```

### "LinkedIn login fails"
```bash
# Check session cookies not expired
# Try reconnecting LinkedIn account
# Check Puppeteer not blocked
# Check LinkedIn hasn't changed DOM selectors
```

---

## 📈 Monitoring

### Local Development
```bash
# See logs in terminal where you ran npm run dev
# Backend: http://localhost:5000/health
# Frontend: http://localhost:5173
```

### Production
Set up monitoring:
- **Errors:** Sentry (https://sentry.io)
- **Analytics:** PostHog (https://posthog.com)
- **Uptime:** Uptime Robot (https://uptimerobot.com)

```bash
# Add to .env
SENTRY_DSN=your-sentry-dsn
```

---

## 🔄 Continuous Deployment

### With GitHub Actions

Create `.github/workflows/deploy.yml`:

```yaml
name: Deploy

on:
  push:
    branches: [main]

jobs:
  deploy:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v2
      - uses: actions/setup-node@v2
        with:
          node-version: '20'

      - name: Install
        run: npm ci

      - name: Test
        run: npm test

      - name: Deploy Frontend
        run: npm run build && vercel deploy --prod
        env:
          VERCEL_TOKEN: ${{ secrets.VERCEL_TOKEN }}

      - name: Deploy Backend
        run: railway up
        env:
          RAILWAY_TOKEN: ${{ secrets.RAILWAY_TOKEN }}
```

---

## 📋 Pre-Launch Checklist

- [ ] Environment variables all set
- [ ] Database migrations run
- [ ] Tests passing
- [ ] No console errors
- [ ] LinkedIn login works
- [ ] Job search works
- [ ] Manual apply works
- [ ] Dashboard loads
- [ ] Responsive on mobile
- [ ] SSL certificate valid
- [ ] Domain pointing to server
- [ ] Email notifications working (if enabled)
- [ ] Analytics connected
- [ ] Error tracking connected
- [ ] Backups configured

---

## 🎯 Performance Optimization

```bash
# Frontend build optimization
npm run build
# Check bundle size
npm run analyze

# Backend optimization
npm run build
# Use production mode in .env
NODE_ENV=production

# Database optimization
npm run migrate
# Indexes automatically created
# Queries <100ms
```

---

## 🆘 Getting Help

1. Check logs:
   ```bash
   # Backend logs
   tail -f backend.log

   # Database logs
   logs from Supabase dashboard
   ```

2. Check API response:
   ```bash
   curl http://localhost:5000/health
   ```

3. Check frontend console:
   - Press F12 in browser
   - Check Console tab for errors

4. GitHub Issues:
   - Create issue with error message
   - Include environment details
   - Attach logs if possible

---

**Setup complete! 🎉 Your MVP is ready to use.**
