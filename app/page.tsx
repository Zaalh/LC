import { NetworkClient } from "@/components/network-client"
import { initialGraphData } from "@/lib/initial-graph-data"
import { discoverNewLongCovidData, mergeGraphData, generateCommitmentHash } from "@/lib/data-discovery"
import { validateGraphData, deduplicateNodes, deduplicateEdges } from "@/lib/graph-validator"
import type { DiscoveryMetadata } from "@/components/types"

export default async function Page() {
  let cdcMetadata = null
  let enrichedGraphData = initialGraphData
  let discoveryMetadata: DiscoveryMetadata | null = null

  console.log("[v0] 🔍 Validating initial graph data...")
  const validation = validateGraphData(initialGraphData.nodes, initialGraphData.edges)

  if (!validation.isValid) {
    console.warn(`[v0] ⚠️ Found issues in initial graph data:`)
    if (validation.duplicateNodes.length > 0) {
      console.warn(`  - ${validation.duplicateNodes.length} duplicate nodes`)
    }
    if (validation.duplicateEdges.length > 0) {
      console.warn(`  - ${validation.duplicateEdges.length} duplicate edges`)
    }
    if (validation.orphanedEdges.length > 0) {
      console.warn(`  - ${validation.orphanedEdges.length} orphaned edges`)
    }
  }

  // Auto-clean duplicates
  const { cleaned: cleanedNodes, removed: nodesRemoved } = deduplicateNodes(initialGraphData.nodes)
  const { cleaned: cleanedEdges, removed: edgesRemoved } = deduplicateEdges(initialGraphData.edges)

  if (nodesRemoved > 0 || edgesRemoved > 0) {
    console.log(`[v0] ✨ Auto-cleaned: ${nodesRemoved} duplicate nodes, ${edgesRemoved} duplicate edges`)
    enrichedGraphData = { nodes: cleanedNodes, edges: cleanedEdges }
  }

  try {
    const cdcResponse = await fetch("https://data.cdc.gov/api/views/gsea-w83j/rows.json?accessType=DOWNLOAD", {
      next: { revalidate: 3600 },
    })

    if (cdcResponse.ok) {
      const rawData = await cdcResponse.json()

      if (rawData.data && Array.isArray(rawData.data)) {
        const indicators = new Set<string>()
        const states = new Set<string>()
        const groups = new Set<string>()
        let latestPeriod = ""

        rawData.data.forEach((row: any[]) => {
          if (row[8]) indicators.add(row[8])
          if (row[10]) states.add(row[10])
          if (row[9]) groups.add(row[9])
          if (row[13] && row[13] > latestPeriod) latestPeriod = row[13]
        })

        cdcMetadata = {
          totalRecords: rawData.data.length,
          indicators: indicators.size,
          states: states.size,
          groups: groups.size,
          latestPeriod: latestPeriod || "N/A",
          lastUpdated: new Date().toISOString(),
        }
      }
    }

    console.log("[v0] 🔍 Autonomous discovery: Searching for new Long COVID research...")
    const discoveredData = await discoverNewLongCovidData()
    const mergedData = mergeGraphData(enrichedGraphData, discoveredData)
    enrichedGraphData = mergedData as any

    const commitmentHash = await generateCommitmentHash({
      nodes: enrichedGraphData.nodes,
      edges: enrichedGraphData.edges,
      timestamp: discoveredData.timestamp,
    })

    discoveryMetadata = {
      newNodesCount: discoveredData.newNodes.length,
      newEdgesCount: discoveredData.newEdges.length,
      lastDiscovery: discoveredData.timestamp,
      sources: discoveredData.sources,
      liveFeed: discoveredData.liveFeed,
      commitmentHash,
    }

    console.log(`[v0] ✅ Discovery complete: Added ${mergedData.newCount} items to network`)
    console.log(`[v0] 🔒 Commitment hash: ${commitmentHash.substring(0, 16)}...`)
    console.log(
      `[v0] 📊 Final network: ${enrichedGraphData.nodes.length} nodes, ${enrichedGraphData.edges.length} edges`,
    )
  } catch (error) {
    console.error("[v0] ❌ Discovery failed:", error)
  }

  return (
    <NetworkClient
      initialGraphData={enrichedGraphData}
      cdcMetadata={cdcMetadata}
      discoveryMetadata={discoveryMetadata}
    />
  )
}
