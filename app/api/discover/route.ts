import { NextResponse } from "next/server"
import { createClient } from "@supabase/supabase-js"
import { discoverNewLongCovidData } from "@/lib/data-discovery"

export const dynamic = "force-dynamic"
export const maxDuration = 60

export async function POST() {
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL
  const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY

  if (!supabaseUrl || !supabaseKey) {
    return NextResponse.json({ success: false, error: "Supabase not configured" }, { status: 500 })
  }

  try {
    const supabase = createClient(supabaseUrl, supabaseKey)

    console.log("[Discovery] Starting autonomous discovery scan...")
    const discoveredData = await discoverNewLongCovidData()

    const stats = {
      nodesFound: 0,
      edgesFound: 0,
      feedItems: 0,
    }

    for (const node of discoveredData.newNodes) {
      const { error } = await supabase.from("network_nodes").upsert(
        {
          id: node.id,
          label: node.label,
          cluster: node.cluster,
          layer: node.layer,
          stance: node.stance,
          emoji: node.emoji,
          source: discoveredData.sources[0] || "autonomous",
          updated_at: new Date().toISOString(),
        },
        {
          onConflict: "id",
          ignoreDuplicates: false,
        },
      )

      if (!error) stats.nodesFound++
    }

    for (const edge of discoveredData.newEdges) {
      const { error } = await supabase.from("network_edges").upsert(
        {
          id: edge.id,
          source: edge.source,
          target: edge.target,
          relation: edge.relation,
        },
        {
          onConflict: "id",
          ignoreDuplicates: true,
        },
      )

      if (!error) stats.edgesFound++
    }

    for (const item of discoveredData.liveFeed) {
      await supabase.from("live_feed").insert({
        timestamp: new Date().toISOString(),
        source: item.source,
        type: item.type,
        title: item.title,
        description: item.description,
        related_node_ids: item.relatedNodeIds,
        url: item.url,
      })
      stats.feedItems++
    }

    await supabase.from("discovery_logs").insert({
      timestamp: discoveredData.timestamp,
      source: discoveredData.sources.join(", "),
      nodes_found: stats.nodesFound,
      edges_found: stats.edgesFound,
      status: "success",
      metadata: { sources: discoveredData.sources, feedItems: stats.feedItems },
    })

    console.log(`[Discovery] Complete: ${stats.nodesFound} nodes, ${stats.edgesFound} edges, ${stats.feedItems} feed items`)

    return NextResponse.json({
      success: true,
      stats,
      sources: discoveredData.sources,
      timestamp: discoveredData.timestamp,
    })
  } catch (error) {
    console.error("[Discovery] Error:", error)

    try {
      const supabase = createClient(supabaseUrl!, supabaseKey!)
      await supabase.from("discovery_logs").insert({
        timestamp: new Date().toISOString(),
        source: "error",
        nodes_found: 0,
        edges_found: 0,
        status: "error",
        metadata: { error: String(error) },
      })
    } catch (logError) {
      console.error("[Discovery] Could not log error:", logError)
    }

    return NextResponse.json({ success: false, error: String(error) }, { status: 500 })
  }
}

export async function GET() {
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL
  const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY

  if (!supabaseUrl || !supabaseKey) {
    return NextResponse.json({ error: "Supabase not configured" }, { status: 500 })
  }

  try {
    const supabase = createClient(supabaseUrl, supabaseKey)

    const [nodesResult, edgesResult, feedResult, logsResult] = await Promise.all([
      supabase.from("network_nodes").select("*"),
      supabase.from("network_edges").select("*"),
      supabase.from("live_feed").select("*").order("created_at", { ascending: false }).limit(50),
      supabase.from("discovery_logs").select("*").order("timestamp", { ascending: false }).limit(10),
    ])

    return NextResponse.json({
      nodes: nodesResult.data || [],
      edges: edgesResult.data || [],
      liveFeed: feedResult.data || [],
      logs: logsResult.data || [],
    })
  } catch (error) {
    console.error("[Discovery] GET error:", error)
    return NextResponse.json({ error: String(error) }, { status: 500 })
  }
}
