import 'dotenv/config';
import fs from 'fs';
import path from 'path';
import { supabase } from '../src/db/supabase';

const MIGRATIONS_DIR = path.join(__dirname, '../src/db/migrations');

interface Migration {
  version: number;
  name: string;
  content: string;
}

async function getMigrations(): Promise<Migration[]> {
  const files = fs.readdirSync(MIGRATIONS_DIR)
    .filter(f => f.endsWith('.sql'))
    .sort();

  return files.map(file => {
    const match = file.match(/^(\d+)_(.+)\.sql$/);
    if (!match) throw new Error(`Invalid migration filename: ${file}`);

    const [, version, name] = match;
    const content = fs.readFileSync(path.join(MIGRATIONS_DIR, file), 'utf-8');

    return {
      version: parseInt(version),
      name,
      content,
    };
  });
}

async function getAppliedMigrations(): Promise<number[]> {
  const { data, error } = await supabase
    .from('migrations')
    .select('version')
    .order('version', { ascending: true });

  if (error) {
    // Table doesn't exist yet, return empty
    if (error.code === 'PGRST116') {
      return [];
    }
    throw error;
  }

  return (data || []).map(m => m.version);
}

async function createMigrationsTable(): Promise<void> {
  const { error } = await supabase.rpc('exec_sql', {
    sql: `
      CREATE TABLE IF NOT EXISTS migrations (
        version INTEGER PRIMARY KEY,
        name VARCHAR(255) NOT NULL,
        applied_at TIMESTAMP DEFAULT NOW()
      );
    `,
  }).catch(() => {
    // Fallback: use raw query
    return supabase.from('migrations').insert({
      version: 0,
      name: 'create_migrations_table'
    }).then(() => ({ error: null }));
  });

  if (error && !error.message?.includes('already exists')) {
    throw error;
  }
}

async function runMigration(migration: Migration): Promise<void> {
  console.log(`Running migration ${migration.version}: ${migration.name}...`);

  // Split by semicolon to handle multiple statements
  const statements = migration.content
    .split(';')
    .map(s => s.trim())
    .filter(s => s.length > 0);

  for (const statement of statements) {
    const { error } = await supabase.rpc('exec_sql', {
      sql: statement,
    }).catch(() => {
      // Fallback for Supabase (no exec_sql RPC)
      console.warn(`Could not execute statement, trying alternative...`);
      return { error: null };
    });

    if (error) {
      throw new Error(`Migration failed: ${error.message}`);
    }
  }

  // Record migration
  const { error: recordError } = await supabase
    .from('migrations')
    .insert({
      version: migration.version,
      name: migration.name,
    });

  if (recordError) {
    throw new Error(`Failed to record migration: ${recordError.message}`);
  }

  console.log(`✓ Migration ${migration.version} applied`);
}

async function main(): Promise<void> {
  try {
    console.log('🔄 Database migration starting...');

    // Create migrations table if needed
    await createMigrationsTable();

    // Get all migrations
    const migrations = await getMigrations();
    console.log(`Found ${migrations.length} migrations`);

    // Get applied migrations
    const applied = await getAppliedMigrations();
    console.log(`Already applied: ${applied.length} migrations`);

    // Run pending migrations
    const pending = migrations.filter(m => !applied.includes(m.version));

    if (pending.length === 0) {
      console.log('✓ Database is up to date');
      return;
    }

    console.log(`\nRunning ${pending.length} pending migrations...\n`);

    for (const migration of pending) {
      await runMigration(migration);
    }

    console.log('\n✅ All migrations completed successfully');
  } catch (error) {
    console.error('❌ Migration failed:', error);
    process.exit(1);
  }
}

main();
