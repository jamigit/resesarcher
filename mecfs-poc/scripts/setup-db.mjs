// Runs supabase-schema.sql against your Supabase project via the Management API.
// Requires SUPABASE_ACCESS_TOKEN in .env.local (personal access token, not service key).
// Get one at: https://supabase.com/dashboard/account/tokens

import { readFileSync } from 'fs'
import { resolve } from 'path'

// Parse .env.local manually (Node's --env-file doesn't handle inline comments)
const envPath = resolve(process.cwd(), '.env.local')
const env = {}
for (const line of readFileSync(envPath, 'utf-8').split('\n')) {
  const trimmed = line.trim()
  if (!trimmed || trimmed.startsWith('#')) continue
  const idx = trimmed.indexOf('=')
  if (idx === -1) continue
  const key = trimmed.slice(0, idx).trim()
  const value = trimmed.slice(idx + 1).split('#')[0].trim()
  env[key] = value
}

const supabaseUrl = env['NEXT_PUBLIC_SUPABASE_URL']
const accessToken = env['SUPABASE_ACCESS_TOKEN']

if (!supabaseUrl) {
  console.error('Missing NEXT_PUBLIC_SUPABASE_URL in .env.local')
  process.exit(1)
}
if (!accessToken || accessToken.includes('YOUR_')) {
  console.error(
    'Missing SUPABASE_ACCESS_TOKEN in .env.local\n' +
    'Get one at: https://supabase.com/dashboard/account/tokens\n' +
    'Then add: SUPABASE_ACCESS_TOKEN=sbp_...'
  )
  process.exit(1)
}

// Extract project ref from URL: https://abcdef.supabase.co → abcdef
const projectRef = supabaseUrl.replace('https://', '').split('.')[0]

// Read schema, strip comment lines, split into individual statements
const schemaPath = resolve(process.cwd(), 'supabase-schema.sql')
const statements = readFileSync(schemaPath, 'utf-8')
  .split(';')
  .map(s =>
    s
      .split('\n')
      .filter(line => !line.trim().startsWith('--'))
      .join('\n')
      .trim()
  )
  .filter(Boolean)

console.log(`Running ${statements.length} SQL statements against project ${projectRef}...`)

for (const query of statements) {
  const res = await fetch(
    `https://api.supabase.com/v1/projects/${projectRef}/database/query`,
    {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${accessToken}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ query }),
    }
  )

  if (!res.ok) {
    const err = await res.json().catch(() => res.text())
    // "already exists" errors are fine on re-runs (idempotent)
    const msg = JSON.stringify(err)
    if (msg.includes('already exists')) {
      console.log(`  skipped (already exists): ${query.slice(0, 60).replace(/\s+/g, ' ')}`)
      continue
    }
    console.error(`  FAILED: ${query.slice(0, 80)}`)
    console.error(`  Error:`, err)
    process.exit(1)
  }

  console.log(`  ok: ${query.slice(0, 60).replace(/\s+/g, ' ')}...`)
}

console.log('\nDone. Tables created.')
