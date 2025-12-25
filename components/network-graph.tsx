"use client"

import type React from "react"
import { useEffect, useRef, useState } from "react"
import type { GraphData } from "./types"

export function NetworkGraph({ graphData }: { graphData: GraphData }) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const containerRef = useRef<HTMLDivElement>(null)
  const [hoveredNode, setHoveredNode] = useState<string | null>(null)
  const [selectedNode, setSelectedNode] = useState<string | null>(null)
  const [isDragging, setIsDragging] = useState(false)
  const draggedNodeRef = useRef<string | null>(null)

  useEffect(() => {
    const canvas = canvasRef.current
    const container = containerRef.current
    if (!canvas || !container) return

    const ctx = canvas.getContext("2d")
    if (!ctx) return

    const updateSize = () => {
      const rect = container.getBoundingClientRect()
      const dpr = window.devicePixelRatio || 1
      canvas.width = rect.width * dpr
      canvas.height = rect.height * dpr
      canvas.style.width = `${rect.width}px`
      canvas.style.height = `${rect.height}px`
      ctx.scale(dpr, dpr)
    }

    updateSize()
    window.addEventListener("resize", updateSize)

    const centerX = canvas.width / (window.devicePixelRatio || 1) / 2
    const centerY = canvas.height / (window.devicePixelRatio || 1) / 2

    const clusterPositions: Record<string, { x: number; y: number }> = {
      "Medical Experts": { x: centerX - 300, y: centerY - 250 },
      "Long COVID Patients": { x: centerX + 300, y: centerY - 250 },
      "Healthcare Institutions": { x: centerX - 300, y: centerY + 100 },
      "Policy Makers": { x: centerX, y: centerY - 350 },
      Symptoms: { x: centerX - 150, y: centerY - 50 },
      "Research Areas": { x: centerX + 150, y: centerY },
      Treatments: { x: centerX + 300, y: centerY + 100 },
      "Media & Commentators": { x: centerX, y: centerY + 300 },
      "Biomedical Mechanisms": { x: centerX, y: centerY + 150 },
    }

    graphData.nodes.forEach((node) => {
      if (!node.x || !node.y) {
        const clusterPos = clusterPositions[node.cluster] || { x: centerX, y: centerY }
        const angle = Math.random() * 2 * Math.PI
        const dist = Math.random() * 60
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
      ctx.fillRect(0, 0, canvas.width, canvas.height)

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

          node.x! = Math.max(60, Math.min(canvas.width - 60, node.x!))
          node.y! = Math.max(60, Math.min(canvas.height - 60, node.y!))
        })
      }

      graphData.edges.forEach((edge) => {
        const source = graphData.nodes.find((n) => n.id === edge.source)
        const target = graphData.nodes.find((n) => n.id === edge.target)
        if (source && target) {
          const isHighlighted =
            hoveredNode === source.id ||
            hoveredNode === target.id ||
            selectedNode === source.id ||
            selectedNode === target.id

          ctx.beginPath()
          ctx.moveTo(source.x!, source.y!)
          ctx.lineTo(target.x!, target.y!)

          if (edge.relation === "shares-mechanism") {
            ctx.strokeStyle = isHighlighted ? "rgba(168, 85, 247, 0.9)" : "rgba(168, 85, 247, 0.4)"
            ctx.lineWidth = isHighlighted ? 3 : 1.8
            ctx.setLineDash([5, 5])
          } else if (edge.relation === "cites") {
            ctx.strokeStyle = isHighlighted ? "rgba(139, 92, 246, 0.8)" : "rgba(139, 92, 246, 0.35)"
            ctx.lineWidth = isHighlighted ? 2.5 : 1.5
            ctx.setLineDash([8, 4])
          } else if (edge.relation === "collaboration") {
            ctx.strokeStyle = isHighlighted ? "rgba(56, 189, 248, 0.8)" : "rgba(56, 189, 248, 0.25)"
            ctx.lineWidth = isHighlighted ? 2.5 : 1.2
            ctx.setLineDash([])
          } else if (edge.relation === "research") {
            ctx.strokeStyle = isHighlighted ? "rgba(34, 197, 94, 0.8)" : "rgba(34, 197, 94, 0.25)"
            ctx.lineWidth = isHighlighted ? 2.5 : 1.2
            ctx.setLineDash([])
          } else if (edge.relation === "funding") {
            ctx.strokeStyle = isHighlighted ? "rgba(251, 191, 36, 0.8)" : "rgba(251, 191, 36, 0.25)"
            ctx.lineWidth = isHighlighted ? 2.5 : 1.2
            ctx.setLineDash([])
          } else if (edge.relation === "engagement") {
            ctx.strokeStyle = isHighlighted ? "rgba(168, 85, 247, 0.8)" : "rgba(168, 85, 247, 0.25)"
            ctx.lineWidth = isHighlighted ? 2.5 : 1.2
            ctx.setLineDash([])
          } else if (edge.relation === "affiliation") {
            ctx.strokeStyle = isHighlighted ? "rgba(100, 116, 139, 0.6)" : "rgba(100, 116, 139, 0.2)"
            ctx.lineWidth = isHighlighted ? 2 : 1
            ctx.setLineDash([])
          } else {
            ctx.strokeStyle = isHighlighted ? "rgba(100, 116, 139, 0.5)" : "rgba(100, 116, 139, 0.15)"
            ctx.lineWidth = isHighlighted ? 1.5 : 0.8
            ctx.setLineDash([])
          }

          ctx.stroke()
          ctx.setLineDash([])
        }
      })

      graphData.nodes.forEach((node) => {
        const isHovered = hoveredNode === node.id
        const isSelected = selectedNode === node.id
        const isConnected =
          hoveredNode || selectedNode
            ? graphData.edges.some(
                (e) =>
                  (e.source === node.id && (e.target === hoveredNode || e.target === selectedNode)) ||
                  (e.target === node.id && (e.source === hoveredNode || e.source === selectedNode)),
              )
            : false

        let color = "#64748b"
        let size = 10

        if (node.layer === "mechanisms") {
          color = "#a855f7"
          size = 13
        } else if (node.stance === "researcher") {
          color = "#38bdf8"
          size = 12
        } else if (node.stance === "advocacy" || node.stance === "research") {
          color = "#a78bfa"
          size = 11
        } else if (node.stance === "treatment" || node.stance === "research-funding" || node.stance === "policy") {
          color = "#fbbf24"
          size = 12
        } else if (node.stance === "mechanism") {
          color = "#22c55e"
          size = 10
        } else if (node.stance === "symptom") {
          color = "#ef4444"
          size = 9
        } else {
          color = "#94a3b8"
          size = 9
        }

        if (isHovered || isSelected) size += 4
        if (isConnected) size += 2

        ctx.shadowBlur = isHovered || isSelected ? 25 : 10
        ctx.shadowColor = color

        if (isHovered || isSelected) {
          ctx.beginPath()
          ctx.arc(node.x!, node.y!, size + 8, 0, Math.PI * 2)
          ctx.strokeStyle = color
          ctx.lineWidth = 2
          ctx.globalAlpha = 0.4
          ctx.stroke()
          ctx.globalAlpha = 1
        }

        ctx.beginPath()
        ctx.arc(node.x!, node.y!, size, 0, Math.PI * 2)
        ctx.fillStyle = color
        ctx.fill()

        ctx.shadowBlur = 0
        ctx.strokeStyle = isHovered || isSelected ? "#ffffff" : "rgba(255, 255, 255, 0.8)"
        ctx.lineWidth = isHovered || isSelected ? 2.5 : 2
        ctx.stroke()

        if (node.layer === "mechanisms") {
          ctx.font = "12px sans-serif"
          ctx.textAlign = "center"
          ctx.textBaseline = "middle"
          ctx.fillStyle = "#ffffff"

          let emoji = "🧬"
          if (node.id.includes("dysautonomia")) emoji = "🫀"
          else if (node.id.includes("microclots")) emoji = "🩸"
          else if (node.id.includes("mcas")) emoji = "⚡"
          else if (node.id.includes("hypermobility")) emoji = "🦴"
          else if (node.id.includes("autoimmunity")) emoji = "🎯"
          else if (node.id.includes("immune_dysreg")) emoji = "🛡️"

          ctx.fillText(emoji, node.x!, node.y!)
        }
      })

      graphData.nodes.forEach((node) => {
        const isHovered = hoveredNode === node.id
        const isSelected = selectedNode === node.id
        const isConnected =
          hoveredNode || selectedNode
            ? graphData.edges.some(
                (e) =>
                  (e.source === node.id && (e.target === hoveredNode || e.target === selectedNode)) ||
                  (e.target === node.id && (e.source === hoveredNode || e.source === selectedNode)),
              )
            : false

        const showLabel = true
        const size = isHovered || isSelected ? 16 : isConnected ? 13 : 10

        if (showLabel) {
          ctx.font =
            isHovered || isSelected ? "bold 13px sans-serif" : isConnected ? "600 11px sans-serif" : "10px sans-serif"
          ctx.textAlign = "center"
          const text = node.label
          const textWidth = ctx.measureText(text).width
          const padding = 5

          ctx.fillStyle = isHovered || isSelected ? "rgba(10, 11, 15, 0.98)" : "rgba(10, 11, 15, 0.85)"
          const labelY = node.y! + size + 12
          ctx.fillRect(node.x! - textWidth / 2 - padding, labelY, textWidth + padding * 2, 18)

          let color = "#64748b"
          if (node.layer === "mechanisms") color = "#a855f7"
          else if (node.stance === "researcher") color = "#38bdf8"
          else if (node.stance === "advocacy" || node.stance === "research") color = "#a78bfa"
          else if (node.stance === "treatment" || node.stance === "research-funding" || node.stance === "policy")
            color = "#fbbf24"
          else if (node.stance === "mechanism") color = "#22c55e"
          else if (node.stance === "symptom") color = "#ef4444"

          ctx.strokeStyle = isHovered || isSelected ? color : `${color}80`
          ctx.lineWidth = isHovered || isSelected ? 1.5 : 0.8
          ctx.strokeRect(node.x! - textWidth / 2 - padding, labelY, textWidth + padding * 2, 18)

          ctx.fillStyle = isHovered || isSelected ? "#ffffff" : isConnected ? "#e5e7eb" : "#94a3b8"
          ctx.fillText(text, node.x!, labelY + 13)
        }
      })

      const legendX = 20
      const legendY = canvas.height / (window.devicePixelRatio || 1) - 160

      ctx.fillStyle = "rgba(19, 21, 31, 0.95)"
      ctx.fillRect(legendX - 10, legendY - 10, 260, 170)
      ctx.strokeStyle = "#2a2d3a"
      ctx.lineWidth = 1
      ctx.strokeRect(legendX - 10, legendY - 10, 260, 170)

      ctx.font = "bold 11px sans-serif"
      ctx.fillStyle = "#ffffff"
      ctx.textAlign = "left"
      ctx.fillText("Node Types", legendX, legendY)

      ctx.font = "10px sans-serif"

      ctx.shadowBlur = 6
      ctx.shadowColor = "#38bdf8"
      ctx.beginPath()
      ctx.arc(legendX + 6, legendY + 22, 5, 0, Math.PI * 2)
      ctx.fillStyle = "#38bdf8"
      ctx.fill()
      ctx.shadowBlur = 0
      ctx.fillStyle = "#e5e7eb"
      ctx.fillText("Researchers & Medical Experts", legendX + 18, legendY + 26)

      ctx.shadowBlur = 6
      ctx.shadowColor = "#a78bfa"
      ctx.beginPath()
      ctx.arc(legendX + 6, legendY + 42, 5, 0, Math.PI * 2)
      ctx.fillStyle = "#a78bfa"
      ctx.fill()
      ctx.shadowBlur = 0
      ctx.fillStyle = "#e5e7eb"
      ctx.fillText("Patient Advocacy & Support", legendX + 18, legendY + 46)

      ctx.shadowBlur = 6
      ctx.shadowColor = "#fbbf24"
      ctx.beginPath()
      ctx.arc(legendX + 6, legendY + 62, 5, 0, Math.PI * 2)
      ctx.fillStyle = "#fbbf24"
      ctx.fill()
      ctx.shadowBlur = 0
      ctx.fillStyle = "#e5e7eb"
      ctx.fillText("Institutions & Government", legendX + 18, legendY + 66)

      ctx.shadowBlur = 6
      ctx.shadowColor = "#22c55e"
      ctx.beginPath()
      ctx.arc(legendX + 6, legendY + 82, 5, 0, Math.PI * 2)
      ctx.fillStyle = "#22c55e"
      ctx.fill()
      ctx.shadowBlur = 0
      ctx.fillStyle = "#e5e7eb"
      ctx.fillText("Research Focus Areas", legendX + 18, legendY + 86)

      ctx.shadowBlur = 6
      ctx.shadowColor = "#ef4444"
      ctx.beginPath()
      ctx.arc(legendX + 6, legendY + 102, 5, 0, Math.PI * 2)
      ctx.fillStyle = "#ef4444"
      ctx.fill()
      ctx.shadowBlur = 0
      ctx.fillStyle = "#e5e7eb"
      ctx.fillText("Symptoms", legendX + 18, legendY + 106)

      ctx.font = "bold 10px sans-serif"
      ctx.fillStyle = "#a855f7"
      ctx.fillText("Mechanisms:", legendX, legendY + 126)

      ctx.font = "10px sans-serif"
      ctx.shadowBlur = 8
      ctx.shadowColor = "#a855f7"
      ctx.beginPath()
      ctx.arc(legendX + 6, legendY + 142, 6, 0, Math.PI * 2)
      ctx.fillStyle = "#a855f7"
      ctx.fill()
      ctx.shadowBlur = 0
      ctx.fillStyle = "#e5e7eb"
      ctx.fillText("Immune, Auto, POTS, Clots, MCAS, EDS", legendX + 18, legendY + 146)
    }

    animationId = requestAnimationFrame(animate)

    return () => {
      window.removeEventListener("resize", updateSize)
      if (animationId) {
        cancelAnimationFrame(animationId)
      }
    }
  }, [graphData, hoveredNode, selectedNode, isDragging])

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
      setIsDragging(true)
      draggedNodeRef.current = clicked.id
    } else {
      setSelectedNode(null)
    }
  }

  const handleMouseUp = () => {
    setIsDragging(false)
    draggedNodeRef.current = null
  }

  const handleTouchMove = (e: React.TouchEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current
    if (!canvas) return

    const touch = e.touches[0]
    const rect = canvas.getBoundingClientRect()
    const x = touch.clientX - rect.left
    const y = touch.clientY - rect.top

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
  }

  const handleTouchStart = (e: React.TouchEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current
    if (!canvas) return

    const touch = e.touches[0]
    const rect = canvas.getBoundingClientRect()
    const x = touch.clientX - rect.left
    const y = touch.clientY - rect.top

    const clicked = graphData.nodes.find((node) => {
      const dx = x - node.x!
      const dy = y - node.y!
      return Math.sqrt(dx * dx + dy * dy) < 15
    })

    if (clicked) {
      setSelectedNode(clicked.id)
      setIsDragging(true)
      draggedNodeRef.current = clicked.id
    }
  }

  const handleTouchEnd = () => {
    setIsDragging(false)
    draggedNodeRef.current = null
  }

  return (
    <div ref={containerRef} className="relative w-full h-full bg-[#0a0b0f] border-l border-[#2a2d3a]">
      <canvas
        ref={canvasRef}
        className="w-full h-full touch-none"
        onMouseMove={handleMouseMove}
        onMouseDown={handleMouseDown}
        onMouseUp={handleMouseUp}
        onMouseLeave={handleMouseUp}
        onTouchMove={handleTouchMove}
        onTouchStart={handleTouchStart}
        onTouchEnd={handleTouchEnd}
      />
      <div className="absolute top-4 left-1/2 -translate-x-1/2 bg-[#13151f]/90 border border-[#2a2d3a] rounded px-4 py-2 text-[11px] text-slate-400">
        Long COVID Research Network • {graphData.nodes.length} nodes • {graphData.edges.length} connections
      </div>
      {selectedNode && (
        <div className="absolute bottom-4 left-1/2 -translate-x-1/2 bg-[#13151f]/95 border border-[#38bdf8] rounded px-4 py-2 text-[11px] text-white">
          Selected: {graphData.nodes.find((n) => n.id === selectedNode)?.label}
        </div>
      )}
    </div>
  )
}
