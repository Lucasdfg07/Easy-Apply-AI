import { createClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.SUPABASE_URL;
const supabaseKey = process.env.SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseKey) {
  console.warn('⚠️ SUPABASE_URL ou SUPABASE_ANON_KEY não configuradas');
  console.warn('Configure em .env para usar banco de dados real');
}

export const supabase = createClient(
  supabaseUrl || 'https://placeholder.supabase.co',
  supabaseKey || 'placeholder-key'
);

console.log(
  supabaseUrl ? '✅ Supabase conectado' : '⚠️ Usando Supabase placeholder'
);
