"use client"

import { useState } from "react"
import { NetworkGraph } from "./network-graph"
import { NetworkSidebar } from "./network-sidebar"
import type { GraphData, CDCMetadata, DiscoveryMetadata } from "./types"

interface NetworkClientProps {
  initialGraphData: GraphData
  cdcMetadata?: CDCMetadata | null
  discoveryMetadata?: DiscoveryMetadata | null | undefined
}

export function NetworkClient({ initialGraphData, cdcMetadata, discoveryMetadata }: NetworkClientProps) {
  const [filteredGraphData, setFilteredGraphData] = useState<GraphData>(initialGraphData)
  const [selectedNodeId, setSelectedNodeId] = useState<string | null>(null)

  return (
    <div className="h-screen flex flex-col bg-[#1a1d29] text-white">
      <div className="flex flex-1 overflow-hidden">
        <div className="w-80 flex-shrink-0 overflow-hidden">
          <NetworkSidebar
            fullGraphData={initialGraphData}
            onFilteredDataChange={setFilteredGraphData}
            cdcMetadata={cdcMetadata}
            discoveryMetadata={discoveryMetadata ?? undefined}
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
