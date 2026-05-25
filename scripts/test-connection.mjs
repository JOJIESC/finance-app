import { createClient } from '@supabase/supabase-js';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';

const envText = readFileSync(resolve(process.cwd(), '.env.local'), 'utf8');
const env = Object.fromEntries(
  envText
    .split('\n')
    .filter((l) => l && !l.trim().startsWith('#') && l.includes('='))
    .map((l) => {
      const i = l.indexOf('=');
      return [l.slice(0, i).trim(), l.slice(i + 1).trim()];
    }),
);

const url = env.NEXT_PUBLIC_SUPABASE_URL;
const serviceKey = env.SUPABASE_SERVICE_ROLE_KEY;

if (!url || !serviceKey) {
  console.error('Faltan NEXT_PUBLIC_SUPABASE_URL o SUPABASE_SERVICE_ROLE_KEY');
  process.exit(1);
}

const supabase = createClient(url, serviceKey, { auth: { persistSession: false } });

const tables = [
  'profiles',
  'cuentas',
  'categorias',
  'transacciones',
  'presupuestos',
  'metas',
  'reglas_categoria',
];

let ok = 0;
let fail = 0;
for (const t of tables) {
  const { error, count } = await supabase.from(t).select('*', { count: 'exact', head: true });
  if (error) {
    console.log(`  ✗ ${t.padEnd(20)} ERROR: ${error.message}`);
    fail++;
  } else {
    console.log(`  ✓ ${t.padEnd(20)} ${count ?? 0} filas`);
    ok++;
  }
}

const { data: buckets, error: bErr } = await supabase.storage.listBuckets();
if (bErr) {
  console.log(`  ✗ Storage: ${bErr.message}`);
  fail++;
} else {
  const t = buckets?.find((b) => b.id === 'tickets');
  if (t) {
    console.log(`  ✓ Bucket 'tickets' existe (publico=${t.public})`);
    ok++;
  } else {
    console.log(`  ✗ Bucket 'tickets' NO existe. Buckets: ${buckets?.map((b) => b.id).join(', ') || '(ninguno)'}`);
    fail++;
  }
}

console.log(`\nResultado: ${ok} ok, ${fail} fallos`);
process.exit(fail > 0 ? 1 : 0);
