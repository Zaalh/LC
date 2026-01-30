import { createClient } from '@supabase/supabase-js'
import { ulfGraphData } from './lib/ulf-graph-data.ts'

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || 'https://vvenohmemvozblcjwcyc.supabase.co'
const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY

if (!serviceRoleKey) {
  console.error('❌ SUPABASE_SERVICE_ROLE_KEY not found')
  process.exit(1)
}

const supabase = createClient(supabaseUrl, serviceRoleKey)

async function seedULFData() {
  console.log('🔷 Seeding Universal Logic Framework data...')

  // Insert nodes
  const nodesToInsert = ulfGraphData.nodes.map((node) => ({
    id: node.id,
    label: node.label,
    cluster: node.cluster,
    layer: null,
    stance: null,
    emoji: null,
    source: 'ulf',
  }))

  console.log(`📝 Inserting ${nodesToInsert.length} nodes...`)
  const { error: nodesError } = await supabase
    .from('network_nodes')
    .insert(nodesToInsert)

  if (nodesError) {
    console.error('❌ Error inserting nodes:', nodesError)
    process.exit(1)
  }

  // Insert edges
  const edgesToInsert = ulfGraphData.edges.map((edge, idx) => ({
    id: `ulf-edge-${idx}`,
    source: edge.source,
    target: edge.target,
    relation: edge.relation,
  }))

  console.log(`📝 Inserting ${edgesToInsert.length} edges...`)
  const { error: edgesError } = await supabase
    .from('network_edges')
    .insert(edgesToInsert)

  if (edgesError) {
    console.error('❌ Error inserting edges:', edgesError)
    process.exit(1)
  }

  console.log('✅ ULF data seeded successfully!')
  console.log(`   - ${nodesToInsert.length} nodes`)
  console.log(`   - ${edgesToInsert.length} edges`)
}

seedULFData()
