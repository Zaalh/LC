"use client"

import { useState } from "react"
import { NetworkGraph } from "./network-graph"
import { NetworkSidebar } from "./network-sidebar"
import type { GraphData, CDCMetadata, DiscoveryMetadata } from "./types"

interface NetworkClientProps {
  initialGraphData: GraphData
  cdcMetadata?: CDCMetadata | null
  discoveryMetadata?: DiscoveryMetadata | null // Added discovery metadata prop
}

export function NetworkClient({ initialGraphData, cdcMetadata, discoveryMetadata }: NetworkClientProps) {
  const [filteredGraphData, setFilteredGraphData] = useState<GraphData>(initialGraphData)

  return (
    <div className="h-screen flex flex-col bg-[#1a1d29] text-white">
      <div className="flex flex-1 overflow-hidden">
        <NetworkSidebar
          fullGraphData={initialGraphData}
          onFilteredDataChange={setFilteredGraphData}
          cdcMetadata={cdcMetadata}
          discoveryMetadata={discoveryMetadata}
        />
        <main className="flex-1">
          <NetworkGraph graphData={filteredGraphData} />
        </main>
      </div>
    </div>
  )
}
