import { NextResponse } from "next/server"
import { createClient } from "@supabase/supabase-js"
import { initialGraphData } from "@/lib/initial-graph-data"

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!
const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY!

export const dynamic = "force-dynamic"

export async function POST() {
  try {
    const supabase = createClient(supabaseUrl, supabaseKey)

    const { data: existingNodes } = await supabase.from("network_nodes").select("id").limit(1)

    if (existingNodes && existingNodes.length > 0) {
      return NextResponse.json({
        success: false,
        message: "Database already has data",
      })
    }

    console.log("[Seed] Seeding database with initial data...")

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

    const batchSize = 50
    let nodesInserted = 0
    let edgesInserted = 0

    for (let i = 0; i < nodesToInsert.length; i += batchSize) {
      const batch = nodesToInsert.slice(i, i + batchSize)
      const { error: nodesError } = await supabase.from("network_nodes").insert(batch)
      if (nodesError) {
        console.error("[Seed] Nodes insert error:", nodesError)
        throw nodesError
      }
      nodesInserted += batch.length
      console.log(`[Seed] Inserted ${nodesInserted}/${nodesToInsert.length} nodes`)
    }

    for (let i = 0; i < edgesToInsert.length; i += batchSize) {
      const batch = edgesToInsert.slice(i, i + batchSize)
      const { error: edgesError } = await supabase.from("network_edges").insert(batch)
      if (edgesError) {
        console.error("[Seed] Edges insert error:", edgesError)
        throw edgesError
      }
      edgesInserted += batch.length
      console.log(`[Seed] Inserted ${edgesInserted}/${edgesToInsert.length} edges`)
    }

    console.log(`[Seed] Successfully seeded ${nodesToInsert.length} nodes and ${edgesToInsert.length} edges`)

    return NextResponse.json({
      success: true,
      nodes: nodesToInsert.length,
      edges: edgesToInsert.length,
    })
  } catch (error) {
    console.error("[Seed] Error:", error)
    return NextResponse.json({ success: false, error: String(error) }, { status: 500 })
  }
}

export async function GET() {
  try {
    const supabase = createClient(supabaseUrl, supabaseKey)
    const { data: nodes, error } = await supabase.from("network_nodes").select("COUNT(*)")

    if (error) throw error

    return NextResponse.json({ nodes })
  } catch (error) {
    console.error("[Seed] GET error:", error)
    return NextResponse.json({ error: String(error) }, { status: 500 })
  }
}
