"use client"

import { useState, useEffect, useRef } from "react"
import { NetworkGraph } from "./network-graph"
import { NetworkSidebar } from "./network-sidebar"
import type { GraphData, CDCMetadata, DiscoveryMetadata, LiveFeedItem, ClusterSpreadSettings } from "./types"

interface NetworkClientProps {
  initialGraphData: GraphData
  cdcMetadata?: CDCMetadata | null
  discoveryMetadata?: DiscoveryMetadata | null
}

export function NetworkClient({ initialGraphData, cdcMetadata, discoveryMetadata: initialDiscoveryMetadata }: NetworkClientProps) {
  const [graphData, setGraphData] = useState<GraphData>(initialGraphData)
  const [filteredGraphData, setFilteredGraphData] = useState<GraphData>(initialGraphData)
  const [selectedNodeId, setSelectedNodeId] = useState<string | null>(null)
  const [isDiscovering, setIsDiscovering] = useState(false)
  const [liveFeed, setLiveFeed] = useState<LiveFeedItem[]>(initialDiscoveryMetadata?.liveFeed || [])
  const [discoveryMetadata, setDiscoveryMetadata] = useState<DiscoveryMetadata | null>(initialDiscoveryMetadata || null)
  const [clusterSpread, setClusterSpread] = useState<ClusterSpreadSettings>({})
  const [globalSpread, setGlobalSpread] = useState(100)
  const intervalRef = useRef<NodeJS.Timeout | null>(null)
  const previousNodeCount = useRef(initialGraphData.nodes.length)
  const previousEdgeCount = useRef(initialGraphData.edges.length)

  const runDiscovery = async () => {
    if (isDiscovering) return

    setIsDiscovering(true)
    console.log("[Client] Running discovery scan...")

    try {
      const response = await fetch("/api/discover", { method: "POST" })
      const result = await response.json()

      if (result.success) {
        console.log(`[Client] Discovery complete: ${result.stats.nodesFound} new nodes, ${result.stats.edgesFound} new edges`)

        const dataResponse = await fetch("/api/longcovid-network")
        const data = await dataResponse.json()

        if (data.nodes && data.edges) {
          const newGraphData: GraphData = {
            nodes: data.nodes.map((n: any) => ({
              id: n.id,
              label: n.label,
              cluster: n.group,
              layer: n.type,
              stance: n.metadata?.stance,
              emoji: n.metadata?.emoji,
              dataSourceType: n.dataSourceType || n.metadata?.dataSourceType,
            })),
            edges: data.edges.map((e: any) => ({
              id: e.id || `${e.source}-${e.target}`,
              source: e.source,
              target: e.target,
              relation: e.relation,
            })),
          }

          const newNodesCount = newGraphData.nodes.length - previousNodeCount.current
          const newEdgesCount = newGraphData.edges.length - previousEdgeCount.current

          if (data.liveFeed && data.liveFeed.length > 0) {
            setLiveFeed(data.liveFeed)
          }

          setDiscoveryMetadata({
            newNodesCount: Math.max(0, newNodesCount),
            newEdgesCount: Math.max(0, newEdgesCount),
            lastDiscovery: result.timestamp || new Date().toISOString(),
            sources: result.sources || [],
            commitmentHash: discoveryMetadata?.commitmentHash,
          })

          previousNodeCount.current = newGraphData.nodes.length
          previousEdgeCount.current = newGraphData.edges.length

          setGraphData(newGraphData)
          setFilteredGraphData(newGraphData)
        }
      }
    } catch (error) {
      console.error("[Client] Discovery error:", error)
    } finally {
      setIsDiscovering(false)
    }
  }

  const fetchLiveFeed = async () => {
    try {
      const response = await fetch("/api/longcovid-network")
      const data = await response.json()
      if (data.liveFeed && data.liveFeed.length > 0) {
        setLiveFeed(data.liveFeed)
      }
    } catch (error) {
      console.error("[Client] Error fetching live feed:", error)
    }
  }

  useEffect(() => {
    fetchLiveFeed()
    runDiscovery()

    intervalRef.current = setInterval(() => {
      runDiscovery()
    }, 5 * 60 * 1000)

    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current)
      }
    }
  }, [])

  useEffect(() => {
    setFilteredGraphData(graphData)
  }, [graphData])

  return (
    <div className="h-screen flex flex-col bg-[#1a1d29] text-white">
      {isDiscovering && (
        <div className="bg-blue-600 text-white px-4 py-2 text-sm flex items-center gap-2">
          <div className="animate-spin rounded-full h-4 w-4 border-2 border-white border-t-transparent"></div>
          <span>Zoeken naar nieuwe Long COVID data...</span>
        </div>
      )}
      <div className="flex flex-1 overflow-hidden">
        <div className="w-[340px] flex-shrink-0 overflow-hidden">
          <NetworkSidebar
            fullGraphData={graphData}
            onFilteredDataChange={setFilteredGraphData}
            cdcMetadata={cdcMetadata}
            discoveryMetadata={discoveryMetadata}
            liveFeed={liveFeed}
            selectedNodeId={selectedNodeId}
            clusterSpread={clusterSpread}
            onClusterSpreadChange={setClusterSpread}
            globalSpread={globalSpread}
            onGlobalSpreadChange={setGlobalSpread}
          />
        </div>
        <main className="flex-1 overflow-hidden">
          <NetworkGraph
            graphData={filteredGraphData}
            onNodeSelect={setSelectedNodeId}
            clusterSpread={clusterSpread}
            globalSpread={globalSpread}
          />
        </main>
      </div>
    </div>
  )
}
