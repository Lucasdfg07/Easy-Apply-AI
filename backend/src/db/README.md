# Database Setup & Management

## Overview

This directory contains all database-related code for Simple Apply AI, including schema definitions, migrations, and data access patterns.

## Schema

### Tables

1. **users** - User accounts and authentication
2. **linkedin_auth** - Encrypted LinkedIn session cookies
3. **preferences** - User job search preferences
4. **resumes** - User resumes/CVs
5. **jobs** - Cached LinkedIn job listings
6. **applications** - Job application tracking

### Relationships

```
users (1) ──→ (∞) linkedin_auth
         ──→ (∞) preferences
         ──→ (∞) resumes
         ──→ (∞) applications ──→ jobs
```

## Running Migrations

```bash
npm run migrate
```

This will:
1. Create migrations table (if needed)
2. Run all pending migrations
3. Record migration history

Migrations are in `/migrations` directory, numbered sequentially.

## Seeding Test Data

```bash
npm run seed
```

This will create:
- 3 sample users
- 5 sample jobs
- User preferences
- Sample applications

Test credentials:
- john@example.com / TestPassword123
- jane@example.com / TestPassword123
- bob@example.com / TestPassword123

## Quick Setup

```bash
npm run db:setup
```

This runs both migrations and seeding in one command.

## Files

- `schema.ts` - TypeScript type definitions for all tables
- `supabase.ts` - Database client initialization
- `migrations/` - SQL migration files
- `README.md` - This file

## Connection

Uses Supabase managed PostgreSQL. Connection configured via:
- `SUPABASE_URL` - Project URL
- `SUPABASE_ANON_KEY` - Anonymous key

Connection pooling via PgBouncer (built into Supabase).

## Querying

Use `supabase` client imported from `./supabase.ts`:

```typescript
import { supabase } from './supabase';

// Select
const { data, error } = await supabase
  .from('users')
  .select('*')
  .eq('email', 'john@example.com');

// Insert
const { data, error } = await supabase
  .from('users')
  .insert({ email: 'new@example.com' });

// Update
const { data, error } = await supabase
  .from('users')
  .update({ display_name: 'John' })
  .eq('id', userId);

// Delete (soft delete recommended)
const { data, error } = await supabase
  .from('users')
  .update({ deleted_at: new Date() })
  .eq('id', userId);
```

## Indexes

Key indexes for performance:

- `users.email` - Auth lookups
- `applications.user_id, status` - Dashboard queries
- `jobs.has_easy_apply` - Filter for Easy Apply jobs
- `applications.user_id, job_id` - Duplicate detection
- `jobs.title, company_name` - Full-text search

## Functions

### get_application_funnel(user_id, days)

Returns application conversion metrics:

```typescript
const { data } = await supabase.rpc('get_application_funnel', {
  p_user_id: userId,
  p_days: 30
});

// Returns:
// - total_applied, total_viewed, total_messages
// - view_rate, message_rate, acceptance_rate
```

## Backups

Supabase automatically:
- Backs up daily
- Retains 14-day history
- Point-in-time recovery available

## Best Practices

1. **Always use soft deletes** - Set `deleted_at` timestamp instead of DELETE
2. **Use transactions** - For multi-table operations
3. **Leverage indexes** - Don't add WHERE clauses without indexes
4. **Filter deleted records** - Always add `WHERE deleted_at IS NULL`
5. **Check return values** - Both `data` and `error` in responses

## Common Queries

### Get user's applications with details

```typescript
const { data } = await supabase
  .from('applications')
  .select(`
    *,
    job:job_id (
      id, title, company_name, location, salary_min, salary_max
    )
  `)
  .eq('user_id', userId)
  .order('applied_at', { ascending: false });
```

### Get application funnel for user

```typescript
const { data } = await supabase.rpc('get_application_funnel', {
  p_user_id: userId,
  p_days: 30
});
```

### Search jobs by title

```typescript
const { data } = await supabase
  .from('jobs')
  .select('*')
  .ilike('title', `%${searchTerm}%`)
  .eq('has_easy_apply', true)
  .order('date_posted', { ascending: false });
```

## Troubleshooting

### Connection timeouts
- Check SUPABASE_URL and SUPABASE_ANON_KEY
- Verify network connectivity
- Check Supabase project status

### Migration failures
- Ensure database is accessible
- Check migration SQL syntax
- Review Supabase logs

### Performance issues
- Check for missing indexes
- Review query plans
- Consider pagination for large datasets

## Support

See main README for contact info.
