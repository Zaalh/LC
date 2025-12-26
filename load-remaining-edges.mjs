import { createClient } from '@supabase/supabase-js'
import { readFileSync } from 'fs'

const supabase = createClient(
  'https://vvenohmemvozblcjwcyc.supabase.co',
  'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InZ2ZW5vaG1lbXZvemJsY2p3Y3ljIiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTc2NjY5MzU3MiwiZXhwIjoyMDgyMjY5NTcyfQ.BhGFslJ9x_SjZlnUPMRMgj-0AqfkAqlkPHDiQnkd4I4',
  { db: { schema: 'public' }}
)

const sql = readFileSync('insert_statements.sql', 'utf-8')
const statements = sql.trim().split('\n').filter(line => line.includes('network_edges'))

console.log(`Total edge statements: ${statements.length}`)

const edges = []
for (const stmt of statements) {
  const match = stmt.match(/VALUES \('([^']+)', '([^']+)', '([^']+)', '([^']+)'\)/)
  if (match) {
    edges.push({ id: match[1], source: match[2], target: match[3], relation: match[4] })
  }
}

console.log(`Parsed ${edges.length} edges`)

let inserted = 0
let skipped = 0

for (const edge of edges) {
  const { error } = await supabase.from('network_edges').insert(edge)
  if (error) {
    if (error.code === '23505') {
      skipped++
    } else {
      console.error(`Error inserting edge ${edge.id}:`, error.message)
    }
  } else {
    inserted++
    if (inserted % 50 === 0) {
      console.log(`Progress: ${inserted} inserted, ${skipped} skipped`)
    }
  }
}

console.log(`\n✅ Done! Inserted: ${inserted}, Skipped: ${skipped}`)

const { count } = await supabase.from('network_edges').select('*', { count: 'exact', head: true })
console.log(`Total edges in database: ${count}`)
