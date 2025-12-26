import { createClient } from "@supabase/supabase-js"
import { readFileSync } from "fs"
import { fileURLToPath } from "url"
import { dirname, join } from "path"

const __filename = fileURLToPath(import.meta.url)
const __dirname = dirname(__filename)

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL
const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY

if (!supabaseUrl || !supabaseKey) {
  console.error("Missing Supabase credentials in .env file")
  process.exit(1)
}

const supabase = createClient(supabaseUrl, supabaseKey)

const initialGraphDataPath = join(__dirname, "..", "lib", "initial-graph-data.ts")
const initialGraphDataContent = readFileSync(initialGraphDataPath, "utf-8")

const nodesMatch = initialGraphDataContent.match(/nodes:\s*\[([\s\S]*?)\],\s*edges:/m)
const edgesMatch = initialGraphDataContent.match(/edges:\s*\[([\s\S]*?)\]\s*\}/m)

async function seed() {
  console.log("[Seed] Checking database...")

  const { data: existingNodes, error: checkError } = await supabase
    .from("network_nodes")
    .select("id")
    .limit(1)

  if (checkError) {
    console.error("[Seed] Database check error:", checkError)
    process.exit(1)
  }

  if (existingNodes && existingNodes.length > 0) {
    console.log("[Seed] Database already has data, skipping seed")
    const { count } = await supabase.from("network_nodes").select("*", { count: "exact", head: true })
    console.log(`[Seed] Current database has ${count} nodes`)
    process.exit(0)
  }

  console.log("[Seed] Database is empty, loading initial data...")

  const { default: initialGraphData } = await import("../lib/initial-graph-data.ts")

  const nodesToInsert = initialGraphData.nodes.map((node) => ({
    id: node.id,
    label: node.label,
    cluster: node.cluster,
    layer: node.layer,
    stance: node.stance,
    emoji: node.emoji,
    source: "initial",
  }))

  const edgesToInsert = initialGraphData.edges.map((edge) => ({
    id: edge.id,
    source: edge.source,
    target: edge.target,
    relation: edge.relation,
  }))

  console.log(`[Seed] Inserting ${nodesToInsert.length} nodes...`)

  const batchSize = 50
  let nodesInserted = 0

  for (let i = 0; i < nodesToInsert.length; i += batchSize) {
    const batch = nodesToInsert.slice(i, i + batchSize)
    const { error: nodesError } = await supabase.from("network_nodes").insert(batch)
    if (nodesError) {
      console.error(`[Seed] Error inserting nodes batch ${i / batchSize + 1}:`, nodesError)
      process.exit(1)
    }
    nodesInserted += batch.length
    console.log(`[Seed] Inserted ${nodesInserted}/${nodesToInsert.length} nodes`)
  }

  console.log(`[Seed] Inserting ${edgesToInsert.length} edges...`)

  let edgesInserted = 0

  for (let i = 0; i < edgesToInsert.length; i += batchSize) {
    const batch = edgesToInsert.slice(i, i + batchSize)
    const { error: edgesError } = await supabase.from("network_edges").insert(batch)
    if (edgesError) {
      console.error(`[Seed] Error inserting edges batch ${i / batchSize + 1}:`, edgesError)
      process.exit(1)
    }
    edgesInserted += batch.length
    console.log(`[Seed] Inserted ${edgesInserted}/${edgesToInsert.length} edges`)
  }

  console.log(`[Seed] ✅ Successfully seeded ${nodesToInsert.length} nodes and ${edgesToInsert.length} edges`)
}

seed().catch((error) => {
  console.error("[Seed] Fatal error:", error)
  process.exit(1)
})
