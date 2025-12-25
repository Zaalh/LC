"use client"

import { useState, useEffect } from "react"
import type { GraphData, CDCRecord, CovidStats, CDCMetadata, DiscoveryMetadata, DataSourceType } from "./types"
import { dataSources } from "@/lib/data-sources"

const layerColors: Record<string, string> = {
  medical: "#06b6d4", // cyan
  institutions: "#f59e0b", // amber
  government: "#8b5cf6", // violet
  patients: "#a78bfa", // purple
  advocacy: "#ec4899", // pink - Added advocacy layer color
  symptoms: "#f43f5e", // rose
  research: "#10b981", // emerald
  treatments: "#3b82f6", // blue
  media: "#6b7280", // gray
  data: "#ec4899",
  mechanisms: "#a855f7",
  "data-source": "#eab308", // yellow
  comorbidities: "#14b8a6", // teal - Added comorbidities layer color
}

interface NetworkSidebarProps {
  fullGraphData: GraphData
  onFilteredDataChange: (data: GraphData) => void
  cdcData?: CDCRecord[] | null
  covidStats?: CovidStats | null
  cdcMetadata?: CDCMetadata | null
  discoveryMetadata?: DiscoveryMetadata // Added discovery metadata prop
}

export function NetworkSidebar({
  fullGraphData,
  onFilteredDataChange,
  cdcData,
  covidStats,
  cdcMetadata,
  discoveryMetadata, // Destructure new prop
  selectedNodeId, // Added selectedNodeId prop
}: NetworkSidebarProps & { selectedNodeId?: string | null }) {
  const [activeLayers, setActiveLayers] = useState<Set<string>>(
    new Set(["symptoms", "research", "mechanisms", "treatments", "media", "data", "data-source"]),
  )

  const [activeDataSourceTypes, setActiveDataSourceTypes] = useState<Set<DataSourceType>>(
    new Set(["social-media", "cohort-registry", "omics-genetics", "clinical-review"]),
  )

  const [currentTime, setCurrentTime] = useState<string>("")

  useEffect(() => {
    setCurrentTime(new Date().toLocaleTimeString())
  }, [])

  useEffect(() => {
    const filteredData: GraphData = {
      nodes: fullGraphData.nodes.filter((node) => {
        if (!activeLayers.has(node.layer)) return false
        if (node.layer === "data-source" && node.dataSourceType) {
          return activeDataSourceTypes.has(node.dataSourceType)
        }
        return true
      }),
      edges: fullGraphData.edges.filter((edge) => {
        const sourceNode = fullGraphData.nodes.find((n) => n.id === edge.source)
        const targetNode = fullGraphData.nodes.find((n) => n.id === edge.target)
        if (!sourceNode || !targetNode) return false

        const sourceVisible = activeLayers.has(sourceNode.layer)
        const targetVisible = activeLayers.has(targetNode.layer)

        const sourceDataSourceVisible =
          sourceNode.layer !== "data-source" ||
          !sourceNode.dataSourceType ||
          activeDataSourceTypes.has(sourceNode.dataSourceType)

        const targetDataSourceVisible =
          targetNode.layer !== "data-source" ||
          !targetNode.dataSourceType ||
          activeDataSourceTypes.has(targetNode.dataSourceType)

        return sourceVisible && targetVisible && sourceDataSourceVisible && targetDataSourceVisible
      }),
    }
    onFilteredDataChange(filteredData)
  }, [activeLayers, activeDataSourceTypes, fullGraphData, onFilteredDataChange])

  const toggleLayer = (layer: string) => {
    setActiveLayers((prev) => {
      const next = new Set(prev)
      if (next.has(layer)) {
        next.delete(layer)
      } else {
        next.add(layer)
      }
      return next
    })
  }

  const toggleDataSourceType = (type: DataSourceType) => {
    setActiveDataSourceTypes((prev) => {
      const next = new Set(prev)
      if (next.has(type)) {
        next.delete(type)
      } else {
        next.add(type)
      }
      return next
    })
  }

  const filteredGraphData: GraphData = {
    nodes: fullGraphData.nodes.filter((node) => {
      if (!activeLayers.has(node.layer)) return false
      if (node.layer === "data-source" && node.dataSourceType) {
        return activeDataSourceTypes.has(node.dataSourceType)
      }
      return true
    }),
    edges: fullGraphData.edges.filter((edge) => {
      const sourceNode = fullGraphData.nodes.find((n) => n.id === edge.source)
      const targetNode = fullGraphData.nodes.find((n) => n.id === edge.target)
      if (!sourceNode || !targetNode) return false

      const sourceVisible = activeLayers.has(sourceNode.layer)
      const targetVisible = activeLayers.has(targetNode.layer)

      const sourceDataSourceVisible =
        sourceNode.layer !== "data-source" ||
        !sourceNode.dataSourceType ||
        activeDataSourceTypes.has(sourceNode.dataSourceType)

      const targetDataSourceVisible =
        targetNode.layer !== "data-source" ||
        !targetNode.dataSourceType ||
        activeDataSourceTypes.has(targetNode.dataSourceType)

      return sourceVisible && targetVisible && sourceDataSourceVisible && targetDataSourceVisible
    }),
  }

  const calculatedCdcStats = cdcData
    ? {
        totalRecords: cdcData.length,
        indicators: [...new Set(cdcData.map((r) => r.indicator).filter(Boolean))].length,
        states: [...new Set(cdcData.map((r) => r.state).filter(Boolean))].length,
        latestPeriod: cdcData[0]?.time_period_label || "N/A",
      }
    : null

  const allNodes = fullGraphData.nodes
  const allEdges = fullGraphData.edges

  const selectedNode = selectedNodeId ? fullGraphData.nodes.find((n) => n.id === selectedNodeId) : null
  const selectedNodeConnections = selectedNode
    ? fullGraphData.edges
        .filter((e) => e.source === selectedNode.id || e.target === selectedNode.id)
        .map((edge) => {
          const isSource = edge.source === selectedNode.id
          const neighborId = isSource ? edge.target : edge.source
          const neighbor = fullGraphData.nodes.find((n) => n.id === neighborId)
          return {
            neighbor: neighbor?.label || neighborId,
            relation: edge.relation,
            evidenceLevel: edge.evidenceLevel || "unknown",
            weight: edge.weight || 1,
          }
        })
        .sort((a, b) => b.weight - a.weight)
    : []

  return (
    <aside className="w-[340px] h-screen bg-[#13151f] border-r border-[#2a2d3a] overflow-y-auto p-5 space-y-5 text-sm">
      {selectedNode && (
        <section className="bg-gradient-to-br from-cyan-950/40 to-cyan-900/20 border border-cyan-500/30 rounded p-4">
          <h3 className="text-white font-semibold text-xs uppercase tracking-wider mb-3 flex items-center gap-2">
            <div className="w-3 h-3 rounded-full bg-cyan-400"></div>
            Selected Node
          </h3>

          <div className="space-y-3">
            {/* Node Details Card */}
            <div className="bg-[#0d0e14]/60 border border-cyan-500/20 rounded-md p-3">
              <div className="text-sm font-bold text-white mb-1">{selectedNode.label}</div>
              <div className="text-[10px] text-slate-400 uppercase tracking-wide mb-2">
                Type: <span className="text-cyan-400">{selectedNode.layer}</span>
              </div>
              {selectedNode.evidenceSummary && (
                <div className="text-[11px] text-slate-300 mb-2">{selectedNode.evidenceSummary}</div>
              )}
              {selectedNode.sourceCount && (
                <div className="text-[10px] text-slate-400">
                  Sources: <span className="text-cyan-400 font-medium">{selectedNode.sourceCount}</span>
                </div>
              )}
            </div>

            {/* Direct Connections */}
            {selectedNodeConnections.length > 0 && (
              <div className="bg-[#0d0e14]/60 border border-cyan-500/20 rounded-md p-3">
                <div className="text-[10px] text-slate-400 uppercase tracking-wide mb-2">
                  Direct Connections ({selectedNodeConnections.length})
                </div>
                <div className="space-y-2 max-h-60 overflow-y-auto">
                  {selectedNodeConnections.slice(0, 10).map((conn, idx) => (
                    <div key={idx} className="text-[11px] border-l-2 border-cyan-500/30 pl-2">
                      <div className="text-white font-medium">{conn.neighbor}</div>
                      <div className="text-slate-400 flex items-center gap-2">
                        <span className="text-cyan-400">{conn.relation}</span>
                        <span>•</span>
                        <span className="text-emerald-400">{conn.evidenceLevel}</span>
                        <span>•</span>
                        <span className="text-slate-500">weight: {conn.weight}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </section>
      )}

      <div className="text-[11px] text-slate-500 pb-3 border-b border-[#2a2d3a]">
        Left-click: rotate, Mouse-wheel/middle-click: zoom, Right-click: pan
      </div>

      {discoveryMetadata && discoveryMetadata.newNodesCount > 0 && (
        <section className="bg-gradient-to-br from-emerald-950/40 to-emerald-900/20 border border-emerald-500/30 rounded p-4">
          <h3 className="text-white font-semibold text-xs uppercase tracking-wider mb-3 flex items-center gap-2">
            <div className="relative">
              <span className="absolute inline-flex h-3 w-3 animate-ping bg-emerald-400 rounded-full opacity-75"></span>
              <span className="relative inline-flex h-3 w-3 bg-emerald-500 rounded-full"></span>
            </div>
            Auto-Discovery Active
          </h3>
          <div className="space-y-2">
            {/* New Nodes Card */}
            <div className="bg-[#0d0e14]/60 border border-emerald-500/20 rounded-md p-2.5">
              <div className="flex justify-between items-center">
                <span className="text-[10px] text-slate-400 uppercase tracking-wide">New Nodes</span>
                <span className="text-2xl font-bold text-emerald-400">{discoveryMetadata.newNodesCount}</span>
              </div>
            </div>

            {/* New Connections Card */}
            <div className="bg-[#0d0e14]/60 border border-emerald-500/20 rounded-md p-2.5">
              <div className="flex justify-between items-center">
                <span className="text-[10px] text-slate-400 uppercase tracking-wide">New Connections</span>
                <span className="text-2xl font-bold text-emerald-400">{discoveryMetadata.newEdgesCount}</span>
              </div>
            </div>

            {/* Data Sources */}
            <div className="bg-[#0d0e14]/60 border border-emerald-500/20 rounded-md p-2.5">
              <div className="text-[10px] text-slate-400 uppercase tracking-wide mb-1">Data Sources</div>
              <div className="text-[11px] text-white font-medium flex flex-wrap gap-1">
                {dataSources.slice(0, 4).map((ds) => (
                  <span key={ds.id} className="bg-emerald-500/10 px-2 py-0.5 rounded text-emerald-400">
                    {ds.label.split(" ")[0]}
                  </span>
                ))}
              </div>
            </div>

            {/* Last Updated */}
            {currentTime && (
              <div className="pt-2 border-t border-emerald-500/20 text-[10px] text-slate-500 flex items-center gap-1">
                <span>Last updated:</span>
                <span className="text-emerald-400 font-medium">
                  {new Date(discoveryMetadata.lastDiscovery).toLocaleTimeString()}
                </span>
              </div>
            )}
          </div>

          <div className="mt-4 pt-4 border-t border-emerald-500/20">
            <h4 className="text-white font-semibold text-xs uppercase tracking-wider mb-3">Network Layers</h4>
            <div className="space-y-2.5">
              <label className="flex items-center gap-2.5 cursor-pointer text-[11px] hover:text-white transition-colors">
                <input
                  type="checkbox"
                  data-layer="symptoms"
                  checked={activeLayers.has("symptoms")}
                  onChange={() => toggleLayer("symptoms")}
                  className="w-3.5 h-3.5 rounded border-[#2a2d3a] bg-[#1a1d29] text-[#38bdf8] focus:ring-1 focus:ring-[#38bdf8] focus:ring-offset-0"
                />
                <span className="w-3 h-3 rounded-full" style={{ backgroundColor: layerColors.symptoms }}></span>
                <span className="text-slate-400">Symptoms</span>
              </label>
              <label className="flex items-center gap-2.5 cursor-pointer text-[11px] hover:text-white transition-colors">
                <input
                  type="checkbox"
                  data-layer="research"
                  checked={activeLayers.has("research")}
                  onChange={() => toggleLayer("research")}
                  className="w-3.5 h-3.5 rounded border-[#2a2d3a] bg-[#1a1d29] text-[#38bdf8] focus:ring-1 focus:ring-[#38bdf8] focus:ring-offset-0"
                />
                <span className="w-3 h-3 rounded-full" style={{ backgroundColor: layerColors.research }}></span>
                <span className="text-slate-400">Research Mechanisms</span>
              </label>
              <label className="flex items-center gap-2.5 cursor-pointer text-[11px] hover:text-white transition-colors">
                <input
                  type="checkbox"
                  data-layer="mechanisms"
                  checked={activeLayers.has("mechanisms")}
                  onChange={() => toggleLayer("mechanisms")}
                  className="w-3.5 h-3.5 rounded border-[#2a2d3a] bg-[#1a1d29] text-[#38bdf8] focus:ring-1 focus:ring-[#38bdf8] focus:ring-offset-0"
                />
                <span className="w-3 h-3 rounded-full" style={{ backgroundColor: layerColors.mechanisms }}></span>
                <span className="text-slate-400">Mechanisms (EDS, POTS, microclots, MCAS, …)</span>
              </label>
              <label className="flex items-center gap-2.5 cursor-pointer text-[11px] hover:text-white transition-colors">
                <input
                  type="checkbox"
                  data-layer="treatments"
                  checked={activeLayers.has("treatments")}
                  onChange={() => toggleLayer("treatments")}
                  className="w-3.5 h-3.5 rounded border-[#2a2d3a] bg-[#1a1d29] text-[#38bdf8] focus:ring-1 focus:ring-[#38bdf8] focus:ring-offset-0"
                />
                <span className="w-3 h-3 rounded-full" style={{ backgroundColor: layerColors.treatments }}></span>
                <span className="text-slate-400">Treatments</span>
              </label>
              <label className="flex items-center gap-2.5 cursor-pointer text-[11px] hover:text-white transition-colors">
                <input
                  type="checkbox"
                  data-layer="media"
                  checked={activeLayers.has("media")}
                  onChange={() => toggleLayer("media")}
                  className="w-3.5 h-3.5 rounded border-[#2a2d3a] bg-[#1a1d29] text-[#38bdf8] focus:ring-1 focus:ring-[#38bdf8] focus:ring-offset-0"
                />
                <span className="w-3 h-3 rounded-full" style={{ backgroundColor: layerColors.media }}></span>
                <span className="text-slate-400">Media & Influencers</span>
              </label>
              <label className="flex items-center gap-2.5 cursor-pointer text-[11px] hover:text-white transition-colors">
                <input
                  type="checkbox"
                  data-layer="data"
                  checked={activeLayers.has("data")}
                  onChange={() => toggleLayer("data")}
                  className="w-3.5 h-3.5 rounded border-[#2a2d3a] bg-[#1a1d29] text-[#38bdf8] focus:ring-1 focus:ring-[#38bdf8] focus:ring-offset-0"
                />
                <span className="w-3 h-3 rounded-full" style={{ backgroundColor: layerColors.data }}></span>
                <span className="text-slate-400">Live Data & Demographics</span>
              </label>
              <label className="flex items-center gap-2.5 cursor-pointer text-[11px] hover:text-white transition-colors">
                <input
                  type="checkbox"
                  data-layer="data-source"
                  checked={activeLayers.has("data-source")}
                  onChange={() => toggleLayer("data-source")}
                  className="w-3.5 h-3.5 rounded border-[#2a2d3a] bg-[#1a1d29] text-[#38bdf8] focus:ring-1 focus:ring-[#38bdf8] focus:ring-offset-0"
                />
                <span className="w-3 h-3 rounded-full" style={{ backgroundColor: layerColors["data-source"] }}></span>
                <span className="text-slate-400">Data Sources (studies, cohorts, omics)</span>
              </label>

              <div className="border-t border-[#2a2d3a] my-3 pt-3">
                <div className="text-[10px] text-slate-500 uppercase tracking-wider mb-2">Optional Layers</div>
              </div>

              <label className="flex items-center gap-2.5 cursor-pointer text-[11px] hover:text-white transition-colors">
                <input
                  type="checkbox"
                  data-layer="patients"
                  checked={activeLayers.has("patients")}
                  onChange={() => toggleLayer("patients")}
                  className="w-3.5 h-3.5 rounded border-[#2a2d3a] bg-[#1a1d29] text-[#38bdf8] focus:ring-1 focus:ring-[#38bdf8] focus:ring-offset-0"
                />
                <span className="w-3 h-3 rounded-full" style={{ backgroundColor: layerColors.patients }}></span>
                <span className="text-slate-400">Patients</span>
              </label>
              <label className="flex items-center gap-2.5 cursor-pointer text-[11px] hover:text-white transition-colors">
                <input
                  type="checkbox"
                  data-layer="medical"
                  checked={activeLayers.has("medical")}
                  onChange={() => toggleLayer("medical")}
                  className="w-3.5 h-3.5 rounded border-[#2a2d3a] bg-[#1a1d29] text-[#38bdf8] focus:ring-1 focus:ring-[#38bdf8] focus:ring-offset-0"
                />
                <span className="w-3 h-3 rounded-full" style={{ backgroundColor: layerColors.medical }}></span>
                <span className="text-slate-400">Medical Institutions</span>
              </label>
              <label className="flex items-center gap-2.5 cursor-pointer text-[11px] hover:text-white transition-colors">
                <input
                  type="checkbox"
                  data-layer="government"
                  checked={activeLayers.has("government")}
                  onChange={() => toggleLayer("government")}
                  className="w-3.5 h-3.5 rounded border-[#2a2d3a] bg-[#1a1d29] text-[#38bdf8] focus:ring-1 focus:ring-[#38bdf8] focus:ring-offset-0"
                />
                <span className="w-3 h-3 rounded-full" style={{ backgroundColor: layerColors.government }}></span>
                <span className="text-slate-400">Government</span>
              </label>
              <label className="flex items-center gap-2.5 cursor-pointer text-[11px] hover:text-white transition-colors">
                <input
                  type="checkbox"
                  data-layer="advocacy"
                  checked={activeLayers.has("advocacy")}
                  onChange={() => toggleLayer("advocacy")}
                  className="w-3.5 h-3.5 rounded border-[#2a2d3a] bg-[#1a1d29] text-[#38bdf8] focus:ring-1 focus:ring-[#38bdf8] focus:ring-offset-0"
                />
                <span className="w-3 h-3 rounded-full" style={{ backgroundColor: layerColors.advocacy }}></span>
                <span className="text-slate-400">Advocacy Groups</span>
              </label>
              <label className="flex items-center gap-2.5 cursor-pointer text-[11px] hover:text-white transition-colors">
                <input
                  type="checkbox"
                  data-layer="institutions"
                  checked={activeLayers.has("institutions")}
                  onChange={() => toggleLayer("institutions")}
                  className="w-3.5 h-3.5 rounded border-[#2a2d3a] bg-[#1a1d29] text-[#38bdf8] focus:ring-1 focus:ring-[#38bdf8] focus:ring-offset-0"
                />
                <span className="w-3 h-3 rounded-full" style={{ backgroundColor: layerColors.institutions }}></span>
                <span className="text-slate-400">Research Institutions</span>
              </label>
              <label className="flex items-center gap-2.5 cursor-pointer text-[11px] hover:text-white transition-colors">
                <input
                  type="checkbox"
                  data-layer="comorbidities"
                  checked={activeLayers.has("comorbidities")}
                  onChange={() => toggleLayer("comorbidities")}
                  className="w-3.5 h-3.5 rounded border-[#2a2d3a] bg-[#1a1d29] text-[#38bdf8] focus:ring-1 focus:ring-[#38bdf8] focus:ring-offset-0"
                />
                <span className="w-3 h-3 rounded-full" style={{ backgroundColor: layerColors.comorbidities }}></span>
                <span className="text-slate-400">Comorbidities (ME/CFS, Fibro, EDS, …)</span>
              </label>
            </div>
          </div>

          <div className="mt-4 pt-4 border-t border-emerald-500/20">
            <h4 className="text-white font-semibold text-xs uppercase tracking-wider mb-3">Data Sources</h4>

            {/* Data Source Type Filters */}
            <div className="space-y-2.5 mb-4">
              <label className="flex items-center gap-2.5 cursor-pointer text-[11px] hover:text-white transition-colors">
                <input
                  type="checkbox"
                  checked={activeDataSourceTypes.has("social-media")}
                  onChange={() => toggleDataSourceType("social-media")}
                  className="w-3.5 h-3.5 rounded border-[#2a2d3a] bg-[#1a1d29] text-[#38bdf8] focus:ring-1 focus:ring-[#38bdf8] focus:ring-offset-0"
                />
                <span className="text-slate-400">Social Media (Twitter/X)</span>
              </label>
              <label className="flex items-center gap-2.5 cursor-pointer text-[11px] hover:text-white transition-colors">
                <input
                  type="checkbox"
                  checked={activeDataSourceTypes.has("cohort-registry")}
                  onChange={() => toggleDataSourceType("cohort-registry")}
                  className="w-3.5 h-3.5 rounded border-[#2a2d3a] bg-[#1a1d29] text-[#38bdf8] focus:ring-1 focus:ring-[#38bdf8] focus:ring-offset-0"
                />
                <span className="text-slate-400">Cohorts & Registries</span>
              </label>
              <label className="flex items-center gap-2.5 cursor-pointer text-[11px] hover:text-white transition-colors">
                <input
                  type="checkbox"
                  checked={activeDataSourceTypes.has("omics-genetics")}
                  onChange={() => toggleDataSourceType("omics-genetics")}
                  className="w-3.5 h-3.5 rounded border-[#2a2d3a] bg-[#1a1d29] text-[#38bdf8] focus:ring-1 focus:ring-[#38bdf8] focus:ring-offset-0"
                />
                <span className="text-slate-400">Omics & Genetics</span>
              </label>
              <label className="flex items-center gap-2.5 cursor-pointer text-[11px] hover:text-white transition-colors">
                <input
                  type="checkbox"
                  checked={activeDataSourceTypes.has("clinical-review")}
                  onChange={() => toggleDataSourceType("clinical-review")}
                  className="w-3.5 h-3.5 rounded border-[#2a2d3a] bg-[#1a1d29] text-[#38bdf8] focus:ring-1 focus:ring-[#38bdf8] focus:ring-offset-0"
                />
                <span className="text-slate-400">Clinical Reviews</span>
              </label>
            </div>

            {/* Data Source List */}
            <div className="space-y-2">
              {dataSources
                .filter((ds) => activeDataSourceTypes.has(ds.type))
                .map((ds) => (
                  <div
                    key={ds.id}
                    className="bg-[#1a1d29] rounded border border-[#2a2d3a] p-2 hover:border-[#38bdf8] transition-colors"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex-1 min-w-0">
                        <div className="text-[11px] text-slate-300 font-medium truncate">{ds.label}</div>
                        <div className="text-[10px] text-slate-500 mt-0.5">{ds.description}</div>
                      </div>
                      <a
                        href={ds.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-[#38bdf8] hover:text-[#0ea5e9] transition-colors flex-shrink-0"
                      >
                        <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth={2}
                            d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14"
                          />
                        </svg>
                      </a>
                    </div>
                    <div className="mt-1.5">
                      <span className="inline-block text-[9px] px-1.5 py-0.5 rounded bg-[#2a2d3a] text-slate-400">
                        {ds.type.replace("-", " ")}
                      </span>
                    </div>
                  </div>
                ))}
            </div>
          </div>
        </section>
      )}

      {discoveryMetadata?.liveFeed && discoveryMetadata.liveFeed.length > 0 && (
        <section className="bg-gradient-to-br from-[#1e2030] to-[#1a1c28] border border-[#38bdf8]/30 rounded p-4">
          <div className="flex items-center justify-between mb-3">
            <h3 className="text-white font-semibold text-xs uppercase tracking-wider flex items-center gap-2">
              <span className="relative flex h-3 w-3">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-3 w-3 bg-green-500"></span>
              </span>
              Live Feed
            </h3>
            <span className="text-[9px] text-green-400 font-medium px-2 py-0.5 bg-green-400/10 rounded-full uppercase tracking-wide">
              LIVE
            </span>
          </div>

          <div className="text-[10px] text-slate-400 mb-3">
            Showing latest {Math.min(discoveryMetadata.liveFeed.length, 10)} discoveries
          </div>

          <div className="space-y-2 max-h-[300px] overflow-y-auto">
            {discoveryMetadata.liveFeed.slice(0, 10).map((item) => (
              <div
                key={item.id}
                className="bg-[#0d0e14]/60 border border-[#2a2d3a] rounded p-2.5 hover:border-[#38bdf8]/30 transition-colors"
              >
                <div className="flex items-start gap-2">
                  <span className="text-xs mt-0.5">
                    {item.type === "treatment" && "💊"}
                    {item.type === "symptom" && "🩺"}
                    {item.type === "research" && "🔬"}
                    {item.type === "biomarker" && "🧬"}
                    {item.type === "advocacy" && "👥"}
                  </span>
                  <div className="flex-1 min-w-0">
                    <div className="text-[11px] text-white font-medium truncate">{item.title}</div>
                    <div className="text-[10px] text-slate-400 mt-0.5">{item.description}</div>
                    <div className="flex items-center gap-2 mt-1.5">
                      <span className="text-[9px] text-[#38bdf8] bg-[#38bdf8]/10 px-1.5 py-0.5 rounded">
                        {item.source}
                      </span>
                      {currentTime && (
                        <span className="text-[9px] text-slate-500">{new Date(item.timestamp).toLocaleTimeString()}</span>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>

          <div className="mt-3 pt-3 border-t border-[#2a2d3a]">
            <div className="flex items-center justify-between text-[10px]">
              <span className="text-slate-400">Update frequency:</span>
              <span className="text-[#38bdf8] font-medium">60 min</span>
            </div>
          </div>
        </section>
      )}

      {cdcMetadata && (
        <section className="bg-gradient-to-br from-[#0d0e14] to-[#13151f] border border-[#38bdf8]/20 rounded p-4 shadow-lg">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-white font-semibold text-xs uppercase tracking-wider flex items-center gap-2">
              <span className="relative flex h-3 w-3">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-3 w-3 bg-green-500"></span>
              </span>
              Live Data Stream
            </h3>
            <span className="text-[10px] text-green-400 font-medium px-2 py-0.5 bg-green-400/10 rounded-full">
              ACTIVE
            </span>
          </div>

          <div className="space-y-3">
            {/* Network Stats */}
            <div className="bg-[#1a1d28]/50 rounded p-3 border border-[#2a2d3a]">
              <div className="text-[10px] text-slate-500 uppercase tracking-wide mb-2">Network Overview</div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <div className="text-[11px] text-slate-400">Total Nodes</div>
                  <div className="text-lg font-bold text-[#38bdf8] mt-1">{allNodes.length}</div>
                </div>
                <div>
                  <div className="text-[11px] text-slate-400">Connections</div>
                  <div className="text-lg font-bold text-[#38bdf8] mt-1">{allEdges.length}</div>
                </div>
              </div>
            </div>

            {/* CDC Data Stats */}
            <div className="bg-[#1a1d28]/50 rounded p-3 border border-[#2a2d3a]">
              <div className="text-[10px] text-slate-500 uppercase tracking-wide mb-2">CDC Post-COVID Data</div>
              <div className="space-y-2 text-[11px]">
                <div className="flex justify-between items-center">
                  <span className="text-slate-400">Records</span>
                  <span className="text-white font-semibold bg-[#38bdf8]/10 px-2 py-0.5 rounded">
                    {cdcMetadata.totalRecords.toLocaleString()}
                  </span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-slate-400">Indicators</span>
                  <span className="text-[#38bdf8] font-medium">{cdcMetadata.indicators}</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-slate-400">Demographics</span>
                  <span className="text-[#38bdf8] font-medium">{cdcMetadata.groups}</span>
                </div>
                <div className="flex justify-between items-center pt-2 border-t border-[#2a2d3a]">
                  <span className="text-slate-400">Latest Period</span>
                  <span className="text-white font-medium text-[10px]">{cdcMetadata.latestPeriod}</span>
                </div>
              </div>
            </div>

            {/* Auto-Discovery Status */}
            <div className="bg-gradient-to-br from-emerald-950/40 to-emerald-900/20 rounded p-3 border border-emerald-500/30">
              <div className="flex items-center justify-between mb-2">
                <div className="flex items-center gap-2">
                  <div className="relative">
                    <span className="absolute inline-flex h-2 w-2 animate-ping bg-emerald-400 rounded-full opacity-75"></span>
                    <span className="relative inline-flex h-2 w-2 bg-emerald-500 rounded-full"></span>
                  </div>
                  <div className="text-[10px] text-emerald-400 uppercase tracking-wide font-semibold">
                    Auto-Discovery
                  </div>
                </div>
                <span className="text-[9px] text-emerald-400/70 bg-emerald-500/10 px-2 py-0.5 rounded">
                  Every 60 min
                </span>
              </div>
              <div className="text-[11px] text-slate-400 leading-relaxed">
                Autonomously searches for new Long COVID research, clinical trials, treatments, and biomarkers
              </div>
            </div>

            {/* Last Update */}
            <div className="text-[10px] text-slate-500 text-center pt-2 border-t border-[#2a2d3a]">
              Last updated: {currentTime}
            </div>
          </div>
        </section>
      )}

      {calculatedCdcStats && (
        <section className="bg-[#0d0e14] border border-[#2a2d3a] rounded p-4">
          <h3 className="text-white font-semibold text-xs uppercase tracking-wider mb-3 flex items-center gap-2">
            <span className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></span>
            Live CDC Data
          </h3>
          <div className="text-[11px] text-slate-400 space-y-2">
            <div className="flex justify-between">
              <span>Post-COVID records:</span>
              <span className="text-[#38bdf8] font-medium">{calculatedCdcStats.totalRecords}</span>
            </div>
            <div className="flex justify-between">
              <span>Indicators tracked:</span>
              <span className="text-[#38bdf8] font-medium">{calculatedCdcStats.indicators}</span>
            </div>
            <div className="flex justify-between">
              <span>Latest period:</span>
              <span className="text-white font-medium">{calculatedCdcStats.latestPeriod}</span>
            </div>
          </div>
        </section>
      )}

      {covidStats && covidStats.actuals && (
        <section className="bg-[#0d0e14] border border-[#2a2d3a] rounded p-4">
          <h3 className="text-white font-semibold text-xs uppercase tracking-wider mb-3 flex items-center gap-2">
            <span className="w-2 h-2 bg-orange-500 rounded-full animate-pulse"></span>
            COVID-19 Trends (US)
          </h3>
          <div className="text-[11px] text-slate-400 space-y-2">
            {covidStats.actuals.hospitalBeds?.currentUsageCovid !== undefined && (
              <div className="flex justify-between">
                <span>Hospital beds (COVID):</span>
                <span className="text-orange-400 font-medium">
                  {covidStats.actuals.hospitalBeds.currentUsageCovid.toLocaleString()}
                </span>
              </div>
            )}
            {covidStats.actuals.icuBeds?.currentUsageCovid !== undefined && (
              <div className="flex justify-between">
                <span>ICU beds (COVID):</span>
                <span className="text-red-400 font-medium">
                  {covidStats.actuals.icuBeds.currentUsageCovid.toLocaleString()}
                </span>
              </div>
            )}
            {covidStats.metrics?.caseDensity !== undefined && (
              <div className="flex justify-between">
                <span>Case density:</span>
                <span className="text-white font-medium">{covidStats.metrics.caseDensity.toFixed(1)}</span>
              </div>
            )}
            {covidStats.lastUpdatedDate && (
              <div className="pt-2 border-t border-[#2a2d3a] text-[10px] text-slate-600">
                Updated: {new Date(covidStats.lastUpdatedDate).toLocaleDateString()}
              </div>
            )}
          </div>
        </section>
      )}

      {/* Live Indicators Section */}
      <div className="mb-4">
        <div className="flex items-center gap-2 mb-3">
          <div className="text-[11px] text-slate-300 font-semibold uppercase tracking-wider">Live Indicators</div>
          <div className="relative">
            <div className="w-2 h-2 bg-emerald-500 rounded-full"></div>
            <div className="absolute inset-0 w-2 h-2 bg-emerald-500 rounded-full animate-ping"></div>
          </div>
        </div>

        <div className="bg-gradient-to-br from-[#1e2030] to-[#1a1c28] rounded-md p-3 border border-[#38bdf8]/20 mb-3">
          <div className="text-[10px] text-[#38bdf8] uppercase tracking-wide mb-3 font-semibold">Network Overview</div>
          <div className="grid grid-cols-2 gap-3">
            <div className="bg-[#13151f]/50 rounded p-2 border border-[#2a2d3a]">
              <div className="text-[10px] text-slate-400 uppercase tracking-wide mb-1">Total Nodes</div>
              <div className="text-2xl font-bold text-white">{allNodes.length}</div>
              <div className="text-[9px] text-emerald-400 mt-1">+{discoveryMetadata.newNodes} discovered</div>
            </div>
            <div className="bg-[#13151f]/50 rounded p-2 border border-[#2a2d3a]">
              <div className="text-[10px] text-slate-400 uppercase tracking-wide mb-1">Connections</div>
              <div className="text-2xl font-bold text-white">{allEdges.length}</div>
              <div className="text-[9px] text-emerald-400 mt-1">+{discoveryMetadata.newEdges} discovered</div>
            </div>
          </div>
          <div className="mt-3 pt-3 border-t border-[#2a2d3a] grid grid-cols-2 gap-3 text-[11px]">
            <div className="flex justify-between">
              <span className="text-slate-400">Visible</span>
              <span className="text-[#38bdf8] font-semibold">{filteredGraphData.nodes.length}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-400">Visible</span>
              <span className="text-[#38bdf8] font-semibold">{filteredGraphData.edges.length}</span>
            </div>
          </div>
        </div>
      </div>

      <section>
        <h3 className="text-white font-semibold text-xs uppercase tracking-wider mb-3">Long COVID Network</h3>
        <ol className="space-y-2 text-slate-300 text-[11px] list-decimal list-inside pl-1">
          <li>
            <span className="font-medium text-white">Symptoms</span> — reported symptoms and manifestations
          </li>
          <li>
            <span className="font-medium text-white">Research Areas</span> — mechanisms and pathophysiology
          </li>
          <li>
            <span className="font-medium text-white">Mechanisms</span> — EDS, POTS, microclots, MCAS, fibromyalgia
          </li>
          <li>
            <span className="font-medium text-white">Treatments</span> — therapeutic approaches
          </li>
          <li>
            <span className="font-medium text-white">Media & Commentators</span> — journalists and patient stories
          </li>
          <li>
            <span className="font-medium text-white">Live Data & Demographics</span> — real-time updates and patient
            data
          </li>
          <li>
            <span className="font-medium text-white">Data Sources</span> — studies, cohorts, omics
          </li>
        </ol>
      </section>

      {/* Removed the original Network Layers section */}

      {/* Removed the original Data Sources section */}

      {discoveryMetadata?.commitmentHash && (
        <section className="bg-[#0d0e14] border border-amber-500/30 rounded p-4">
          <h3 className="text-amber-400 font-semibold text-xs uppercase tracking-wider mb-3 flex items-center gap-2">
            <span>⚖️</span>
            Evidence Authentication
          </h3>
          <div className="text-[11px] text-slate-400 leading-relaxed mb-3">
            This network is cryptographically sealed (SHA-256). Any tampering would invalidate the commitment hash.
          </div>
          <div className="bg-[#1a1c28] border border-[#2a2d3a] rounded p-2.5">
            <div className="text-[9px] text-slate-500 uppercase tracking-wide mb-1">Commitment Hash</div>
            <div className="text-[10px] text-amber-400 font-mono break-all leading-relaxed">
              {discoveryMetadata.commitmentHash}
            </div>
          </div>
          <div className="mt-2 text-[10px] text-slate-500">
            Sealed: {new Date(discoveryMetadata.lastDiscovery).toLocaleDateString()}
          </div>
          <div className="mt-3 pt-3 border-t border-[#2a2d3a]">
            <div className="text-[11px] text-slate-400">
              <span className="font-semibold text-white">Total archived:</span> {fullGraphData.nodes.length} nodes,{" "}
              {fullGraphData.edges.length} connections
            </div>
          </div>
        </section>
      )}
    </aside>
  )
}
