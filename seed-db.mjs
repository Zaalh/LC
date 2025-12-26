import { createClient } from '@supabase/supabase-js'
import { config } from 'dotenv'
import { readFileSync } from 'fs'
import { fileURLToPath } from 'url'
import { dirname, join } from 'path'

const __filename = fileURLToPath(import.meta.url)
const __dirname = dirname(__filename)

config()

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL
const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY

if (!supabaseUrl || !supabaseKey) {
  console.error('Missing Supabase credentials')
  process.exit(1)
}

const supabase = createClient(supabaseUrl, supabaseKey)

async function seed() {
  console.log('🌱 Seeding database...')

  // Check if already seeded
  const { data: existingNodes } = await supabase
    .from('network_nodes')
    .select('id')
    .limit(1)

  if (existingNodes && existingNodes.length > 0) {
    console.log('✅ Database already seeded')
    return
  }

  // Read and parse the initial graph data
  const dataPath = join(__dirname, 'lib', 'initial-graph-data.ts')
  const content = readFileSync(dataPath, 'utf-8')

  // Extract nodes and edges from the TypeScript file
  // This is a simple approach - we'll parse the structure manually
  const nodesMatch = content.match(/nodes:\s*\[([\s\S]*?)\],\s*edges:/);
  const edgesMatch = content.match(/edges:\s*\[([\s\S]*?)\],?\s*\}/);

  if (!nodesMatch || !edgesMatch) {
    console.error('Could not parse graph data')
    process.exit(1)
  }

  // Convert TS object notation to JSON by wrapping in an eval context
  const nodesStr = `[${nodesMatch[1]}]`
  const edgesStr = `[${edgesMatch[1]}]`

  // Use a safer approach: convert to JSON-like format
  const cleanNodes = nodesStr
    .replace(/(\w+):/g, '"$1":')
    .replace(/'/g, '"')
  const cleanEdges = edgesStr
    .replace(/(\w+):/g, '"$1":')
    .replace(/'/g, '"')

  let nodes, edges
  try {
    nodes = JSON.parse(cleanNodes)
    edges = JSON.parse(cleanEdges)
  } catch (e) {
    console.error('Parse error:', e)
    process.exit(1)
  }

  // Insert nodes
  const nodesToInsert = nodes.map(node => ({
    id: node.id,
    label: node.label,
    cluster: node.cluster,
    layer: node.layer,
    stance: node.stance,
    emoji: node.emoji || null,
    source: 'initial'
  }))

  console.log(`📝 Inserting ${nodesToInsert.length} nodes...`)

  const batchSize = 50
  for (let i = 0; i < nodesToInsert.length; i += batchSize) {
    const batch = nodesToInsert.slice(i, i + batchSize)
    const { error } = await supabase.from('network_nodes').insert(batch)
    if (error) {
      console.error('Node insert error:', error)
      throw error
    }
    console.log(`  ✓ ${Math.min(i + batchSize, nodesToInsert.length)}/${nodesToInsert.length}`)
  }

  // Insert edges
  const edgesToInsert = edges.map(edge => ({
    id: edge.id,
    source: edge.source,
    target: edge.target,
    relation: edge.relation
  }))

  console.log(`📝 Inserting ${edgesToInsert.length} edges...`)

  for (let i = 0; i < edgesToInsert.length; i += batchSize) {
    const batch = edgesToInsert.slice(i, i + batchSize)
    const { error } = await supabase.from('network_edges').insert(batch)
    if (error) {
      console.error('Edge insert error:', error)
      throw error
    }
    console.log(`  ✓ ${Math.min(i + batchSize, edgesToInsert.length)}/${edgesToInsert.length}`)
  }

  console.log(`✅ Seeding complete! ${nodesToInsert.length} nodes, ${edgesToInsert.length} edges`)
}

seed().catch(console.error)
