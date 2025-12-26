import { NextResponse } from "next/server"
import { createClient } from "@supabase/supabase-js"

export const revalidate = 3600

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!
const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!

export async function GET() {
  try {
    const supabase = createClient(supabaseUrl, supabaseKey)

    const { data: nodes, error: nodesError } = await supabase
      .from("network_nodes")
      .select("*")

    const { data: edges, error: edgesError } = await supabase
      .from("network_edges")
      .select("*")

    if (nodesError) throw nodesError
    if (edgesError) throw edgesError

    const networkData = {
      nodes: (nodes || []).map((node) => ({
        id: node.id,
        label: node.label,
        type: node.layer || "unknown",
        group: node.cluster || node.stance || "default",
        metadata: {
          stance: node.stance,
          cluster: node.cluster,
          layer: node.layer,
          emoji: node.emoji,
          source: node.source,
        },
      })),
      edges: (edges || []).map((edge) => ({
        source: edge.source,
        target: edge.target,
        relation: edge.relation || "related",
        weight: 1,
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
    console.error("[v0] Error generating network data:", error)
    return NextResponse.json({ error: "Failed to generate network data" }, { status: 500 })
  }
}
