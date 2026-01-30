import { createClient } from '@supabase/supabase-js'
import { readFileSync } from 'fs'
import { config } from 'dotenv'

config()

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL
const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY

if (!supabaseUrl || !supabaseKey) {
  console.error('Missing credentials')
  process.exit(1)
}

const supabase = createClient(supabaseUrl, supabaseKey)

async function load() {
  const edgesText = readFileSync('/tmp/all-edges.sql', 'utf-8').trim()
  const edges = []

  const regex = /INSERT INTO network_edges \(id, source, target, relation\) VALUES \('([^']+)', '([^']+)', '([^']+)', '([^']+)'\);/g
  let match

  while ((match = regex.exec(edgesText)) !== null) {
    edges.push({
      id: match[1],
      source: match[2],
      target: match[3],
      relation: match[4]
    })
  }

  console.log(`Found ${edges.length} edges in file`)

  // Get existing edges
  const { data: existing } = await supabase
    .from('network_edges')
    .select('id')

  const existingIds = new Set(existing?.map(e => e.id) || [])
  console.log(`Already loaded: ${existingIds.size}`)

  const toLoad = edges.filter(e => !existingIds.has(e.id))
  console.log(`To load: ${toLoad.length}`)

  if (toLoad.length === 0) {
    console.log('All edges already loaded!')
    const { count } = await supabase.from('network_edges').select('*', { count: 'exact', head: true })
    console.log(`Total edges: ${count}`)
    return
  }

  for (let i = 0; i < toLoad.length; i += 50) {
    const batch = toLoad.slice(i, Math.min(i + 50, toLoad.length))

    const { error } = await supabase
      .from('network_edges')
      .insert(batch)

    if (error && error.code !== '23505') {
      console.error(`Batch ${Math.floor(i/50) + 1} error:`, error.message)
    }

    if (i % 100 === 0 || i + 50 >= toLoad.length) {
      console.log(`  ${Math.min(i + 50, toLoad.length)}/${toLoad.length}`)
    }
  }

  const { count } = await supabase.from('network_edges').select('*', { count: 'exact', head: true })
  const { count: nodeCount } = await supabase.from('network_nodes').select('*', { count: 'exact', head: true })

  console.log(`\n✅ Done! Nodes: ${nodeCount}, Edges: ${count}`)
}

load().catch(console.error)
