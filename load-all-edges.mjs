import { createClient } from '@supabase/supabase-js'
import { readFileSync } from 'fs'
import { config } from 'dotenv'

config()

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL
const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY

const supabase = createClient(supabaseUrl, supabaseKey)

async function loadAllEdges() {
  const sql = readFileSync('/tmp/regen-edges.sql', 'utf-8')
  const lines = sql.trim().split('\n')

  console.log(`Loading ${lines.length} edges...`)

  const edges = []
  for (const line of lines) {
    const match = line.match(/VALUES \('([^']+)', '([^']+)', '([^']+)', '([^']+)'\)/)
    if (match) {
      edges.push({
        id: match[1],
        source: match[2],
        target: match[3],
        relation: match[4]
      })
    }
  }

  console.log(`Parsed ${edges.length} edges`)

  // Check which already exist
  const { data: existing } = await supabase.from('network_edges').select('id')
  const existingIds = new Set(existing?.map(e => e.id) || [])

  const toInsert = edges.filter(e => !existingIds.has(e.id))
  console.log(`Already have ${existingIds.size}, need to insert ${toInsert.length}`)

  if (toInsert.length === 0) {
    const { count } = await supabase.from('network_edges').select('*', { count: 'exact', head: true })
    console.log(`✅ All edges loaded. Total: ${count}`)
    return
  }

  // Insert in batches
  let inserted = 0
  for (let i = 0; i < toInsert.length; i += 100) {
    const batch = toInsert.slice(i, Math.min(i + 100, toInsert.length))

    const { error } = await supabase
      .from('network_edges')
      .insert(batch)

    if (error && error.code !== '23505') {
      console.error(`Batch error:`, error.message)
    } else {
      inserted += batch.length
      if (i % 100 === 0) {
        console.log(`  Inserted ${inserted}/${toInsert.length}...`)
      }
    }
  }

  const { count } = await supabase.from('network_edges').select('*', { count: 'exact', head: true })
  const { count: nodeCount } = await supabase.from('network_nodes').select('*', { count: 'exact', head: true })

  console.log(`\n✅ Complete! Nodes: ${nodeCount}, Edges: ${count}`)
}

loadAllEdges().catch(console.error)
