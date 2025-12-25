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
  const [sidebarOpen, setSidebarOpen] = useState(false)

  return (
    <div className="h-screen flex flex-col bg-[#1a1d29] text-white">
      {/* Mobile header with toggle button */}
      <div className="sm:hidden flex items-center justify-between bg-[#13151f] border-b border-[#2a2d3a] px-4 py-3">
        <h1 className="text-sm font-bold">Long COVID Network</h1>
        <button
          onClick={() => setSidebarOpen(!sidebarOpen)}
          className="px-3 py-1 text-xs bg-[#38bdf8] text-white rounded hover:bg-[#0ea5e9] transition"
        >
          {sidebarOpen ? "View Graph" : "View Sidebar"}
        </button>
      </div>

      <div className="flex flex-1 overflow-hidden">
        {/* Sidebar - hidden on mobile by default */}
        <div
          className={`${
            sidebarOpen ? "block" : "hidden"
          } sm:block w-full sm:w-80 overflow-y-auto flex-shrink-0 border-r border-[#2a2d3a]`}
        >
          <NetworkSidebar
            fullGraphData={initialGraphData}
            onFilteredDataChange={setFilteredGraphData}
            cdcMetadata={cdcMetadata}
            discoveryMetadata={discoveryMetadata}
          />
        </div>

        {/* Main graph - full width on mobile when sidebar is closed */}
        <main className={`${sidebarOpen ? "hidden" : "block"} sm:block flex-1`}>
          <NetworkGraph graphData={filteredGraphData} />
        </main>
      </div>
    </div>
  )
}
