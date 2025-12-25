import { NextResponse } from "next/server"
import { getInitialGraphData } from "@/lib/initial-graph-data"
import { autonomousDiscovery } from "@/lib/data-discovery"

export const revalidate = 3600 // Revalidate every hour

export async function GET() {
  try {
    // Get initial graph data
    const initialData = getInitialGraphData()

    // Run autonomous discovery
    const discoveredData = await autonomousDiscovery(initialData.nodes, initialData.edges)

    // Merge data
    const allNodes = [...initialData.nodes, ...discoveredData.nodes]
    const allEdges = [...initialData.edges, ...discoveredData.edges]

    // Format as network JSON
    const networkData = {
      nodes: allNodes.map((node) => ({
        id: node.id,
        label: node.label,
        type: node.layer || "unknown",
        group: node.cluster || node.stance || "default",
        metadata: {
          stance: node.stance,
          cluster: node.cluster,
          layer: node.layer,
          sources: node.sources || [],
        },
      })),
      edges: allEdges.map((edge) => ({
        source: edge.from,
        target: edge.to,
        relation: edge.relation || "related",
        weight: edge.weight || 1,
      })),
      metadata: {
        totalNodes: allNodes.length,
        totalEdges: allEdges.length,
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
