"use client"

import { useState, useEffect, useRef } from "react"
import { NetworkGraph } from "./network-graph"
import { NetworkSidebar } from "./network-sidebar"
import type { GraphData, CDCMetadata, DiscoveryMetadata } from "./types"

interface NetworkClientProps {
  initialGraphData: GraphData
  cdcMetadata?: CDCMetadata | null
  discoveryMetadata?: DiscoveryMetadata | null
}

export function NetworkClient({ initialGraphData, cdcMetadata, discoveryMetadata }: NetworkClientProps) {
  const [graphData, setGraphData] = useState<GraphData>(initialGraphData)
  const [filteredGraphData, setFilteredGraphData] = useState<GraphData>(initialGraphData)
  const [selectedNodeId, setSelectedNodeId] = useState<string | null>(null)
  const [isDiscovering, setIsDiscovering] = useState(false)
  const [lastDiscovery, setLastDiscovery] = useState<string | null>(null)
  const intervalRef = useRef<NodeJS.Timeout | null>(null)

  const runDiscovery = async () => {
    if (isDiscovering) return

    setIsDiscovering(true)
    console.log("[Client] Running discovery scan...")

    try {
      const response = await fetch("/api/discover", { method: "POST" })
      const result = await response.json()

      if (result.success) {
        console.log(`[Client] Discovery complete: ${result.stats.nodesFound} new nodes, ${result.stats.edgesFound} new edges`)
        setLastDiscovery(new Date().toISOString())

        const dataResponse = await fetch("/api/discover")
        const data = await dataResponse.json()

        if (data.nodes && data.edges) {
          const newGraphData: GraphData = {
            nodes: data.nodes,
            edges: data.edges,
          }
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

  useEffect(() => {
    const initializeApp = async () => {
      try {
        const seedResponse = await fetch("/api/seed", { method: "POST" })
        const seedResult = await seedResponse.json()

        if (seedResult.success) {
          console.log(`[Client] Database seeded with ${seedResult.nodes} nodes and ${seedResult.edges} edges`)
        }
      } catch (error) {
        console.error("[Client] Seed check error:", error)
      }

      runDiscovery()
    }

    initializeApp()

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
        <div className="w-80 flex-shrink-0 overflow-hidden">
          <NetworkSidebar
            fullGraphData={graphData}
            onFilteredDataChange={setFilteredGraphData}
            cdcMetadata={cdcMetadata}
            discoveryMetadata={discoveryMetadata}
            selectedNodeId={selectedNodeId}
          />
        </div>
        <main className="flex-1 overflow-hidden">
          <NetworkGraph graphData={filteredGraphData} onNodeSelect={setSelectedNodeId} />
        </main>
      </div>
    </div>
  )
}
