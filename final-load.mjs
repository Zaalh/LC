import { createClient } from '@supabase/supabase-js'
import { readFileSync } from 'fs'
import { config } from 'dotenv'

config()

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL
const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY
const supabase = createClient(supabaseUrl, supabaseKey)

async function finalLoad() {
  // Parse all edges from regenerated SQL
  const sql = readFileSync('/tmp/regen-edges.sql', 'utf-8')
  const edges = []

  const regex = /INSERT INTO network_edges \(id, source, target, relation\) VALUES \('([^']+)', '([^']+)', '([^']+)', '([^']+)'\);/g
  let match

  while ((match = regex.exec(sql)) !== null) {
    edges.push({
      id: match[1],
      source: match[2],
      target: match[3],
      relation: match[4]
    })
  }

  console.log(`📋 Total edges in file: ${edges.length}`)

  // Get existing edges
  const { data: existing, error: fetchError } = await supabase
    .from('network_edges')
    .select('id')

  if (fetchError) {
    console.error('Error fetching existing edges:', fetchError)
    return
  }

  const existingIds = new Set(existing?.map(e => e.id) || [])
  console.log(`✅ Already loaded: ${existingIds.size}`)

  const toLoad = edges.filter(e => !existingIds.has(e.id))
  console.log(`⏳ Need to load: ${toLoad.length}`)

  if (toLoad.length === 0) {
    const { count } = await supabase.from('network_edges').select('*', { count: 'exact', head: true })
    console.log(`\n✅ All edges loaded! Total: ${count}`)
    return
  }

  // Load in batches of 50
  let loaded = 0
  const batchSize = 50

  for (let i = 0; i < toLoad.length; i += batchSize) {
    const batch = toLoad.slice(i, Math.min(i + batchSize, toLoad.length))

    const { data, error } = await supabase
      .from('network_edges')
      .insert(batch)
      .select()

    if (error) {
      if (error.code === '23505') {
        // Duplicate, skip
      } else if (error.code === '23503') {
        console.error(`\n❌ Foreign key error in batch ${Math.floor(i/batchSize) + 1}:`, error.message)
        console.log('Missing nodes in this batch:')
        for (const edge of batch) {
          const { data: srcExists } = await supabase.from('network_nodes').select('id').eq('id', edge.source).single()
          const { data: tgtExists } = await supabase.from('network_nodes').select('id').eq('id', edge.target).single()
          if (!srcExists) console.log(`  - Missing source: ${edge.source}`)
          if (!tgtExists) console.log(`  - Missing target: ${edge.target}`)
        }
      } else {
        console.error(`\n❌ Error in batch ${Math.floor(i/batchSize) + 1}:`, error.message, error.code)
      }
    } else {
      loaded += batch.length
    }

    if ((i + batchSize) % 100 === 0 || i + batchSize >= toLoad.length) {
      console.log(`  ⏳ ${Math.min(i + batchSize, toLoad.length)}/${toLoad.length} processed, ${loaded} loaded`)
    }
  }

  const { count: finalCount } = await supabase.from('network_edges').select('*', { count: 'exact', head: true })
  const { count: nodeCount } = await supabase.from('network_nodes').select('*', { count: 'exact', head: true })

  console.log(`\n✅ Complete! Nodes: ${nodeCount}, Edges: ${finalCount}`)
}

finalLoad().catch(console.error)
