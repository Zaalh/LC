import { NextResponse } from "next/server"
import { createClient } from "@supabase/supabase-js"
import { initialGraphData } from "@/lib/initial-graph-data"
import { mapNodeToULF, mapEdgeToULF, type ULFNode } from "@/lib/ulf-network-mapping"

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
        message: "Database already has data. Use DELETE first to reseed.",
      })
    }

    console.log("[Seed] Seeding database with ULF-enriched initial data...")

    // Step 1: Map all nodes to ULF format with full Q2I calculations
    const ulfNodes: ULFNode[] = initialGraphData.nodes.map((node) => 
      mapNodeToULF({
        id: node.id,
        label: node.label,
        cluster: node.cluster,
        layer: node.layer,
        stance: node.stance,
      })
    )

    // Create a lookup map for edge processing
    const nodeMap = new Map<string, ULFNode>()
    ulfNodes.forEach((node) => nodeMap.set(node.id, node))

    // Step 2: Prepare nodes with ULF metadata for database
    const nodesToInsert = ulfNodes.map((node) => ({
      id: node.id,
      label: node.label,
      cluster: node.cluster,
      layer: node.layer,
      stance: node.stance,
      emoji: null,
      source: "initial",
      // ULF Q2I Metadata
      idx: node.idx,
      ulf_category: node.ulf_category,
      ulf_layer: node.ulf_layer,
      n1: node.n1,
      n2: node.n2,
      n3: node.n3,
      n4: node.n4,
      is_phi: node.is_phi,
      lock_state: node.lock_state,
      depth: node.depth,
      nesting: node.nesting,
      lie_g: node.lie_g,
      coherence: node.coherence,
      s_idx: node.s_idx,
    }))

    // Step 3: Map all edges to ULF format with Berry phase, Hom strength, etc.
    const edgesToInsert = initialGraphData.edges.map((edge) => {
      const sourceNode = nodeMap.get(edge.source)
      const targetNode = nodeMap.get(edge.target)

      if (!sourceNode || !targetNode) {
        // Fallback for missing nodes
        return {
          id: edge.id,
          source: edge.source,
          target: edge.target,
          relation: edge.relation,
          phi_berry: 0,
          hom_strength: 0.5,
          idx_distance: 0,
          resonance_quality: 0.5,
          lambda_coherence: 1,
          tensor_notation: null,
          operator: 'ι',
          is_phase_mapped: false,
          s_idx: 0.5,
        }
      }

      const ulfEdge = mapEdgeToULF(edge, sourceNode, targetNode)

      return {
        id: ulfEdge.id,
        source: ulfEdge.source,
        target: ulfEdge.target,
        relation: ulfEdge.relation,
        // ULF Q2I Edge Metadata
        phi_berry: ulfEdge.phi_berry,
        hom_strength: ulfEdge.hom_strength,
        idx_distance: ulfEdge.idx_distance,
        resonance_quality: ulfEdge.resonance_quality,
        lambda_coherence: ulfEdge.lambda_coherence,
        tensor_notation: ulfEdge.tensor_notation,
        operator: ulfEdge.operator,
        is_phase_mapped: ulfEdge.is_phase_mapped,
        s_idx: ulfEdge.s_idx,
      }
    })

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
    
    const { count: nodeCount } = await supabase
      .from("network_nodes")
      .select("*", { count: "exact", head: true })
    
    const { count: edgeCount } = await supabase
      .from("network_edges")
      .select("*", { count: "exact", head: true })

    // Get sample ULF data to verify
    const { data: sampleNodes } = await supabase
      .from("network_nodes")
      .select("id, label, idx, ulf_category, s_idx, coherence")
      .limit(5)

    const { data: sampleEdges } = await supabase
      .from("network_edges")
      .select("id, phi_berry, hom_strength, s_idx, is_phase_mapped")
      .limit(5)

    return NextResponse.json({ 
      nodeCount, 
      edgeCount,
      sampleNodes,
      sampleEdges,
      ulfEnabled: sampleNodes?.some(n => n.idx !== null) || false
    })
  } catch (error) {
    console.error("[Seed] GET error:", error)
    return NextResponse.json({ error: String(error) }, { status: 500 })
  }
}

// DELETE endpoint to clear database for re-seeding
export async function DELETE() {
  try {
    const supabase = createClient(supabaseUrl, supabaseKey)

    console.log("[Seed] Clearing database for re-seed...")

    // Delete edges first (foreign key constraint)
    const { error: edgesError } = await supabase
      .from("network_edges")
      .delete()
      .neq("id", "")  // Delete all rows

    if (edgesError) {
      console.error("[Seed] Edges delete error:", edgesError)
      throw edgesError
    }

    // Then delete nodes
    const { error: nodesError } = await supabase
      .from("network_nodes")
      .delete()
      .neq("id", "")  // Delete all rows

    if (nodesError) {
      console.error("[Seed] Nodes delete error:", nodesError)
      throw nodesError
    }

    console.log("[Seed] Database cleared successfully")

    return NextResponse.json({
      success: true,
      message: "Database cleared. Ready for re-seed with POST.",
    })
  } catch (error) {
    console.error("[Seed] DELETE error:", error)
    return NextResponse.json({ error: String(error) }, { status: 500 })
  }
}
