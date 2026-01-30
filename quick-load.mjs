import { createClient } from '@supabase/supabase-js'
import { readFileSync } from 'fs'
import { config } from 'dotenv'

config()

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL
const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY

const supabase = createClient(supabaseUrl, supabaseKey)

async function load() {
  const nodesSQL = readFileSync('/tmp/nodes.sql', 'utf-8').trim().split('\n')
  const edgesSQL = readFileSync('/tmp/edges.sql', 'utf-8').trim().split('\n')

  console.log(`Loading ${nodesSQL.length} nodes...`)

  for (let i = 0; i < nodesSQL.length; i++) {
    const { error } = await supabase.rpc('exec_sql', { query: nodesSQL[i] })
    if (error && !error.message?.includes('duplicate')) {
      console.error(`Node ${i + 1} error:`, error)
    } else if (i % 10 === 0 || i === nodesSQL.length - 1) {
      console.log(`  ${i + 1}/${nodesSQL.length}`)
    }
  }

  console.log(`Loading ${edgesSQL.length} edges...`)

  for (let i = 0; i < edgesSQL.length; i++) {
    const { error } = await supabase.rpc('exec_sql', { query: edgesSQL[i] })
    if (error && !error.message?.includes('duplicate')) {
      console.error(`Edge ${i + 1} error:`, error)
    } else if (i % 50 === 0 || i === edgesSQL.length - 1) {
      console.log(`  ${i + 1}/${edgesSQL.length}`)
    }
  }

  const { count: nodeCount } = await supabase.from('network_nodes').select('*', { count: 'exact', head: true })
  const { count: edgeCount } = await supabase.from('network_edges').select('*', { count: 'exact', head: true })

  console.log(`\n✅ Done! Nodes: ${nodeCount}, Edges: ${edgeCount}`)
}

load().catch(console.error)
