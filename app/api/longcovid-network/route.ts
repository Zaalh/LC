import { NextResponse } from "next/server"
import { createClient } from "@supabase/supabase-js"
import { initialGraphData } from "@/lib/initial-graph-data"

export const revalidate = 3600

export async function GET() {
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL
  const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY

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
      })),
      edges: (edges || []).map((edge) => ({
        id: edge.id,
        source: edge.source,
        target: edge.target,
        relation: edge.relation || "related",
        weight: 1,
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
