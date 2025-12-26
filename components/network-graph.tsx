"use client"

import type React from "react"
import { useEffect, useRef, useState } from "react"
import type { GraphData } from "./types"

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

const clusterSizes: Record<string, number> = {
  "Symptoms": 9,
  "Research Areas": 10,
  "Biomedical Mechanisms": 14,
  "Treatments": 10,
  "Data Sources": 8,
  "Medical Experts": 11,
  "Healthcare Institutions": 12,
  "Patient Advocacy": 10,
  "Policy Makers": 12,
  "Comorbidities & Overlaps": 10,
  "Symptom Clusters": 11,
  "Biomarkers": 9,
  "Guidelines & Definitions": 10,
  "Trials & Interventions": 9,
  "Trial Registries": 9,
}

export function NetworkGraph({
  graphData,
  onNodeSelect,
}: { graphData: GraphData; onNodeSelect?: (nodeId: string | null) => void }) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const containerRef = useRef<HTMLDivElement>(null)
  const [hoveredNode, setHoveredNode] = useState<string | null>(null)
  const [selectedNode, setSelectedNode] = useState<string | null>(null)
  const [focusMode, setFocusMode] = useState(false)
  const [isDragging, setIsDragging] = useState(false)
  const draggedNodeRef = useRef<string | null>(null)

  const getNodesWithinHops = (nodeId: string, hops: number): Set<string> => {
    const visited = new Set<string>([nodeId])
    let current = [nodeId]

    for (let i = 0; i < hops; i++) {
      const next: string[] = []
      current.forEach((id) => {
        graphData.edges.forEach((edge) => {
          if (edge.source === id && !visited.has(edge.target)) {
            visited.add(edge.target)
            next.push(edge.target)
          }
          if (edge.target === id && !visited.has(edge.source)) {
            visited.add(edge.source)
            next.push(edge.source)
          }
        })
      })
      current = next
    }

    return visited
  }

  const visibleNodesInFocus = selectedNode && focusMode ? getNodesWithinHops(selectedNode, 2) : null

  useEffect(() => {
    const canvas = canvasRef.current
    const container = containerRef.current
    if (!canvas || !container) return

    const ctx = canvas.getContext("2d", { willReadFrequently: false })
    if (!ctx) return

    const dpr = window.devicePixelRatio || 1

    const updateSize = () => {
      const rect = container.getBoundingClientRect()
      canvas.width = rect.width * dpr
      canvas.height = rect.height * dpr
      canvas.style.width = rect.width + "px"
      canvas.style.height = rect.height + "px"
      ctx.scale(dpr, dpr)
    }

    updateSize()
    window.addEventListener("resize", updateSize)

    ctx.imageSmoothingEnabled = true
    ctx.imageSmoothingQuality = "high"

    const centerX = canvas.width / dpr / 2
    const centerY = canvas.height / dpr / 2

    const clusterPositions: Record<string, { x: number; y: number }> = {
      "Symptoms": { x: centerX - 200, y: centerY - 100 },
      "Research Areas": { x: centerX + 200, y: centerY - 50 },
      "Biomedical Mechanisms": { x: centerX, y: centerY + 150 },
      "Treatments": { x: centerX + 300, y: centerY + 100 },
      "Data Sources": { x: centerX - 350, y: centerY + 200 },
      "Medical Experts": { x: centerX - 300, y: centerY - 250 },
      "Healthcare Institutions": { x: centerX + 300, y: centerY - 200 },
      "Patient Advocacy": { x: centerX - 100, y: centerY + 300 },
      "Policy Makers": { x: centerX, y: centerY - 350 },
      "Comorbidities & Overlaps": { x: centerX + 150, y: centerY + 250 },
      "Symptom Clusters": { x: centerX - 350, y: centerY },
      "Biomarkers": { x: centerX + 350, y: centerY },
      "Guidelines & Definitions": { x: centerX - 200, y: centerY - 300 },
      "Trials & Interventions": { x: centerX + 200, y: centerY + 300 },
      "Trial Registries": { x: centerX + 350, y: centerY - 100 },
    }

    graphData.nodes.forEach((node) => {
      if (!node.x || !node.y) {
        const clusterPos = clusterPositions[node.cluster] || { x: centerX, y: centerY }
        const angle = Math.random() * 2 * Math.PI
        const dist = Math.random() * 80
        node.x = clusterPos.x + Math.cos(angle) * dist
        node.y = clusterPos.y + Math.sin(angle) * dist
        node.vx = 0
        node.vy = 0
      }
    })

    let frame = 0
    let animationId: number

    const animate = () => {
      frame++

      ctx.fillStyle = "#0a0b0f"
      ctx.fillRect(0, 0, canvas.width / dpr, canvas.height / dpr)

      if (frame < 300 && !isDragging) {
        graphData.nodes.forEach((node) => {
          if (draggedNodeRef.current === node.id) return

          const clusterPos = clusterPositions[node.cluster] || { x: centerX, y: centerY }
          const dx = clusterPos.x - node.x!
          const dy = clusterPos.y - node.y!
          const dist = Math.sqrt(dx * dx + dy * dy)
          const force = dist * 0.0005
          node.vx! += (dx / (dist + 0.1)) * force
          node.vy! += (dy / (dist + 0.1)) * force

          graphData.nodes.forEach((other) => {
            if (node.id !== other.id) {
              const dx = node.x! - other.x!
              const dy = node.y! - other.y!
              const dist = Math.sqrt(dx * dx + dy * dy) + 0.1
              const force = 1500 / (dist * dist)
              node.vx! += (dx / dist) * force
              node.vy! += (dy / dist) * force
            }
          })

          graphData.edges.forEach((edge) => {
            if (edge.source === node.id) {
              const target = graphData.nodes.find((n) => n.id === edge.target)
              if (target) {
                const dx = target.x! - node.x!
                const dy = target.y! - node.y!
                const dist = Math.sqrt(dx * dx + dy * dy)
                const optimalDist = 120
                const force = (dist - optimalDist) * 0.008
                node.vx! += (dx / (dist + 0.1)) * force
                node.vy! += (dy / (dist + 0.1)) * force
              }
            }
          })

          node.vx! *= 0.85
          node.vy! *= 0.85
          node.x! += node.vx
          node.y! += node.vy

          node.x! = Math.max(60, Math.min(canvas.width / dpr - 60, node.x!))
          node.y! = Math.max(60, Math.min(canvas.height / dpr - 60, node.y!))
        })
      }

      const isNodeVisible = (nodeId: string) => {
        if (!focusMode || !visibleNodesInFocus) return true
        return visibleNodesInFocus.has(nodeId)
      }

      graphData.edges.forEach((edge) => {
        const source = graphData.nodes.find((n) => n.id === edge.source)
        const target = graphData.nodes.find((n) => n.id === edge.target)
        if (source && target) {
          const sourceVisible = isNodeVisible(source.id)
          const targetVisible = isNodeVisible(target.id)
          const edgeVisible = sourceVisible && targetVisible

          const isHighlighted =
            hoveredNode === source.id ||
            hoveredNode === target.id ||
            selectedNode === source.id ||
            selectedNode === target.id

          const isConnectedToSelected = selectedNode === source.id || selectedNode === target.id

          ctx.beginPath()
          ctx.moveTo(source.x!, source.y!)
          ctx.lineTo(target.x!, target.y!)

          let baseOpacity = edgeVisible ? 1 : 0.2
          let lineWidth = 1

          if (isConnectedToSelected && focusMode) {
            lineWidth = 3
            baseOpacity = 1
          } else if (focusMode && !edgeVisible) {
            lineWidth = 0.5
            baseOpacity = 0.2
          }

          if (edge.relation === "shares-mechanism") {
            ctx.strokeStyle = isHighlighted
              ? `rgba(168, 85, 247, ${0.9 * baseOpacity})`
              : `rgba(168, 85, 247, ${0.4 * baseOpacity})`
            ctx.lineWidth = isHighlighted ? lineWidth + 1 : lineWidth
            ctx.setLineDash([5, 5])
          } else if (edge.relation === "cites") {
            ctx.strokeStyle = isHighlighted
              ? `rgba(139, 92, 246, ${0.8 * baseOpacity})`
              : `rgba(139, 92, 246, ${0.35 * baseOpacity})`
            ctx.lineWidth = isHighlighted ? lineWidth + 0.5 : lineWidth
            ctx.setLineDash([8, 4])
          } else if (edge.relation === "collaboration") {
            ctx.strokeStyle = isHighlighted
              ? `rgba(56, 189, 248, ${0.8 * baseOpacity})`
              : `rgba(56, 189, 248, ${0.25 * baseOpacity})`
            ctx.lineWidth = isHighlighted ? lineWidth + 0.5 : lineWidth
            ctx.setLineDash([])
          } else {
            ctx.strokeStyle = isHighlighted
              ? `rgba(100, 116, 139, ${0.5 * baseOpacity})`
              : `rgba(100, 116, 139, ${0.15 * baseOpacity})`
            ctx.lineWidth = isHighlighted ? lineWidth : lineWidth * 0.8
            ctx.setLineDash([])
          }

          ctx.stroke()
          ctx.setLineDash([])
        }
      })

      graphData.nodes.forEach((node) => {
        const isHovered = hoveredNode === node.id
        const isSelected = selectedNode === node.id
        const nodeVisible = isNodeVisible(node.id)
        const nodeOpacity = nodeVisible ? 1 : 0.2

        const isConnected =
          hoveredNode || selectedNode
            ? graphData.edges.some(
                (e) =>
                  (e.source === node.id && (e.target === hoveredNode || e.target === selectedNode)) ||
                  (e.target === node.id && (e.source === hoveredNode || e.source === selectedNode)),
              )
            : false

        const color = clusterColors[node.cluster] || "#64748b"
        let size = clusterSizes[node.cluster] || 10

        if (isSelected && focusMode) size += 6
        else if (isHovered || isSelected) size += 4
        else if (isConnected) size += 2

        ctx.globalAlpha = nodeOpacity
        ctx.shadowBlur = isHovered || isSelected ? 25 : 10
        ctx.shadowColor = color

        if (isSelected && focusMode) {
          ctx.beginPath()
          ctx.arc(node.x!, node.y!, size + 8, 0, Math.PI * 2)
          ctx.strokeStyle = "#ffffff"
          ctx.lineWidth = 3
          ctx.globalAlpha = 0.8
          ctx.stroke()
        }

        if (isHovered || isSelected) {
          ctx.beginPath()
          ctx.arc(node.x!, node.y!, size + 8, 0, Math.PI * 2)
          ctx.strokeStyle = color
          ctx.lineWidth = 2
          ctx.globalAlpha = 0.4 * nodeOpacity
          ctx.stroke()
          ctx.globalAlpha = nodeOpacity
        }

        ctx.beginPath()
        ctx.arc(node.x!, node.y!, size, 0, Math.PI * 2)
        ctx.fillStyle = color
        ctx.fill()

        ctx.shadowBlur = 0
        ctx.strokeStyle = isHovered || isSelected ? "#ffffff" : "rgba(255, 255, 255, 0.8)"
        ctx.lineWidth = isHovered || isSelected ? 2.5 : 2
        ctx.stroke()

        if (node.cluster === "Biomedical Mechanisms") {
          ctx.font = "bold 14px 'Segoe UI', -apple-system, BlinkMacSystemFont, sans-serif"
          ctx.textAlign = "center"
          ctx.textBaseline = "middle"
          ctx.fillStyle = "#ffffff"

          let emoji = "M"
          if (node.id.includes("dysautonomia")) emoji = "D"
          else if (node.id.includes("microclots")) emoji = "C"
          else if (node.id.includes("mcas")) emoji = "H"
          else if (node.id.includes("hypermobility")) emoji = "E"
          else if (node.id.includes("autoimmunity")) emoji = "A"
          else if (node.id.includes("immune_dysreg")) emoji = "I"

          ctx.fillText(emoji, node.x!, node.y! + 1)
        }

        ctx.globalAlpha = 1
      })

      graphData.nodes.forEach((node) => {
        const isHovered = hoveredNode === node.id
        const isSelected = selectedNode === node.id
        const nodeVisible = isNodeVisible(node.id)
        const nodeOpacity = nodeVisible ? 1 : 0.2
        ctx.globalAlpha = nodeOpacity

        const showLabel = true
        const size = isHovered || isSelected ? 16 : 10

        if (showLabel) {
          ctx.font =
            isHovered || isSelected
              ? "bold 14px 'Segoe UI', -apple-system, BlinkMacSystemFont, sans-serif"
              : "11px 'Segoe UI', -apple-system, BlinkMacSystemFont, sans-serif"
          ctx.textAlign = "center"
          ctx.textBaseline = "top"

          const text = node.label
          const textWidth = ctx.measureText(text).width
          const padding = 6
          const labelHeight = 20

          ctx.fillStyle = isHovered || isSelected ? "rgba(10, 11, 15, 0.99)" : "rgba(10, 11, 15, 0.9)"
          ctx.globalAlpha = 0.95

          const labelX = node.x! - textWidth / 2 - padding
          const labelY = node.y! + size + 14

          const radius = 4
          ctx.beginPath()
          ctx.moveTo(labelX + radius, labelY)
          ctx.lineTo(labelX + textWidth + padding * 2 - radius, labelY)
          ctx.quadraticCurveTo(
            labelX + textWidth + padding * 2,
            labelY,
            labelX + textWidth + padding * 2,
            labelY + radius,
          )
          ctx.lineTo(labelX + textWidth + padding * 2, labelY + labelHeight - radius)
          ctx.quadraticCurveTo(
            labelX + textWidth + padding * 2,
            labelY + labelHeight,
            labelX + textWidth + padding * 2 - radius,
            labelY + labelHeight,
          )
          ctx.lineTo(labelX + radius, labelY + labelHeight)
          ctx.quadraticCurveTo(labelX, labelY + labelHeight, labelX, labelY + labelHeight - radius)
          ctx.lineTo(labelX, labelY + radius)
          ctx.quadraticCurveTo(labelX, labelY, labelX + radius, labelY)
          ctx.closePath()
          ctx.fill()
          ctx.globalAlpha = nodeOpacity

          const labelColor = clusterColors[node.cluster] || "#64748b"

          ctx.strokeStyle = isHovered || isSelected ? labelColor : `${labelColor}cc`
          ctx.lineWidth = isHovered || isSelected ? 1.8 : 1
          ctx.stroke()

          ctx.fillStyle = isHovered || isSelected ? "#ffffff" : "#cbd5e1"
          ctx.fillText(text, node.x!, labelY + 4)
        }

        ctx.globalAlpha = 1
      })

      const legendX = 20
      const legendY = canvas.height / dpr - 220
      const legendWidth = 200
      const legendItemHeight = 18
      const legendItems = [
        { label: "Symptoms", color: clusterColors["Symptoms"] },
        { label: "Mechanisms", color: clusterColors["Biomedical Mechanisms"] },
        { label: "Research", color: clusterColors["Research Areas"] },
        { label: "Treatments", color: clusterColors["Treatments"] },
        { label: "Experts", color: clusterColors["Medical Experts"] },
        { label: "Institutions", color: clusterColors["Healthcare Institutions"] },
        { label: "Policy", color: clusterColors["Policy Makers"] },
        { label: "Advocacy", color: clusterColors["Patient Advocacy"] },
        { label: "Comorbidities", color: clusterColors["Comorbidities & Overlaps"] },
        { label: "Data Sources", color: clusterColors["Data Sources"] },
      ]
      const legendHeight = 30 + legendItems.length * legendItemHeight

      ctx.fillStyle = "rgba(13, 14, 20, 0.95)"
      ctx.beginPath()
      ctx.roundRect(legendX - 10, legendY - 10, legendWidth, legendHeight, 8)
      ctx.fill()
      ctx.strokeStyle = "#2a2d3a"
      ctx.lineWidth = 1
      ctx.stroke()

      ctx.font = "bold 10px 'Segoe UI', -apple-system, sans-serif"
      ctx.fillStyle = "#ffffff"
      ctx.textAlign = "left"
      ctx.textBaseline = "middle"
      ctx.fillText("CLUSTER TYPES", legendX, legendY + 4)

      ctx.font = "10px 'Segoe UI', -apple-system, sans-serif"

      legendItems.forEach((item, index) => {
        const yPos = legendY + 24 + index * legendItemHeight
        ctx.shadowBlur = 4
        ctx.shadowColor = item.color
        ctx.beginPath()
        ctx.arc(legendX + 5, yPos, 4, 0, Math.PI * 2)
        ctx.fillStyle = item.color
        ctx.fill()
        ctx.shadowBlur = 0
        ctx.textBaseline = "middle"
        ctx.fillStyle = "#94a3b8"
        ctx.fillText(item.label, legendX + 16, yPos)
      })

      animationId = requestAnimationFrame(animate)
    }

    animationId = requestAnimationFrame(animate)

    return () => {
      window.removeEventListener("resize", updateSize)
      if (animationId) {
        cancelAnimationFrame(animationId)
      }
    }
  }, [graphData, hoveredNode, selectedNode, isDragging, focusMode, visibleNodesInFocus])

  const handleMouseMove = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current
    if (!canvas) return

    const rect = canvas.getBoundingClientRect()
    const x = e.clientX - rect.left
    const y = e.clientY - rect.top

    if (isDragging && draggedNodeRef.current) {
      const node = graphData.nodes.find((n) => n.id === draggedNodeRef.current)
      if (node) {
        node.x = x
        node.y = y
        node.vx = 0
        node.vy = 0
      }
      return
    }

    const hovered = graphData.nodes.find((node) => {
      const dx = x - node.x!
      const dy = y - node.y!
      return Math.sqrt(dx * dx + dy * dy) < 25
    })

    setHoveredNode(hovered?.id || null)

    if (hovered) {
      canvas.style.cursor = "pointer"
    } else {
      canvas.style.cursor = "default"
    }
  }

  const handleMouseDown = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current
    if (!canvas) return

    const rect = canvas.getBoundingClientRect()
    const x = e.clientX - rect.left
    const y = e.clientY - rect.top

    const clicked = graphData.nodes.find((node) => {
      const dx = x - node.x!
      const dy = y - node.y!
      return Math.sqrt(dx * dx + dy * dy) < 15
    })

    if (clicked) {
      setSelectedNode(clicked.id)
      onNodeSelect?.(clicked.id)
      setIsDragging(true)
      draggedNodeRef.current = clicked.id
    } else {
      setSelectedNode(null)
      onNodeSelect?.(null)
    }
  }

  const handleMouseUp = () => {
    setIsDragging(false)
    draggedNodeRef.current = null
  }

  return (
    <div ref={containerRef} className="relative w-full h-full bg-[#0a0b0f] border-l border-[#2a2d3a]">
      <canvas
        ref={canvasRef}
        className="w-full h-full cursor-pointer"
        onMouseMove={handleMouseMove}
        onMouseDown={handleMouseDown}
        onMouseUp={handleMouseUp}
        onMouseLeave={handleMouseUp}
      />
      <div className="absolute top-4 right-4 flex gap-2">
        <button
          onClick={() => {
            setFocusMode(!focusMode)
          }}
          className={`px-3 py-1.5 rounded text-[11px] font-medium transition-colors ${
            focusMode
              ? "bg-emerald-500 text-white"
              : "bg-[#13151f]/90 text-slate-400 border border-[#2a2d3a] hover:text-white"
          }`}
        >
          {focusMode ? "Focus: ON" : "Focus: OFF"}
        </button>
        {selectedNode && (
          <button
            onClick={() => {
              setSelectedNode(null)
              onNodeSelect?.(null)
              setFocusMode(false)
            }}
            className="px-3 py-1.5 rounded text-[11px] font-medium bg-red-500/20 text-red-400 border border-red-500/30 hover:bg-red-500/30 transition-colors"
          >
            Clear Selection
          </button>
        )}
      </div>
      <div className="absolute top-4 left-1/2 -translate-x-1/2 bg-[#13151f]/90 border border-[#2a2d3a] rounded px-4 py-2 text-[11px] text-slate-400">
        Long COVID Research Network | {graphData.nodes.length} nodes | {graphData.edges.length} connections
      </div>
      {selectedNode && (
        <div className="absolute bottom-4 left-1/2 -translate-x-1/2 bg-[#13151f]/95 border border-[#38bdf8] rounded px-4 py-2 text-[11px] text-white">
          Selected: {graphData.nodes.find((n) => n.id === selectedNode)?.label}
        </div>
      )}
    </div>
  )
}
