"use client"

import { useState, useEffect, useMemo } from "react"
import type { GraphData, CDCRecord, CovidStats, CDCMetadata, DiscoveryMetadata, DataSourceType, LiveFeedItem, ClusterSpreadSettings } from "./types"
import { dataSources } from "@/lib/data-sources"

const clusterColors: Record<string, string> = {
  "Symptoms": "#f43f5e",
  "Research Areas": "#10b981",
  "Biomedical Mechanisms": "#a855f7",
  "Treatments": "#3b82f6",
  "Data Sources": "#eab308",
  "Medical Experts": "#06b6d4",
  "Healthcare Institutions": "#f59e0b",
  "Patient Advocacy": "#ec4899",
  "Policy Makers": "#8b5cf6",
  "Comorbidities & Overlaps": "#14b8a6",
  "Symptom Clusters": "#fb7185",
  "Biomarkers": "#22d3ee",
  "Guidelines & Definitions": "#a3e635",
  "Trials & Interventions": "#60a5fa",
  "Trial Registries": "#c084fc",
}

const primaryClusters = [
  "Symptoms",
  "Research Areas",
  "Biomedical Mechanisms",
  "Treatments",
  "Data Sources",
]

const secondaryClusters = [
  "Medical Experts",
  "Healthcare Institutions",
  "Patient Advocacy",
  "Policy Makers",
  "Comorbidities & Overlaps",
  "Symptom Clusters",
  "Biomarkers",
  "Guidelines & Definitions",
  "Trials & Interventions",
  "Trial Registries",
]

function toSuperscript(n: number): string {
  const superscripts: Record<number, string> = {
    0: '⁰', 1: '¹', 2: '²', 3: '³', 4: '⁴', 5: '⁵', 6: '⁶', 7: '⁷', 8: '⁸', 9: '⁹'
  }
  return superscripts[n] || String(n)
}

interface NetworkSidebarProps {
  fullGraphData: GraphData
  onFilteredDataChange: (data: GraphData) => void
  cdcData?: CDCRecord[] | null
  covidStats?: CovidStats | null
  cdcMetadata?: CDCMetadata | null
  discoveryMetadata?: DiscoveryMetadata | null
  liveFeed?: LiveFeedItem[]
  selectedNodeId?: string | null
  clusterSpread: ClusterSpreadSettings
  onClusterSpreadChange: (settings: ClusterSpreadSettings) => void
  globalSpread: number
  onGlobalSpreadChange: (value: number) => void
}

export function NetworkSidebar({
  fullGraphData,
  onFilteredDataChange,
  cdcData,
  covidStats,
  cdcMetadata,
  discoveryMetadata,
  liveFeed = [],
  selectedNodeId,
  clusterSpread,
  onClusterSpreadChange,
  globalSpread,
  onGlobalSpreadChange,
}: NetworkSidebarProps) {
  const allClusters = [...primaryClusters, ...secondaryClusters]

  const [activeClusters, setActiveClusters] = useState<Set<string>>(new Set(allClusters))

  const [activeDataSourceTypes, setActiveDataSourceTypes] = useState<Set<DataSourceType>>(
    new Set(["social-media", "cohort-registry", "omics-genetics", "clinical-review"]),
  )

  const [currentTime, setCurrentTime] = useState<string | null>(null)

  useEffect(() => {
    const formatTime = () => new Date().toLocaleTimeString("en-US", { hour12: true })
    setCurrentTime(formatTime())
    const interval = setInterval(() => {
      setCurrentTime(formatTime())
    }, 60000)
    return () => clearInterval(interval)
  }, [])

  const networkStats = useMemo(() => {
    const nodes = fullGraphData.nodes
    const edges = fullGraphData.edges

    const clusterCounts: Record<string, number> = {}

    nodes.forEach(node => {
      clusterCounts[node.cluster] = (clusterCounts[node.cluster] || 0) + 1
    })

    const avgConnections = nodes.length > 0 ? (edges.length * 2 / nodes.length).toFixed(1) : "0"

    return {
      totalNodes: nodes.length,
      totalEdges: edges.length,
      clusterCounts,
      avgConnections,
      symptomCount: clusterCounts["Symptoms"] || 0,
      mechanismCount: clusterCounts["Biomedical Mechanisms"] || 0,
      treatmentCount: clusterCounts["Treatments"] || 0,
      researchCount: clusterCounts["Research Areas"] || 0,
      expertCount: clusterCounts["Medical Experts"] || 0,
      institutionCount: clusterCounts["Healthcare Institutions"] || 0,
    }
  }, [fullGraphData])

  useEffect(() => {
    const filteredData: GraphData = {
      nodes: fullGraphData.nodes.filter((node) => {
        if (!activeClusters.has(node.cluster)) return false
        if (node.cluster === "Data Sources" && node.dataSourceType) {
          return activeDataSourceTypes.has(node.dataSourceType)
        }
        return true
      }),
      edges: fullGraphData.edges.filter((edge) => {
        const sourceNode = fullGraphData.nodes.find((n) => n.id === edge.source)
        const targetNode = fullGraphData.nodes.find((n) => n.id === edge.target)
        if (!sourceNode || !targetNode) return false
        const sourceVisible = activeClusters.has(sourceNode.cluster)
        const targetVisible = activeClusters.has(targetNode.cluster)
        const sourceDataSourceVisible =
          sourceNode.cluster !== "Data Sources" ||
          !sourceNode.dataSourceType ||
          activeDataSourceTypes.has(sourceNode.dataSourceType)
        const targetDataSourceVisible =
          targetNode.cluster !== "Data Sources" ||
          !targetNode.dataSourceType ||
          activeDataSourceTypes.has(targetNode.dataSourceType)
        return sourceVisible && targetVisible && sourceDataSourceVisible && targetDataSourceVisible
      }),
    }
    onFilteredDataChange(filteredData)
  }, [activeClusters, activeDataSourceTypes, fullGraphData, onFilteredDataChange])

  const toggleCluster = (cluster: string) => {
    setActiveClusters((prev) => {
      const next = new Set(prev)
      if (next.has(cluster)) {
        next.delete(cluster)
      } else {
        next.add(cluster)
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

  const filteredGraphData: GraphData = useMemo(() => ({
    nodes: fullGraphData.nodes.filter((node) => {
      if (!activeClusters.has(node.cluster)) return false
      if (node.cluster === "Data Sources" && node.dataSourceType) {
        return activeDataSourceTypes.has(node.dataSourceType)
      }
      return true
    }),
    edges: fullGraphData.edges.filter((edge) => {
      const sourceNode = fullGraphData.nodes.find((n) => n.id === edge.source)
      const targetNode = fullGraphData.nodes.find((n) => n.id === edge.target)
      if (!sourceNode || !targetNode) return false
      const sourceVisible = activeClusters.has(sourceNode.cluster)
      const targetVisible = activeClusters.has(targetNode.cluster)
      const sourceDataSourceVisible =
        sourceNode.cluster !== "Data Sources" ||
        !sourceNode.dataSourceType ||
        activeDataSourceTypes.has(sourceNode.dataSourceType)
      const targetDataSourceVisible =
        targetNode.cluster !== "Data Sources" ||
        !targetNode.dataSourceType ||
        activeDataSourceTypes.has(targetNode.dataSourceType)
      return sourceVisible && targetVisible && sourceDataSourceVisible && targetDataSourceVisible
    }),
  }), [activeClusters, activeDataSourceTypes, fullGraphData])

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
            neighborCluster: neighbor?.cluster || "Unknown",
            relation: edge.relation,
            evidenceLevel: edge.evidenceLevel || "unknown",
            weight: edge.weight || 1,
          }
        })
        .sort((a, b) => b.weight - a.weight)
    : []

  return (
    <aside className="w-[340px] h-screen bg-[#13151f] border-r border-[#2a2d3a] overflow-y-auto p-5 space-y-4 text-sm">
      <section className="bg-gradient-to-br from-[#0d0e14] to-[#1a1d29] border border-[#38bdf8]/30 rounded-lg p-4">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-white font-bold text-sm uppercase tracking-wider">Long COVID Network</h2>
          <div className="flex items-center gap-1.5">
            <span className="relative flex h-2.5 w-2.5">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-green-500"></span>
            </span>
            <span className="text-[9px] text-green-400 font-medium uppercase">Live</span>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3 mb-4">
          <div className="bg-[#1a1d29]/80 rounded-lg p-3 border border-[#2a2d3a]">
            <div className="text-[10px] text-slate-500 uppercase tracking-wide">Total Nodes</div>
            <div className="text-2xl font-bold text-[#38bdf8] mt-1">{networkStats.totalNodes}</div>
            {discoveryMetadata?.newNodesCount !== undefined && discoveryMetadata.newNodesCount > 0 && (
              <div className="text-[9px] text-emerald-400 mt-0.5">+{discoveryMetadata.newNodesCount} new</div>
            )}
          </div>
          <div className="bg-[#1a1d29]/80 rounded-lg p-3 border border-[#2a2d3a]">
            <div className="text-[10px] text-slate-500 uppercase tracking-wide">Connections</div>
            <div className="text-2xl font-bold text-[#38bdf8] mt-1">{networkStats.totalEdges}</div>
            {discoveryMetadata?.newEdgesCount !== undefined && discoveryMetadata.newEdgesCount > 0 && (
              <div className="text-[9px] text-emerald-400 mt-0.5">+{discoveryMetadata.newEdgesCount} new</div>
            )}
          </div>
        </div>

        <div className="grid grid-cols-3 gap-2 mb-4">
          <div className="text-center p-2 bg-[#1a1d29]/60 rounded border border-[#2a2d3a]">
            <div className="text-lg font-bold text-rose-400">{networkStats.symptomCount}</div>
            <div className="text-[8px] text-slate-500 uppercase">Symptoms</div>
          </div>
          <div className="text-center p-2 bg-[#1a1d29]/60 rounded border border-[#2a2d3a]">
            <div className="text-lg font-bold text-purple-400">{networkStats.mechanismCount}</div>
            <div className="text-[8px] text-slate-500 uppercase">Mechanisms</div>
          </div>
          <div className="text-center p-2 bg-[#1a1d29]/60 rounded border border-[#2a2d3a]">
            <div className="text-lg font-bold text-blue-400">{networkStats.treatmentCount}</div>
            <div className="text-[8px] text-slate-500 uppercase">Treatments</div>
          </div>
          <div className="text-center p-2 bg-[#1a1d29]/60 rounded border border-[#2a2d3a]">
            <div className="text-lg font-bold text-emerald-400">{networkStats.researchCount}</div>
            <div className="text-[8px] text-slate-500 uppercase">Research</div>
          </div>
          <div className="text-center p-2 bg-[#1a1d29]/60 rounded border border-[#2a2d3a]">
            <div className="text-lg font-bold text-cyan-400">{networkStats.expertCount}</div>
            <div className="text-[8px] text-slate-500 uppercase">Experts</div>
          </div>
          <div className="text-center p-2 bg-[#1a1d29]/60 rounded border border-[#2a2d3a]">
            <div className="text-lg font-bold text-amber-400">{networkStats.institutionCount}</div>
            <div className="text-[8px] text-slate-500 uppercase">Institutions</div>
          </div>
        </div>

        <div className="flex items-center justify-between text-[10px] text-slate-500 pt-3 border-t border-[#2a2d3a]">
          <span>Avg connections per node:</span>
          <span className="text-white font-semibold">{networkStats.avgConnections}</span>
        </div>
        <div className="flex items-center justify-between text-[10px] text-slate-500 mt-1">
          <span>Visible nodes:</span>
          <span className="text-[#38bdf8] font-semibold">{filteredGraphData.nodes.length} / {networkStats.totalNodes}</span>
        </div>
      </section>

      <div className="text-[10px] text-slate-500 py-2 px-1">
        Left-click: rotate | Scroll: zoom | Right-click: pan
      </div>

      {selectedNode && (
        <section className="bg-gradient-to-br from-cyan-950/40 to-cyan-900/20 border border-cyan-500/30 rounded-lg p-4">
          <h3 className="text-white font-semibold text-xs uppercase tracking-wider mb-3 flex items-center gap-2">
            <div className="w-3 h-3 rounded-full bg-cyan-400"></div>
            Selected Node
          </h3>
          <div className="space-y-3">
            <div className="bg-[#0d0e14]/60 border border-cyan-500/20 rounded-md p-3">
              <div className="text-sm font-bold text-white mb-1">{selectedNode.label}</div>
              <div className="flex items-center gap-2 mb-2">
                <span
                  className="w-2.5 h-2.5 rounded-full"
                  style={{ backgroundColor: clusterColors[selectedNode.cluster] || "#6b7280" }}
                ></span>
                <span className="text-[10px] text-cyan-400 uppercase tracking-wide">{selectedNode.cluster}</span>
              </div>
              {selectedNode.evidenceSummary && (
                <div className="text-[11px] text-slate-300 mb-2 leading-relaxed">{selectedNode.evidenceSummary}</div>
              )}
              {selectedNode.sourceCount && (
                <div className="text-[10px] text-slate-400">
                  Sources: <span className="text-cyan-400 font-medium">{selectedNode.sourceCount}</span>
                </div>
              )}
            </div>

            {selectedNode.ulf_category && (
              <div className="bg-[#0d0e14]/60 border border-violet-500/20 rounded-md p-3">
                <div className="text-[10px] text-violet-400 uppercase tracking-wide mb-2 flex items-center gap-1.5">
                  <span>⊧</span> Q²I ULF Classification
                </div>
                <div className="space-y-1.5 text-[11px]">
                  <div className="flex items-center justify-between">
                    <span className="text-slate-400">Category:</span>
                    <div className="flex items-center gap-1.5">
                      <span className="text-violet-300 font-mono font-bold text-sm">{selectedNode.ulf_category}</span>
                      <span className="text-slate-500 text-[9px]">
                        ({['Origin','Kern','Potency','Balance','Interaction','Manifestation','Transition'][selectedNode.idx || 0]})
                      </span>
                    </div>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-slate-400">Layer:</span>
                    <span className="text-violet-300 font-mono">{selectedNode.ulf_layer}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-slate-400">idx (mod 7):</span>
                    <span className="text-cyan-300 font-mono">{selectedNode.idx}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-slate-400">Tensor:</span>
                    <span className="text-amber-300 font-mono text-[10px]">
                      |₀{toSuperscript(selectedNode.n2 || 0)}ι{toSuperscript(selectedNode.n3 || 0)}₀⟩
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-slate-400">Type:</span>
                    <span className="text-emerald-300 text-[10px]">
                      {selectedNode.is_phi ? 'Φ (state) - {𝕂,ℙ,𝔹}' : 'Ψ (phase) - {𝕀,𝕄,𝕋}'}
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-slate-400">Lock:</span>
                    <span className={`text-[10px] ${selectedNode.lock_state === 'unlocked' ? 'text-green-400' : 'text-rose-400'}`}>
                      {selectedNode.lock_state === 'phi_lock' ? '∇Φ=0 (1/φ²)' :
                       selectedNode.lock_state === 'psi_lock' ? '∇Ψ=0 (1/φ)' : '∇Φ≠0'}
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-slate-400">Depth:</span>
                    <span className="text-blue-300 font-mono">{selectedNode.depth} (4-idx)</span>
                  </div>
                  {/* Phase Map indicator */}
                  {selectedNode.idx !== undefined && selectedNode.idx >= 1 && selectedNode.idx <= 3 && (
                    <div className="flex items-center justify-between border-t border-violet-500/20 pt-1.5 mt-1.5">
                      <span className="text-slate-400">@Ψ Map:</span>
                      <span className="text-amber-400 font-mono text-[10px]">
                        {selectedNode.ulf_category} → {['','𝕀','𝕄','𝕋'][selectedNode.idx]} (idx+3)
                      </span>
                    </div>
                  )}
                </div>
              </div>
            )}

            {selectedNodeConnections.length > 0 && (
              <div className="bg-[#0d0e14]/60 border border-cyan-500/20 rounded-md p-3">
                <div className="text-[10px] text-slate-400 uppercase tracking-wide mb-2">
                  Direct Connections ({selectedNodeConnections.length})
                </div>
                <div className="space-y-2 max-h-48 overflow-y-auto">
                  {selectedNodeConnections.slice(0, 8).map((conn, idx) => (
                    <div key={idx} className="text-[11px] border-l-2 pl-2" style={{ borderColor: clusterColors[conn.neighborCluster] || "#38bdf8" }}>
                      <div className="text-white font-medium">{conn.neighbor}</div>
                      <div className="text-slate-400 flex items-center gap-1.5 flex-wrap">
                        <span className="text-cyan-400">{conn.relation}</span>
                        <span className="text-slate-600">|</span>
                        <span style={{ color: clusterColors[conn.neighborCluster] || "#94a3b8" }}>{conn.neighborCluster}</span>
                      </div>
                    </div>
                  ))}
                  {selectedNodeConnections.length > 8 && (
                    <div className="text-[10px] text-slate-500 italic">
                      +{selectedNodeConnections.length - 8} more connections
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>
        </section>
      )}

      {discoveryMetadata && discoveryMetadata.newNodesCount > 0 && (
        <section className="bg-gradient-to-br from-emerald-950/40 to-emerald-900/20 border border-emerald-500/30 rounded-lg p-4">
          <h3 className="text-white font-semibold text-xs uppercase tracking-wider mb-3 flex items-center gap-2">
            <div className="relative">
              <span className="absolute inline-flex h-3 w-3 animate-ping bg-emerald-400 rounded-full opacity-75"></span>
              <span className="relative inline-flex h-3 w-3 bg-emerald-500 rounded-full"></span>
            </div>
            Auto-Discovery Active
          </h3>
          <div className="grid grid-cols-2 gap-2 mb-3">
            <div className="bg-[#0d0e14]/60 border border-emerald-500/20 rounded-md p-2.5 text-center">
              <div className="text-xl font-bold text-emerald-400">{discoveryMetadata.newNodesCount}</div>
              <div className="text-[9px] text-slate-500 uppercase">New Nodes</div>
            </div>
            <div className="bg-[#0d0e14]/60 border border-emerald-500/20 rounded-md p-2.5 text-center">
              <div className="text-xl font-bold text-emerald-400">{discoveryMetadata.newEdgesCount}</div>
              <div className="text-[9px] text-slate-500 uppercase">New Edges</div>
            </div>
          </div>
          {discoveryMetadata.sources && discoveryMetadata.sources.length > 0 && (
            <div className="text-[10px] text-slate-400 mb-2">
              Sources: {discoveryMetadata.sources.slice(0, 3).join(", ")}
              {discoveryMetadata.sources.length > 3 && ` +${discoveryMetadata.sources.length - 3} more`}
            </div>
          )}
          <div className="pt-2 border-t border-emerald-500/20 text-[10px] text-slate-500 flex items-center justify-between">
            <span>Last scan:</span>
            <span className="text-emerald-400 font-medium">
              {currentTime ? new Date(discoveryMetadata.lastDiscovery).toLocaleTimeString("en-US", { hour12: true }) : "--:--:--"}
            </span>
          </div>
        </section>
      )}

      {liveFeed.length > 0 && (
        <section className="bg-gradient-to-br from-[#1e2030] to-[#1a1c28] border border-[#38bdf8]/30 rounded-lg p-4">
          <div className="flex items-center justify-between mb-3">
            <h3 className="text-white font-semibold text-xs uppercase tracking-wider flex items-center gap-2">
              <span className="relative flex h-3 w-3">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-3 w-3 bg-green-500"></span>
              </span>
              Live Feed
            </h3>
            <span className="text-[9px] text-green-400 font-medium px-2 py-0.5 bg-green-400/10 rounded-full uppercase tracking-wide">
              {Math.min(15, liveFeed.length)} items
            </span>
          </div>

          <div className="space-y-2 max-h-[450px] overflow-y-auto">
            {liveFeed.slice(0, 15).map((item) => {
              const content = (
                <div className="flex items-start gap-2">
                  <span className="text-sm mt-0.5 flex-shrink-0">
                    {item.type === "treatment" && "Tx"}
                    {item.type === "symptom" && "Sx"}
                    {item.type === "research" && "Rx"}
                    {item.type === "biomarker" && "Bm"}
                    {item.type === "advocacy" && "Ad"}
                  </span>
                  <div className="flex-1 min-w-0">
                    <div className="text-[11px] text-white font-medium leading-tight group-hover:text-blue-300 transition-colors">{item.title}</div>
                    <div className="text-[10px] text-slate-400 mt-0.5 line-clamp-2">{item.description}</div>
                    <div className="flex items-center gap-2 mt-1.5 flex-wrap">
                      <span className="text-[9px] text-[#38bdf8] bg-[#38bdf8]/10 px-1.5 py-0.5 rounded">
                        {item.source}
                      </span>
                      {item.url && (
                        <svg
                          className="w-3 h-3 text-gray-400 group-hover:text-blue-300 transition-colors ml-auto"
                          fill="none"
                          stroke="currentColor"
                          viewBox="0 0 24 24"
                        >
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth={2}
                            d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14"
                          />
                        </svg>
                      )}
                    </div>
                  </div>
                </div>
              )

              if (item.url) {
                return (
                  <a
                    key={item.id}
                    href={item.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="group block bg-[#0d0e14]/60 border border-[#2a2d3a] rounded p-2.5 hover:border-[#38bdf8]/50 transition-all cursor-pointer"
                  >
                    {content}
                  </a>
                )
              }

              return (
                <div
                  key={item.id}
                  className="bg-[#0d0e14]/60 border border-[#2a2d3a] rounded p-2.5 transition-colors"
                >
                  {content}
                </div>
              )
            })}
          </div>

          <div className="mt-3 pt-3 border-t border-[#2a2d3a] flex items-center justify-between text-[10px]">
            <span className="text-slate-400">Auto-refresh:</span>
            <span className="text-[#38bdf8] font-medium">Every 5 min</span>
          </div>
        </section>
      )}

      <section className="bg-[#0d0e14] border border-[#2a2d3a] rounded-lg p-4">
        <h4 className="text-white font-semibold text-xs uppercase tracking-wider mb-3">Network Clusters</h4>
        <div className="space-y-2">
          {primaryClusters.map((cluster) => (
            <label key={cluster} className="flex items-center gap-2.5 cursor-pointer text-[11px] hover:bg-[#1a1d29] p-1.5 rounded transition-colors">
              <input
                type="checkbox"
                checked={activeClusters.has(cluster)}
                onChange={() => toggleCluster(cluster)}
                className="w-3.5 h-3.5 rounded border-[#2a2d3a] bg-[#1a1d29] text-[#38bdf8] focus:ring-1 focus:ring-[#38bdf8] focus:ring-offset-0"
              />
              <span className="w-3 h-3 rounded-full flex-shrink-0" style={{ backgroundColor: clusterColors[cluster] }}></span>
              <span className="text-slate-400 flex-1">{cluster}</span>
              <span className="text-[10px] text-slate-600 bg-[#1a1d29] px-1.5 py-0.5 rounded">
                {networkStats.clusterCounts[cluster] || 0}
              </span>
            </label>
          ))}

          <div className="border-t border-[#2a2d3a] my-2 pt-2">
            <div className="text-[9px] text-slate-500 uppercase tracking-wider mb-2">Additional Clusters</div>
          </div>

          {secondaryClusters.map((cluster) => (
            <label key={cluster} className="flex items-center gap-2.5 cursor-pointer text-[11px] hover:bg-[#1a1d29] p-1.5 rounded transition-colors">
              <input
                type="checkbox"
                checked={activeClusters.has(cluster)}
                onChange={() => toggleCluster(cluster)}
                className="w-3.5 h-3.5 rounded border-[#2a2d3a] bg-[#1a1d29] text-[#38bdf8] focus:ring-1 focus:ring-[#38bdf8] focus:ring-offset-0"
              />
              <span className="w-3 h-3 rounded-full flex-shrink-0" style={{ backgroundColor: clusterColors[cluster] }}></span>
              <span className="text-slate-400 flex-1 text-[10px]">{cluster}</span>
              <span className="text-[10px] text-slate-600 bg-[#1a1d29] px-1.5 py-0.5 rounded">
                {networkStats.clusterCounts[cluster] || 0}
              </span>
            </label>
          ))}
        </div>
      </section>

      <section className="bg-[#0d0e14] border border-[#2a2d3a] rounded-lg p-4">
        <h4 className="text-white font-semibold text-xs uppercase tracking-wider mb-3">Node Spacing</h4>

        <div className="mb-4">
          <div className="flex items-center justify-between mb-2">
            <span className="text-[11px] text-slate-400">Global Spread</span>
            <span className="text-[10px] text-[#38bdf8] font-mono">{globalSpread}%</span>
          </div>
          <input
            type="range"
            min="20"
            max="200"
            value={globalSpread}
            onChange={(e) => onGlobalSpreadChange(Number(e.target.value))}
            className="w-full h-1.5 bg-[#1a1d29] rounded-lg appearance-none cursor-pointer accent-[#38bdf8]"
          />
          <div className="flex justify-between text-[9px] text-slate-600 mt-1">
            <span>Compact</span>
            <span>Spread</span>
          </div>
        </div>

        <div className="border-t border-[#2a2d3a] pt-3 mt-3">
          <div className="text-[9px] text-slate-500 uppercase tracking-wider mb-2">Per Cluster</div>
          <div className="space-y-2 max-h-[200px] overflow-y-auto">
            {[...primaryClusters, ...secondaryClusters]
              .filter((cluster) => activeClusters.has(cluster))
              .map((cluster) => (
                <div key={cluster} className="flex items-center gap-2">
                  <span
                    className="w-2 h-2 rounded-full flex-shrink-0"
                    style={{ backgroundColor: clusterColors[cluster] }}
                  ></span>
                  <span className="text-[10px] text-slate-400 flex-1 truncate">{cluster}</span>
                  <input
                    type="range"
                    min="20"
                    max="200"
                    value={clusterSpread[cluster] ?? 100}
                    onChange={(e) =>
                      onClusterSpreadChange({
                        ...clusterSpread,
                        [cluster]: Number(e.target.value),
                      })
                    }
                    className="w-16 h-1 bg-[#1a1d29] rounded-lg appearance-none cursor-pointer accent-[#38bdf8]"
                  />
                  <span className="text-[9px] text-slate-500 w-8 text-right font-mono">
                    {clusterSpread[cluster] ?? 100}%
                  </span>
                </div>
              ))}
          </div>
        </div>
      </section>

      <section className="bg-[#0d0e14] border border-[#2a2d3a] rounded-lg p-4">
        <h4 className="text-white font-semibold text-xs uppercase tracking-wider mb-3">Data Source Types</h4>
        <div className="space-y-2 mb-4">
          {[
            { type: "social-media" as DataSourceType, label: "Social Media (Twitter/X)" },
            { type: "cohort-registry" as DataSourceType, label: "Cohorts & Registries" },
            { type: "omics-genetics" as DataSourceType, label: "Omics & Genetics" },
            { type: "clinical-review" as DataSourceType, label: "Clinical Reviews" },
          ].map(({ type, label }) => (
            <label key={type} className="flex items-center gap-2.5 cursor-pointer text-[11px] hover:bg-[#1a1d29] p-1.5 rounded transition-colors">
              <input
                type="checkbox"
                checked={activeDataSourceTypes.has(type)}
                onChange={() => toggleDataSourceType(type)}
                className="w-3.5 h-3.5 rounded border-[#2a2d3a] bg-[#1a1d29] text-[#38bdf8] focus:ring-1 focus:ring-[#38bdf8] focus:ring-offset-0"
              />
              <span className="text-slate-400">{label}</span>
            </label>
          ))}
        </div>

        <div className="space-y-2 max-h-[200px] overflow-y-auto">
          {dataSources
            .filter((ds) => activeDataSourceTypes.has(ds.type))
            .map((ds) => (
              <div
                key={ds.id}
                className="bg-[#1a1d29] rounded border border-[#2a2d3a] p-2.5 hover:border-[#38bdf8]/50 transition-colors"
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="flex-1 min-w-0">
                    <div className="text-[11px] text-slate-300 font-medium truncate">{ds.label}</div>
                    <div className="text-[10px] text-slate-500 mt-0.5 line-clamp-1">{ds.description}</div>
                  </div>
                  <a
                    href={ds.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-[#38bdf8] hover:text-[#0ea5e9] transition-colors flex-shrink-0"
                  >
                    <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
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
      </section>

      {cdcMetadata && (
        <section className="bg-gradient-to-br from-[#0d0e14] to-[#13151f] border border-blue-500/20 rounded-lg p-4">
          <div className="flex items-center justify-between mb-3">
            <h3 className="text-white font-semibold text-xs uppercase tracking-wider flex items-center gap-2">
              <span className="w-2.5 h-2.5 bg-blue-500 rounded-full animate-pulse"></span>
              CDC Post-COVID Data
            </h3>
            <span className="text-[9px] text-blue-400 font-medium px-2 py-0.5 bg-blue-400/10 rounded-full uppercase">
              Official
            </span>
          </div>

          <div className="grid grid-cols-2 gap-2 mb-3">
            <div className="bg-[#1a1d28]/50 rounded p-2.5 border border-[#2a2d3a] text-center">
              <div className="text-lg font-bold text-blue-400">{cdcMetadata.totalRecords.toLocaleString("en-US")}</div>
              <div className="text-[9px] text-slate-500 uppercase">Records</div>
            </div>
            <div className="bg-[#1a1d28]/50 rounded p-2.5 border border-[#2a2d3a] text-center">
              <div className="text-lg font-bold text-blue-400">{cdcMetadata.indicators}</div>
              <div className="text-[9px] text-slate-500 uppercase">Indicators</div>
            </div>
          </div>

          <div className="space-y-1.5 text-[11px]">
            <div className="flex justify-between items-center">
              <span className="text-slate-400">States tracked:</span>
              <span className="text-white font-medium">{cdcMetadata.states}</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-slate-400">Demographics:</span>
              <span className="text-white font-medium">{cdcMetadata.groups}</span>
            </div>
            <div className="flex justify-between items-center pt-2 border-t border-[#2a2d3a]">
              <span className="text-slate-400">Latest period:</span>
              <span className="text-blue-400 font-medium text-[10px]">{cdcMetadata.latestPeriod}</span>
            </div>
          </div>
        </section>
      )}

      {covidStats && covidStats.actuals && (
        <section className="bg-[#0d0e14] border border-orange-500/20 rounded-lg p-4">
          <h3 className="text-white font-semibold text-xs uppercase tracking-wider mb-3 flex items-center gap-2">
            <span className="w-2.5 h-2.5 bg-orange-500 rounded-full animate-pulse"></span>
            COVID-19 Current Status (US)
          </h3>
          <div className="space-y-2 text-[11px]">
            {covidStats.actuals.hospitalBeds?.currentUsageCovid !== undefined && (
              <div className="flex justify-between items-center p-2 bg-[#1a1d29]/50 rounded">
                <span className="text-slate-400">Hospital beds (COVID):</span>
                <span className="text-orange-400 font-bold">
                  {covidStats.actuals.hospitalBeds.currentUsageCovid.toLocaleString("en-US")}
                </span>
              </div>
            )}
            {covidStats.actuals.icuBeds?.currentUsageCovid !== undefined && (
              <div className="flex justify-between items-center p-2 bg-[#1a1d29]/50 rounded">
                <span className="text-slate-400">ICU beds (COVID):</span>
                <span className="text-red-400 font-bold">
                  {covidStats.actuals.icuBeds.currentUsageCovid.toLocaleString("en-US")}
                </span>
              </div>
            )}
            {covidStats.metrics?.caseDensity !== undefined && (
              <div className="flex justify-between items-center p-2 bg-[#1a1d29]/50 rounded">
                <span className="text-slate-400">Case density (per 100k):</span>
                <span className="text-white font-bold">{covidStats.metrics.caseDensity.toFixed(1)}</span>
              </div>
            )}
            {covidStats.metrics?.testPositivityRatio !== undefined && (
              <div className="flex justify-between items-center p-2 bg-[#1a1d29]/50 rounded">
                <span className="text-slate-400">Test positivity:</span>
                <span className="text-yellow-400 font-bold">
                  {(covidStats.metrics.testPositivityRatio * 100).toFixed(1)}%
                </span>
              </div>
            )}
            {covidStats.lastUpdatedDate && (
              <div className="pt-2 border-t border-[#2a2d3a] text-[10px] text-slate-500 text-center">
                Last updated: {new Date(covidStats.lastUpdatedDate).toLocaleDateString()}
              </div>
            )}
          </div>
        </section>
      )}

      <section className="bg-gradient-to-br from-emerald-950/30 to-[#0d0e14] border border-emerald-500/20 rounded-lg p-4">
        <div className="flex items-center gap-2 mb-3">
          <div className="relative">
            <span className="absolute inline-flex h-2.5 w-2.5 animate-ping bg-emerald-400 rounded-full opacity-75"></span>
            <span className="relative inline-flex h-2.5 w-2.5 bg-emerald-500 rounded-full"></span>
          </div>
          <div className="text-[10px] text-emerald-400 uppercase tracking-wide font-semibold">
            Auto-Discovery Engine
          </div>
        </div>
        <div className="text-[11px] text-slate-400 leading-relaxed mb-3">
          Continuously scanning NIH, PubMed, clinical trials, and patient communities for new Long COVID research.
        </div>
        <div className="grid grid-cols-2 gap-2 text-[10px]">
          <div className="bg-[#1a1d29]/50 rounded p-2 text-center">
            <div className="text-emerald-400 font-bold">5 min</div>
            <div className="text-slate-500">Scan interval</div>
          </div>
          <div className="bg-[#1a1d29]/50 rounded p-2 text-center">
            <div className="text-emerald-400 font-bold">15</div>
            <div className="text-slate-500">Clusters</div>
          </div>
        </div>
      </section>

      <section className="bg-[#0d0e14] border border-[#2a2d3a] rounded-lg p-4">
        <h3 className="text-white font-semibold text-xs uppercase tracking-wider mb-3">About This Network</h3>
        <div className="space-y-2 text-[11px] text-slate-400 leading-relaxed">
          <p>
            This interactive network visualizes the complex relationships between Long COVID symptoms, mechanisms, treatments, and research.
          </p>
          <p>
            Data is aggregated from peer-reviewed research, clinical trials, CDC surveillance, and patient advocacy groups.
          </p>
        </div>
        <div className="mt-3 pt-3 border-t border-[#2a2d3a]">
          <div className="text-[10px] text-slate-500 flex items-center justify-between">
            <span>Last updated:</span>
            <span className="text-white">{currentTime ?? "--:--:--"}</span>
          </div>
        </div>
      </section>

      {discoveryMetadata?.commitmentHash && (
        <section className="bg-[#0d0e14] border border-amber-500/30 rounded-lg p-4">
          <h3 className="text-amber-400 font-semibold text-xs uppercase tracking-wider mb-3 flex items-center gap-2">
            <span>*</span>
            Evidence Authentication
          </h3>
          <div className="text-[11px] text-slate-400 leading-relaxed mb-3">
            Network data is cryptographically sealed (SHA-256). Tampering invalidates the hash.
          </div>
          <div className="bg-[#1a1c28] border border-[#2a2d3a] rounded p-2.5 mb-3">
            <div className="text-[9px] text-slate-500 uppercase tracking-wide mb-1">Commitment Hash</div>
            <div className="text-[9px] text-amber-400 font-mono break-all leading-relaxed">
              {discoveryMetadata.commitmentHash}
            </div>
          </div>
          <div className="bg-[#1a1c28] border border-[#2a2d3a] rounded p-2.5 mb-3">
            <div className="text-[9px] text-slate-500 uppercase tracking-wide mb-1.5">Verified Sources</div>
            <div className="space-y-1 text-[10px] text-slate-400">
              <div className="flex items-center gap-1.5">
                <span className="w-1.5 h-1.5 rounded-full bg-blue-400"></span>
                <span>CDC Post-COVID Dataset</span>
              </div>
              <div className="flex items-center gap-1.5">
                <span className="w-1.5 h-1.5 rounded-full bg-blue-400"></span>
                <span>WHO Global Clinical Platform</span>
              </div>
              <div className="flex items-center gap-1.5">
                <span className="w-1.5 h-1.5 rounded-full bg-blue-400"></span>
                <span>WHO PCC Factsheet (~6% prevalence)</span>
              </div>
              <div className="flex items-center gap-1.5">
                <span className="w-1.5 h-1.5 rounded-full bg-orange-400"></span>
                <span>RIVM Surveillance (NL)</span>
              </div>
              <div className="flex items-center gap-1.5">
                <span className="w-1.5 h-1.5 rounded-full bg-orange-400"></span>
                <span>RIVM Post-COVID Monitoring (NL)</span>
              </div>
              <div className="flex items-center gap-1.5">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400"></span>
                <span>RIVM/Nivel Long COVID Study</span>
              </div>
              <div className="flex items-center gap-1.5">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400"></span>
                <span>NIH RECOVER Cohort</span>
              </div>
            </div>
          </div>
          <div className="text-[10px] text-slate-500 leading-relaxed mb-3">
            National data sources include RIVM (Netherlands) SARS-CoV-2 surveillance.
          </div>
          <div className="mt-2 text-[10px] text-slate-500 flex items-center justify-between">
            <span>Archived:</span>
            <span>{networkStats.totalNodes} nodes, {networkStats.totalEdges} edges</span>
          </div>
        </section>
      )}
    </aside>
  )
}
