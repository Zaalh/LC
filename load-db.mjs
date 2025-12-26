import { createClient } from '@supabase/supabase-js'
import { readFileSync } from 'fs'

const supabaseUrl = 'https://vvenohmemvozblcjwcyc.supabase.co'
const supabaseKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InZ2ZW5vaG1lbXZvemJsY2p3Y3ljIiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTc2NjY5MzU3MiwiZXhwIjoyMDgyMjY5NTcyfQ.BhGFslJ9x_SjZlnUPMRMgj-0AqfkAqlkPHDiQnkd4I4'

const supabase = createClient(supabaseUrl, supabaseKey, {
  auth: {
    persistSession: false,
    autoRefreshToken: false
  }
})

async function load() {
  const sql = readFileSync('insert_statements.sql', 'utf-8')
  const statements = sql.trim().split('\n').filter(line => line.trim())

  console.log(`Loading ${statements.length} statements...`)

  // Execute combined SQL
  const nodeStatements = statements.filter(s => s.includes('network_nodes'))
  const edgeStatements = statements.filter(s => s.includes('network_edges'))

  console.log(`Nodes: ${nodeStatements.length}, Edges: ${edgeStatements.length}`)

  // Execute nodes in one batch
  const nodeSQL = nodeStatements.join('\n')
  console.log('Inserting nodes...')
  const { error: nodeError } = await supabase.rpc('exec_sql', { sql_query: nodeSQL })

  if (nodeError) {
    console.error('Node error:', nodeError)
    // Try direct approach
    console.log('Trying direct insert...')
    for (let i = 0; i < nodeStatements.length; i += 10) {
      const batch = nodeStatements.slice(i, i + 10).join('\n')
      const { error } = await supabase.rpc('exec_sql', { sql_query: batch })
      if (error) {
        console.error(`Batch ${i/10 + 1} error:`, error)
      } else {
        console.log(`Batch ${i/10 + 1} done (${i + 10}/${nodeStatements.length})`)
      }
    }
  } else {
    console.log('✓ Nodes inserted')
  }

  // Execute edges
  console.log('Inserting edges...')
  const edgeSQL = edgeStatements.join('\n')
  const { error: edgeError } = await supabase.rpc('exec_sql', { sql_query: edgeSQL })

  if (edgeError) {
    console.error('Edge error:', edgeError)
  } else {
    console.log('✓ Edges inserted')
  }

  // Count results
  const { count: nodeCount } = await supabase.from('network_nodes').select('*', { count: 'exact', head: true })
  const { count: edgeCount } = await supabase.from('network_edges').select('*', { count: 'exact', head: true })

  console.log(`\n✅ Done! Nodes: ${nodeCount}, Edges: ${edgeCount}`)
}

load().catch(console.error)
