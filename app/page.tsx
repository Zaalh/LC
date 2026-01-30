import { NetworkClient } from "@/components/network-client"
import { ulfGraphData } from "@/lib/ulf-graph-data"
import { discoverNewLongCovidData, mergeGraphData, generateCommitmentHash } from "@/lib/data-discovery"
import { validateGraphData, deduplicateNodes, deduplicateEdges } from "@/lib/graph-validator"
import type { DiscoveryMetadata } from "@/components/types"
import { createClient } from "@supabase/supabase-js"

export const dynamic = "force-dynamic"

export default async function Page() {
  let cdcMetadata = null
  let enrichedGraphData = ulfGraphData
  let discoveryMetadata: DiscoveryMetadata | null = null
  let liveFeedData: any[] = []

  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || "https://vvenohmemvozblcjwcyc.supabase.co"
  const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InZ2ZW5vaG1lbXZvemJsY2p3Y3ljIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjY2OTM1NzIsImV4cCI6MjA4MjI2OTU3Mn0.jQmid_HagXaOHnGbXrKv917ZLIKSFI8INmLjrO9K6OI"

  if (!supabaseUrl || !supabaseKey) {
    console.log("[v0] Supabase not configured, using ULF graph data")
    const fallbackHash = await generateCommitmentHash({
      nodes: ulfGraphData.nodes,
      edges: ulfGraphData.edges,
      timestamp: new Date().toISOString(),
    })
    return (
      <NetworkClient
        initialGraphData={ulfGraphData}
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

        const nodesToInsert = ulfGraphData.nodes.map((node) => ({
          id: node.id,
          label: node.label,
          cluster: node.cluster,
          layer: null,
          stance: null,
          emoji: null,
          source: "ulf",
        }))

        const batchSize = 50
        for (let i = 0; i < nodesToInsert.length; i += batchSize) {
          await serviceSupabase.from("network_nodes").insert(nodesToInsert.slice(i, i + batchSize))
        }

        const edgesToInsert = ulfGraphData.edges.map((edge, idx) => ({
          id: `ulf-edge-${idx}`,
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
    console.log("[v0] 🔷 Using Universal Logic Framework (ULF) graph data...")

    const commitmentHash = await generateCommitmentHash({
      nodes: enrichedGraphData.nodes,
      edges: enrichedGraphData.edges,
      timestamp: new Date().toISOString(),
    })

    try {
      const { data } = await supabase.from("live_feed").select("*").order("created_at", { ascending: false }).limit(50)
      liveFeedData = data || []
    } catch (err) {
      console.log("[v0] ⚠️ Could not fetch live feed from database")
    }

    discoveryMetadata = {
      newNodesCount: 0,
      newEdgesCount: 0,
      lastDiscovery: new Date().toISOString(),
      sources: ["Universal Logic Framework"],
      liveFeed:
        liveFeedData.length > 0
          ? liveFeedData.map((item: any) => ({
              id: item.id,
              source: item.source,
              type: item.type,
              title: item.title,
              description: item.description,
              relatedNodeIds: item.related_node_ids,
              url: item.url,
            }))
          : [],
      commitmentHash,
    }

    console.log(`[v0] 🔒 Commitment hash: ${commitmentHash.substring(0, 16)}...`)
    console.log(
      `[v0] 📊 ULF network: ${enrichedGraphData.nodes.length} nodes, ${enrichedGraphData.edges.length} edges`,
    )
  } catch (error) {
    console.error("[v0] ❌ Error loading ULF data:", error)

    const fallbackHash = await generateCommitmentHash({
      nodes: enrichedGraphData.nodes,
      edges: enrichedGraphData.edges,
      timestamp: new Date().toISOString(),
    })

    discoveryMetadata = {
      newNodesCount: 0,
      newEdgesCount: 0,
      lastDiscovery: new Date().toISOString(),
      sources: ["Universal Logic Framework"],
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
