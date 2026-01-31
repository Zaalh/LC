import { NextResponse } from "next/server"
import { createClient } from "@supabase/supabase-js"
import { initialGraphData } from "@/lib/initial-graph-data"

export const dynamic = "force-dynamic"
export const revalidate = 0

export async function GET() {
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || "https://vvenohmemvozblcjwcyc.supabase.co"
  const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InZ2ZW5vaG1lbXZvemJsY2p3Y3ljIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjY2OTM1NzIsImV4cCI6MjA4MjI2OTU3Mn0.jQmid_HagXaOHnGbXrKv917ZLIKSFI8INmLjrO9K6OI"

  if (!supabaseUrl || !supabaseKey) {
    return NextResponse.json({
      nodes: initialGraphData.nodes.map((node) => ({
        id: node.id,
        label: node.label,
        type: node.layer || "unknown",
        group: node.cluster || node.stance || "default",
        metadata: {
          stance: node.stance,
          cluster: node.cluster,
          layer: node.layer,
          emoji: node.emoji,
          source: "initial",
        },
      })),
      edges: initialGraphData.edges.map((edge) => ({
        id: edge.id,
        source: edge.source,
        target: edge.target,
        relation: edge.relation || "related",
        weight: 1,
      })),
      liveFeed: [],
      metadata: {
        totalNodes: initialGraphData.nodes.length,
        totalEdges: initialGraphData.edges.length,
        lastUpdated: new Date().toISOString(),
        dataSources: ["Initial data (Supabase not configured)"],
      },
    })
  }

  try {
    const supabase = createClient(supabaseUrl, supabaseKey)

    const { data: nodes, error: nodesError } = await supabase
      .from("network_nodes")
      .select("*")

    const { data: edges, error: edgesError } = await supabase
      .from("network_edges")
      .select("*")

    const { data: liveFeed } = await supabase
      .from("live_feed")
      .select("*")
      .order("created_at", { ascending: false })
      .limit(50)

    if (nodesError) throw nodesError
    if (edgesError) throw edgesError

    const networkData = {
      nodes: (nodes || []).map((node) => ({
        id: node.id,
        label: node.label,
        type: node.layer || "unknown",
        group: node.cluster || node.stance || "default",
        dataSourceType: node.data_source_type || null,
        metadata: {
          stance: node.stance,
          cluster: node.cluster,
          layer: node.layer,
          emoji: node.emoji,
          source: node.source,
          dataSourceType: node.data_source_type,
        },
        // ULF Q2I Node Properties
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
      })),
      edges: (edges || []).map((edge) => ({
        id: edge.id,
        source: edge.source,
        target: edge.target,
        relation: edge.relation || "related",
        weight: edge.hom_strength || 1,
        // ULF Q2I Edge Properties
        phi_berry: edge.phi_berry,
        hom_strength: edge.hom_strength,
        idx_distance: edge.idx_distance,
        resonance_quality: edge.resonance_quality,
        lambda_coherence: edge.lambda_coherence,
        tensor_notation: edge.tensor_notation,
        operator: edge.operator,
        is_phase_mapped: edge.is_phase_mapped,
        s_idx: edge.s_idx,
      })),
      liveFeed: (liveFeed || []).map((item) => ({
        id: item.id,
        timestamp: item.timestamp,
        source: item.source,
        type: item.type,
        title: item.title,
        description: item.description,
        relatedNodeIds: item.related_node_ids,
        url: item.url,
      })),
      metadata: {
        totalNodes: nodes?.length || 0,
        totalEdges: edges?.length || 0,
        lastUpdated: new Date().toISOString(),
        dataSources: [
          "NIH RECOVER",
          "CDC Post-COVID Conditions",
          "Data.gov Post-COVID Survey",
          "RIVM/Nivel Long COVID Study",
          "N3C EHR Analysis",
          "Multi-omics datasets",
          "Clinical trials registries",
        ],
      },
    }

    return NextResponse.json(networkData)
  } catch (error) {
    console.error("[v0] Error generating network data, using fallback:", error)
    return NextResponse.json({
      nodes: initialGraphData.nodes.map((node) => ({
        id: node.id,
        label: node.label,
        type: node.layer || "unknown",
        group: node.cluster || node.stance || "default",
        metadata: {
          stance: node.stance,
          cluster: node.cluster,
          layer: node.layer,
          emoji: node.emoji,
          source: "fallback",
        },
      })),
      edges: initialGraphData.edges.map((edge) => ({
        id: edge.id,
        source: edge.source,
        target: edge.target,
        relation: edge.relation || "related",
        weight: 1,
      })),
      liveFeed: [],
      metadata: {
        totalNodes: initialGraphData.nodes.length,
        totalEdges: initialGraphData.edges.length,
        lastUpdated: new Date().toISOString(),
        dataSources: ["Fallback data (database temporarily unavailable)"],
      },
    })
  }
}
