import { NetworkClient } from "@/components/network-client"
import { initialGraphData } from "@/lib/initial-graph-data"
import { discoverNewLongCovidData, mergeGraphData, generateCommitmentHash } from "@/lib/data-discovery"
import { validateGraphData, deduplicateNodes, deduplicateEdges } from "@/lib/graph-validator"
import type { DiscoveryMetadata } from "@/components/types"
import { createClient } from "@supabase/supabase-js"

export const dynamic = "force-dynamic"

export default async function Page() {
  let cdcMetadata = null
  let enrichedGraphData = initialGraphData
  let discoveryMetadata: DiscoveryMetadata | null = null
  let liveFeedData: any[] = []

  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || "https://vvenohmemvozblcjwcyc.supabase.co"
  const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InZ2ZW5vaG1lbXZvemJsY2p3Y3ljIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjY2OTM1NzIsImV4cCI6MjA4MjI2OTU3Mn0.jQmid_HagXaOHnGbXrKv917ZLIKSFI8INmLjrO9K6OI"

  if (!supabaseUrl || !supabaseKey) {
    console.log("[v0] Supabase not configured, using initial graph data")
    const fallbackHash = await generateCommitmentHash({
      nodes: initialGraphData.nodes,
      edges: initialGraphData.edges,
      timestamp: new Date().toISOString(),
    })
    return (
      <NetworkClient
        initialGraphData={initialGraphData}
        cdcMetadata={null}
        discoveryMetadata={{
          newNodesCount: 0,
          newEdgesCount: 0,
          lastDiscovery: new Date().toISOString(),
          sources: [],
          liveFeed: [],
          commitmentHash: fallbackHash,
        }}
      />
    )
  }

  const supabase = createClient(supabaseUrl, supabaseKey)

  try {
    let { data: dbNodes } = await supabase.from("network_nodes").select("*")
    let { data: dbEdges } = await supabase.from("network_edges").select("*")

    if (!dbNodes || dbNodes.length === 0) {
      console.log("[v0] 📝 Database is empty, seeding now...")

      const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY
      if (!serviceRoleKey) {
        console.log("[v0] ⚠️ Service role key not available, skipping database seeding")
      } else {
        const serviceSupabase = createClient(supabaseUrl, serviceRoleKey)

        const nodesToInsert = initialGraphData.nodes.map((node) => ({
          id: node.id,
          label: node.label,
          cluster: node.cluster,
          layer: node.layer,
          stance: node.stance,
          emoji: node.emoji,
          source: "initial",
        }))

        const batchSize = 50
        for (let i = 0; i < nodesToInsert.length; i += batchSize) {
          await serviceSupabase.from("network_nodes").insert(nodesToInsert.slice(i, i + batchSize))
        }

        const edgesToInsert = initialGraphData.edges.map((edge) => ({
          id: edge.id,
          source: edge.source,
          target: edge.target,
          relation: edge.relation,
        }))

        for (let i = 0; i < edgesToInsert.length; i += batchSize) {
          await serviceSupabase.from("network_edges").insert(edgesToInsert.slice(i, i + batchSize))
        }

        console.log(`[v0] ✅ Seeded ${nodesToInsert.length} nodes and ${edgesToInsert.length} edges`)

        const result = await supabase.from("network_nodes").select("*")
        dbNodes = result.data
        const edgeResult = await supabase.from("network_edges").select("*")
        dbEdges = edgeResult.data
      }
    }

    if (dbNodes && dbNodes.length > 0) {
      console.log(`[v0] 📥 Loading ${dbNodes.length} nodes from database...`)
      enrichedGraphData = {
        nodes: dbNodes.map((n: any) => ({
          id: n.id,
          label: n.label,
          cluster: n.cluster,
          layer: n.layer,
          stance: n.stance,
          emoji: n.emoji,
          dataSourceType: n.data_source_type,
        })),
        edges:
          dbEdges?.map((e: any) => ({
            id: e.id,
            source: e.source,
            target: e.target,
            relation: e.relation,
          })) || [],
      }
    }
  } catch (dbError) {
    console.log("[v0] ⚠️ Database error:", dbError)
  }

  console.log("[v0] 🔍 Validating initial graph data...")
  const validation = validateGraphData(enrichedGraphData.nodes, enrichedGraphData.edges)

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

  const { cleaned: cleanedNodes, removed: nodesRemoved } = deduplicateNodes(enrichedGraphData.nodes)
  const { cleaned: cleanedEdges, removed: edgesRemoved } = deduplicateEdges(enrichedGraphData.edges)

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

    // Save discovered data to database
    const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY
    if (serviceRoleKey && discoveredData.liveFeed.length > 0) {
      try {
        const serviceSupabase = createClient(supabaseUrl, serviceRoleKey)

        // Save new feed items
        for (const item of discoveredData.liveFeed) {
          await serviceSupabase.from("live_feed").insert({
            timestamp: item.timestamp,
            source: item.source,
            type: item.type,
            title: item.title,
            description: item.description,
            related_node_ids: item.relatedNodeIds,
            url: item.url,
          })
        }

        console.log(`[v0] ✅ Saved ${discoveredData.liveFeed.length} feed items to database`)
      } catch (saveError) {
        console.log("[v0] ⚠️ Could not save feed items:", saveError)
      }
    }

    const commitmentHash = await generateCommitmentHash({
      nodes: enrichedGraphData.nodes,
      edges: enrichedGraphData.edges,
      timestamp: discoveredData.timestamp,
    })

    try {
      const { data } = await supabase.from("live_feed").select("*").order("timestamp", { ascending: false }).limit(50)
      liveFeedData = data || []
    } catch (err) {
      console.log("[v0] ⚠️ Could not fetch live feed from database")
    }

    discoveryMetadata = {
      newNodesCount: discoveredData.newNodes.length,
      newEdgesCount: discoveredData.newEdges.length,
      lastDiscovery: discoveredData.timestamp,
      sources: discoveredData.sources,
      liveFeed:
        liveFeedData.length > 0
          ? liveFeedData.map((item: any) => ({
              id: item.id,
              timestamp: item.timestamp,
              source: item.source,
              type: item.type,
              title: item.title,
              description: item.description,
              relatedNodeIds: item.related_node_ids,
              url: item.url,
            }))
          : discoveredData.liveFeed,
      commitmentHash,
    }

    console.log(`[v0] ✅ Discovery complete: Added ${mergedData.newCount} items to network`)
    console.log(`[v0] 🔒 Commitment hash: ${commitmentHash.substring(0, 16)}...`)
    console.log(
      `[v0] 📊 Final network: ${enrichedGraphData.nodes.length} nodes, ${enrichedGraphData.edges.length} edges`,
    )
  } catch (error) {
    console.error("[v0] ❌ Discovery failed:", error)

    const fallbackHash = await generateCommitmentHash({
      nodes: enrichedGraphData.nodes,
      edges: enrichedGraphData.edges,
      timestamp: new Date().toISOString(),
    })

    discoveryMetadata = {
      newNodesCount: 0,
      newEdgesCount: 0,
      lastDiscovery: new Date().toISOString(),
      sources: [],
      liveFeed: [],
      commitmentHash: fallbackHash,
    }
  }

  if (!discoveryMetadata) {
    const fallbackHash = await generateCommitmentHash({
      nodes: enrichedGraphData.nodes,
      edges: enrichedGraphData.edges,
      timestamp: new Date().toISOString(),
    })

    discoveryMetadata = {
      newNodesCount: 0,
      newEdgesCount: 0,
      lastDiscovery: new Date().toISOString(),
      sources: [],
      liveFeed: [],
      commitmentHash: fallbackHash,
    }
  }

  return (
    <NetworkClient
      initialGraphData={enrichedGraphData}
      cdcMetadata={cdcMetadata}
      discoveryMetadata={discoveryMetadata}
    />
  )
}
