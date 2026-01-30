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
  const edgesText = readFileSync('/tmp/edges.sql', 'utf-8').trim()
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

  console.log(`Found ${edges.length} edges to load...`)

  for (let i = 0; i < edges.length; i += 50) {
    const batch = edges.slice(i, Math.min(i + 50, edges.length))

    const { error } = await supabase
      .from('network_edges')
      .insert(batch)
      .select()

    if (error && !error.message?.includes('duplicate') && !error.code === '23505') {
      console.error(`Batch ${Math.floor(i/50) + 1} error:`, error)
    } else if (i % 100 === 0 || i + 50 >= edges.length) {
      console.log(`  ${Math.min(i + 50, edges.length)}/${edges.length}`)
    }
  }

  const { count } = await supabase.from('network_edges').select('*', { count: 'exact', head: true })
  const { count: nodeCount } = await supabase.from('network_nodes').select('*', { count: 'exact', head: true })

  console.log(`\n✅ Done! Nodes: ${nodeCount}, Edges: ${count}`)
}

load().catch(console.error)
