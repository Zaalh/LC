import { createClient } from '@supabase/supabase-js'
import { readFileSync } from 'fs'

const supabaseUrl = 'https://vvenohmemvozblcjwcyc.supabase.co'
const supabaseServiceKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InZ2ZW5vaG1lbXZvemJsY2p3Y3ljIiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTc2NjY5MzU3MiwiZXhwIjoyMDgyMjY5NTcyfQ.BhGFslJ9x_SjZlnUPMRMgj-0AqfkAqlkPHDiQnkd4I4'

const supabase = createClient(supabaseUrl, supabaseServiceKey, {
  auth: { persistSession: false, autoRefreshToken: false },
  db: { schema: 'public' }
})

async function load() {
  console.log('[Load] Reading SQL file...')

  const sql = readFileSync('insert_statements.sql', 'utf-8')
  const statements = sql.trim().split('\n').filter(line => line.trim() && line.startsWith('INSERT'))

  console.log(`[Load] Found ${statements.length} INSERT statements`)

  // Separate nodes and edges
  const nodeStatements = statements.filter(s => s.includes('network_nodes'))
  const edgeStatements = statements.filter(s => s.includes('network_edges'))

  console.log(`[Load] Nodes: ${nodeStatements.length}, Edges: ${edgeStatements.length}`)

  // Parse and insert nodes
  const nodePattern = /VALUES \('([^']+)', '([^']+)', '([^']+)', '([^']+)', '([^']+)', (NULL|'[^']+'), '([^']+)'\)/g

  const nodes = []
  for (const stmt of nodeStatements) {
    const match = stmt.match(/VALUES \('([^']+)', '(.+?)', '(.+?)', '([^']+)', '([^']+)', (NULL|'[^']*'), '([^']+)'\)/)
    if (match) {
      nodes.push({
        id: match[1],
        label: match[2].replace(/''/g, "'"),
        cluster: match[3].replace(/''/g, "'"),
        layer: match[4],
        stance: match[5],
        emoji: match[6] === 'NULL' ? null : match[6].replace(/'/g, ''),
        source: match[7]
      })
    }
  }

  console.log(`[Load] Parsed ${nodes.length} nodes`)

  // Insert nodes in batches
  const batchSize = 100
  for (let i = 0; i < nodes.length; i += batchSize) {
    const batch = nodes.slice(i, i + batchSize)
    const { error } = await supabase.from('network_nodes').insert(batch)
    if (error) {
      console.error(`[Load] Error inserting nodes batch ${i / batchSize + 1}:`, error)
      throw error
    }
    console.log(`[Load] ✓ Nodes ${i + 1}-${Math.min(i + batchSize, nodes.length)}/${nodes.length}`)
  }

  // Parse and insert edges
  const edges = []
  for (const stmt of edgeStatements) {
    const match = stmt.match(/VALUES \('([^']+)', '([^']+)', '([^']+)', '([^']+)'\)/)
    if (match) {
      edges.push({
        id: match[1],
        source: match[2],
        target: match[3],
        relation: match[4]
      })
    }
  }

  console.log(`[Load] Parsed ${edges.length} edges`)

  // Insert edges in batches
  for (let i = 0; i < edges.length; i += batchSize) {
    const batch = edges.slice(i, i + batchSize)
    const { error } = await supabase.from('network_edges').insert(batch)
    if (error) {
      console.error(`[Load] Error inserting edges batch ${i / batchSize + 1}:`, error)
      throw error
    }
    console.log(`[Load] ✓ Edges ${i + 1}-${Math.min(i + batchSize, edges.length)}/${edges.length}`)
  }

  // Verify
  const { count: nodeCount } = await supabase.from('network_nodes').select('*', { count: 'exact', head: true })
  const { count: edgeCount } = await supabase.from('network_edges').select('*', { count: 'exact', head: true })

  console.log(`\n✅ [Load] Complete! Nodes: ${nodeCount}, Edges: ${edgeCount}`)
}

load().catch(err => {
  console.error('[Load] Fatal error:', err)
  process.exit(1)
})
