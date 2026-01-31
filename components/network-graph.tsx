"use client"

import type React from "react"
import { useEffect, useRef, useState, useCallback } from "react"
import type { GraphData, ClusterSpreadSettings } from "./types"

interface ViewTransform {
  x: number
  y: number
  scale: number
}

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

/**
 * ULF Category Colors (Q²I Ob(𝓒) = {𝕆,𝕂,ℙ,𝔹,𝕀,𝕄,𝕋})
 *
 * idx(𝕆)=0: Origin - Oorsprong/Data Sources
 * idx(𝕂)=1: Kern - Core Knowledge/Experts
 * idx(ℙ)=2: Potency - Potentiaal/Mechanisms
 * idx(𝔹)=3: Balance - Balans/Clusters
 * idx(𝕀)=4: Interaction - Interactie/Treatments
 * idx(𝕄)=5: Manifestation - Manifestatie/Institutions
 * idx(𝕋)=6: Transition - Transitie/Advocacy
 *
 * Phase Map @Ψ: {𝕂,ℙ,𝔹} → {𝕀,𝕄,𝕋} (idx+3 mod 7)
 */
const ulfColors: Record<number, string> = {
  0: "#eab308",  // 𝕆 (origin) - yellow/gold
  1: "#06b6d4",  // 𝕂 (kern) - cyan
  2: "#a855f7",  // ℙ (potency) - purple
  3: "#14b8a6",  // 𝔹 (balance) - teal
  4: "#3b82f6",  // 𝕀 (interaction) - blue (phase map from 𝕂)
  5: "#f59e0b",  // 𝕄 (manifestation) - amber (phase map from ℙ)
  6: "#ec4899",  // 𝕋 (transition) - pink (phase map from 𝔹)
}

// ULF Category symbols for labels
const ulfSymbols: Record<number, string> = {
  0: '𝕆', 1: '𝕂', 2: 'ℙ', 3: '𝔹', 4: '𝕀', 5: '𝕄', 6: '𝕋'
}

interface NetworkGraphProps {
  graphData: GraphData
  onNodeSelect?: (nodeId: string | null) => void
  clusterSpread?: ClusterSpreadSettings
  globalSpread?: number
}

export function NetworkGraph({
  graphData,
  onNodeSelect,
  clusterSpread = {},
  globalSpread = 100,
}: NetworkGraphProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const containerRef = useRef<HTMLDivElement>(null)
  const [hoveredNode, setHoveredNode] = useState<string | null>(null)
  const [selectedNode, setSelectedNode] = useState<string | null>(null)
  const [focusMode, setFocusMode] = useState(false)
  const [isDragging, setIsDragging] = useState(false)
  const [isPanning, setIsPanning] = useState(false)
  const [transform, setTransform] = useState<ViewTransform>({ x: 0, y: 0, scale: 1 })
  const [autoRotate, setAutoRotate] = useState(false)
  const [rotateSpeed, setRotateSpeed] = useState(50)
  const [isMouseOver, setIsMouseOver] = useState(false)
  const [physicsEnabled, setPhysicsEnabled] = useState(false)
  const [useULFColors, setUseULFColors] = useState(false)
  const [mounted, setMounted] = useState(false)
  const rotationAngleRef = useRef(0)
  const draggedNodeRef = useRef<string | null>(null)
  const lastPanPos = useRef<{ x: number; y: number } | null>(null)
  const transformRef = useRef<ViewTransform>({ x: 0, y: 0, scale: 1 })
  const clusterSpreadRef = useRef<ClusterSpreadSettings>(clusterSpread)
  const globalSpreadRef = useRef<number>(globalSpread)
  const targetClusterSpreadRef = useRef<ClusterSpreadSettings>(clusterSpread)
  const targetGlobalSpreadRef = useRef<number>(globalSpread)

  useEffect(() => {
    setMounted(true)
  }, [])

  useEffect(() => {
    transformRef.current = transform
  }, [transform])

  useEffect(() => {
    targetClusterSpreadRef.current = clusterSpread
    targetGlobalSpreadRef.current = globalSpread
  }, [clusterSpread, globalSpread])

  const autoRotateRef = useRef(autoRotate)
  const rotateSpeedRef = useRef(rotateSpeed)
  const physicsEnabledRef = useRef(physicsEnabled)
  useEffect(() => {
    autoRotateRef.current = autoRotate
    rotateSpeedRef.current = rotateSpeed
    physicsEnabledRef.current = physicsEnabled
  }, [autoRotate, rotateSpeed, physicsEnabled])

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

    const baseWidth = canvas.width / dpr
    const baseHeight = canvas.height / dpr
    const centerX = baseWidth / 2
    const centerY = baseHeight / 2

    const spreadX = baseWidth * 0.42
    const spreadY = baseHeight * 0.42

    const clusterPositions: Record<string, { x: number; y: number }> = {
      "Symptoms": { x: centerX - spreadX * 0.9, y: centerY - spreadY * 0.5 },
      "Research Areas": { x: centerX + spreadX * 0.9, y: centerY - spreadY * 0.3 },
      "Biomedical Mechanisms": { x: centerX, y: centerY + spreadY * 0.7 },
      "Treatments": { x: centerX + spreadX * 1.1, y: centerY + spreadY * 0.5 },
      "Data Sources": { x: centerX - spreadX * 1.2, y: centerY + spreadY * 0.8 },
      "Medical Experts": { x: centerX - spreadX * 1.1, y: centerY - spreadY * 1.0 },
      "Healthcare Institutions": { x: centerX + spreadX * 1.1, y: centerY - spreadY * 0.85 },
      "Patient Advocacy": { x: centerX - spreadX * 0.5, y: centerY + spreadY * 1.15 },
      "Policy Makers": { x: centerX, y: centerY - spreadY * 1.15 },
      "Comorbidities & Overlaps": { x: centerX + spreadX * 0.6, y: centerY + spreadY * 1.0 },
      "Symptom Clusters": { x: centerX - spreadX * 1.25, y: centerY },
      "Biomarkers": { x: centerX + spreadX * 1.25, y: centerY },
      "Guidelines & Definitions": { x: centerX - spreadX * 0.9, y: centerY - spreadY * 1.15 },
      "Trials & Interventions": { x: centerX + spreadX * 0.9, y: centerY + spreadY * 1.15 },
      "Trial Registries": { x: centerX + spreadX * 1.25, y: centerY - spreadY * 0.5 },
    }

    graphData.nodes.forEach((node) => {
      if (!node.x || !node.y) {
        const clusterPos = clusterPositions[node.cluster] || { x: centerX, y: centerY }
        const angle = Math.random() * 2 * Math.PI
        const spreadFactor = (globalSpread / 100) * ((clusterSpread[node.cluster] ?? 100) / 100)
        const baseDist = Math.random() * 100 + 50
        const dist = baseDist * spreadFactor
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
      const t = transformRef.current

      ctx.fillStyle = "#0a0b0f"
      ctx.fillRect(0, 0, baseWidth, baseHeight)

      ctx.save()
      ctx.translate(baseWidth / 2, baseHeight / 2)
      ctx.scale(t.scale, t.scale)
      ctx.translate(-baseWidth / 2 + t.x, -baseHeight / 2 + t.y)

      const lerpSpeed = 0.08
      const prevGlobalSpread = globalSpreadRef.current
      globalSpreadRef.current += (targetGlobalSpreadRef.current - globalSpreadRef.current) * lerpSpeed

      let clusterSpreadChanged = false
      Object.keys(targetClusterSpreadRef.current).forEach((cluster) => {
        const target = targetClusterSpreadRef.current[cluster] ?? 100
        const current = clusterSpreadRef.current[cluster] ?? 100
        if (Math.abs(target - current) > 0.5) clusterSpreadChanged = true
        clusterSpreadRef.current[cluster] = current + (target - current) * lerpSpeed
      })

      const globalSpreadChanged = Math.abs(globalSpreadRef.current - targetGlobalSpreadRef.current) > 0.5
      const spreadChanged = globalSpreadChanged || clusterSpreadChanged

      const shouldSimulate = physicsEnabledRef.current && (frame < 120 || spreadChanged) && !isDragging && !isMouseOver

      if (shouldSimulate) {
        const getSpreadFactor = (cluster: string): number => {
          const global = globalSpreadRef.current / 100
          const perCluster = (clusterSpreadRef.current[cluster] ?? 100) / 100
          return global * perCluster
        }

        graphData.nodes.forEach((node) => {
          if (draggedNodeRef.current === node.id) return

          const spreadFactor = getSpreadFactor(node.cluster)
          const clusterPos = clusterPositions[node.cluster] || { x: centerX, y: centerY }

          const targetRadius = 180 * spreadFactor
          const dxToCluster = node.x! - clusterPos.x
          const dyToCluster = node.y! - clusterPos.y
          const distToCluster = Math.sqrt(dxToCluster * dxToCluster + dyToCluster * dyToCluster)

          if (spreadChanged && distToCluster > 0.1) {
            const currentAngle = Math.atan2(dyToCluster, dxToCluster)
            const targetDist = Math.min(Math.max(distToCluster * (globalSpreadRef.current / prevGlobalSpread), 40), targetRadius * 3.5)
            const targetX = clusterPos.x + Math.cos(currentAngle) * targetDist
            const targetY = clusterPos.y + Math.sin(currentAngle) * targetDist
            node.vx! += (targetX - node.x!) * 0.18
            node.vy! += (targetY - node.y!) * 0.18
          } else {
            const clusterPullForce = distToCluster * 0.00003
            node.vx! += (clusterPos.x - node.x!) / (distToCluster + 0.1) * clusterPullForce
            node.vy! += (clusterPos.y - node.y!) / (distToCluster + 0.1) * clusterPullForce
          }

          graphData.nodes.forEach((other) => {
            if (node.id !== other.id) {
              const dx = node.x! - other.x!
              const dy = node.y! - other.y!
              const dist = Math.sqrt(dx * dx + dy * dy) + 0.1
              const combinedSpread = (spreadFactor + getSpreadFactor(other.cluster)) / 2
              const minDist = 90 * combinedSpread
              if (dist < minDist * 2.5) {
                const repulsionForce = (minDist - dist) * 0.25
                node.vx! += (dx / dist) * Math.max(repulsionForce, 0)
                node.vy! += (dy / dist) * Math.max(repulsionForce, 0)
              }
            }
          })

          graphData.edges.forEach((edge) => {
            if (edge.source === node.id) {
              const target = graphData.nodes.find((n) => n.id === edge.target)
              if (target) {
                const dx = target.x! - node.x!
                const dy = target.y! - node.y!
                const dist = Math.sqrt(dx * dx + dy * dy)
                const combinedSpread = (spreadFactor + getSpreadFactor(target.cluster)) / 2
                const optimalDist = 150 * combinedSpread
                const force = (dist - optimalDist) * 0.0008
                node.vx! += (dx / (dist + 0.1)) * force
                node.vy! += (dy / (dist + 0.1)) * force
              }
            }
          })

          const damping = spreadChanged ? 0.7 : 0.6
          node.vx! *= damping
          node.vy! *= damping

          const maxVelocity = spreadChanged ? 5 : 1.5
          const velocity = Math.sqrt(node.vx! * node.vx! + node.vy! * node.vy!)
          if (velocity > maxVelocity) {
            node.vx! = (node.vx! / velocity) * maxVelocity
            node.vy! = (node.vy! / velocity) * maxVelocity
          }

          if (velocity < 0.05) {
            node.vx = 0
            node.vy = 0
          }

          node.x! += node.vx!
          node.y! += node.vy!

          node.x! = Math.max(20, Math.min(baseWidth - 20, node.x!))
          node.y! = Math.max(20, Math.min(baseHeight - 20, node.y!))
        })
      }

      if (autoRotateRef.current && !isDragging && !isPanning && !isMouseOver) {
        const speed = (rotateSpeedRef.current / 50) * 0.002
        rotationAngleRef.current += speed

        graphData.nodes.forEach((node) => {
          if (draggedNodeRef.current === node.id) return

          const dx = node.x! - centerX
          const dy = node.y! - centerY
          const cos = Math.cos(speed)
          const sin = Math.sin(speed)

          node.x = centerX + (dx * cos - dy * sin)
          node.y = centerY + (dx * sin + dy * cos)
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

          // Check voor ULF phase mapping (@Ψ: idx+3 mod 7)
          // {𝕂,ℙ,𝔹} (1,2,3) → {𝕀,𝕄,𝕋} (4,5,6)
          const isPhaseMapEdge = useULFColors &&
            source.idx !== undefined && target.idx !== undefined &&
            source.idx >= 1 && source.idx <= 3 &&
            target.idx >= 4 && target.idx <= 6 &&
            (target.idx - source.idx) === 3

          if (isPhaseMapEdge) {
            // ULF Phase Map edges - golden glow (φ ratio)
            ctx.strokeStyle = isHighlighted
              ? `rgba(251, 191, 36, ${0.95 * baseOpacity})`  // amber-400
              : `rgba(251, 191, 36, ${0.6 * baseOpacity})`
            ctx.lineWidth = isHighlighted ? lineWidth + 2 : lineWidth + 1
            ctx.setLineDash([])
          } else if (edge.relation === "shares-mechanism") {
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
          
          // ULF mode: show edge metrics on phase-mapped or highlighted edges
          if (useULFColors && isHighlighted && edge.phi_berry !== undefined) {
            const midX = (source.x! + target.x!) / 2
            const midY = (source.y! + target.y!) / 2
            
            // Berry phase indicator
            ctx.font = "bold 8px 'Segoe UI Mono', monospace"
            const phiText = `φ:${edge.phi_berry.toFixed(3)}`
            const homText = edge.hom_strength ? `H:${edge.hom_strength.toFixed(2)}` : ''
            
            ctx.fillStyle = "rgba(13, 14, 20, 0.9)"
            ctx.beginPath()
            ctx.roundRect(midX - 25, midY - 8, 50, homText ? 22 : 12, 3)
            ctx.fill()
            
            ctx.fillStyle = isPhaseMapEdge ? "#fbbf24" : "#a855f7"
            ctx.textAlign = "center"
            ctx.fillText(phiText, midX, midY - 1)
            if (homText) {
              ctx.fillStyle = "#38bdf8"
              ctx.fillText(homText, midX, midY + 9)
            }
          }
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

        const color = useULFColors && node.idx !== undefined
          ? ulfColors[node.idx] || "#64748b"
          : clusterColors[node.cluster] || "#64748b"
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

        // ULF mode: show category symbol inside node
        if (useULFColors && node.idx !== undefined) {
          ctx.font = "bold 12px 'Segoe UI', -apple-system, BlinkMacSystemFont, sans-serif"
          ctx.textAlign = "center"
          ctx.textBaseline = "middle"
          ctx.fillStyle = "#ffffff"
          ctx.fillText(ulfSymbols[node.idx] || '?', node.x!, node.y! + 1)
        } else if (node.cluster === "Biomedical Mechanisms") {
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

          const labelColor = useULFColors && node.idx !== undefined
            ? ulfColors[node.idx] || "#64748b"
            : clusterColors[node.cluster] || "#64748b"

          ctx.strokeStyle = isHovered || isSelected ? labelColor : `${labelColor}cc`
          ctx.lineWidth = isHovered || isSelected ? 1.8 : 1
          ctx.stroke()

          ctx.fillStyle = isHovered || isSelected ? "#ffffff" : "#cbd5e1"
          ctx.fillText(text, node.x!, labelY + 4)
          
          // ULF mode: show idx badge below label
          if (useULFColors && node.idx !== undefined) {
            const idxBadgeY = labelY + labelHeight + 4
            ctx.font = "bold 9px 'Segoe UI Mono', monospace"
            const idxText = `idx:${node.idx}`
            const idxWidth = ctx.measureText(idxText).width
            
            ctx.fillStyle = labelColor
            ctx.globalAlpha = 0.8
            ctx.beginPath()
            ctx.roundRect(node.x! - idxWidth/2 - 3, idxBadgeY, idxWidth + 6, 12, 3)
            ctx.fill()
            ctx.globalAlpha = nodeOpacity
            
            ctx.fillStyle = "#000000"
            ctx.fillText(idxText, node.x!, idxBadgeY + 3)
          }
        }

        ctx.globalAlpha = 1
      })

      ctx.restore()

      const legendX = 20
      const legendY = baseHeight - 220
      const legendWidth = 200
      const legendItemHeight = 18
      const legendItems = useULFColors ? [
        { label: "𝕆 Origin", color: ulfColors[0] },
        { label: "𝕂 Kern", color: ulfColors[1] },
        { label: "ℙ Potency", color: ulfColors[2] },
        { label: "𝔹 Balance", color: ulfColors[3] },
        { label: "𝕀 Interaction", color: ulfColors[4] },
        { label: "𝕄 Manifestation", color: ulfColors[5] },
        { label: "𝕋 Transition", color: ulfColors[6] },
      ] : [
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
      ctx.fillText(useULFColors ? "ULF CATEGORIES" : "CLUSTER TYPES", legendX, legendY + 4)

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
  }, [graphData, hoveredNode, selectedNode, isDragging, isPanning, focusMode, visibleNodesInFocus, isMouseOver, useULFColors])

  const screenToWorld = useCallback((screenX: number, screenY: number, canvasWidth: number, canvasHeight: number) => {
    const t = transform
    const worldX = (screenX - canvasWidth / 2) / t.scale + canvasWidth / 2 - t.x
    const worldY = (screenY - canvasHeight / 2) / t.scale + canvasHeight / 2 - t.y
    return { x: worldX, y: worldY }
  }, [transform])

  const handleMouseMove = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current
    if (!canvas) return

    const rect = canvas.getBoundingClientRect()
    const screenX = e.clientX - rect.left
    const screenY = e.clientY - rect.top
    const { x, y } = screenToWorld(screenX, screenY, rect.width, rect.height)

    if (isPanning && lastPanPos.current) {
      const dx = (screenX - lastPanPos.current.x) / transform.scale
      const dy = (screenY - lastPanPos.current.y) / transform.scale
      setTransform(prev => ({ ...prev, x: prev.x + dx, y: prev.y + dy }))
      lastPanPos.current = { x: screenX, y: screenY }
      return
    }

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
      const nodeSize = clusterSizes[node.cluster] || 10
      return Math.sqrt(dx * dx + dy * dy) < (nodeSize + 15) / transform.scale
    })

    setHoveredNode(hovered?.id || null)

    if (hovered) {
      canvas.style.cursor = "pointer"
    } else {
      canvas.style.cursor = isPanning ? "grabbing" : "grab"
    }
  }

  const handleMouseDown = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current
    if (!canvas) return

    const rect = canvas.getBoundingClientRect()
    const screenX = e.clientX - rect.left
    const screenY = e.clientY - rect.top
    const { x, y } = screenToWorld(screenX, screenY, rect.width, rect.height)

    const clicked = graphData.nodes.find((node) => {
      const dx = x - node.x!
      const dy = y - node.y!
      const nodeSize = clusterSizes[node.cluster] || 10
      return Math.sqrt(dx * dx + dy * dy) < (nodeSize + 15) / transform.scale
    })

    if (clicked) {
      setSelectedNode(clicked.id)
      onNodeSelect?.(clicked.id)
      setIsDragging(true)
      draggedNodeRef.current = clicked.id
    } else {
      setIsPanning(true)
      lastPanPos.current = { x: screenX, y: screenY }
      canvas.style.cursor = "grabbing"
    }
  }

  const handleMouseUp = () => {
    setIsDragging(false)
    setIsPanning(false)
    draggedNodeRef.current = null
    lastPanPos.current = null
  }

  const handleWheel = (e: React.WheelEvent<HTMLCanvasElement>) => {
    e.preventDefault()
    const canvas = canvasRef.current
    if (!canvas) return

    const rect = canvas.getBoundingClientRect()
    const delta = e.deltaY > 0 ? 0.9 : 1.1
    const newScale = Math.min(Math.max(transform.scale * delta, 0.3), 3)

    setTransform(prev => ({
      ...prev,
      scale: newScale
    }))
  }

  const resetView = () => {
    setTransform({ x: 0, y: 0, scale: 1 })
  }

  const fitToView = () => {
    if (graphData.nodes.length === 0) return

    let minX = Infinity, maxX = -Infinity
    let minY = Infinity, maxY = -Infinity

    graphData.nodes.forEach(node => {
      if (node.x !== undefined && node.y !== undefined) {
        minX = Math.min(minX, node.x)
        maxX = Math.max(maxX, node.x)
        minY = Math.min(minY, node.y)
        maxY = Math.max(maxY, node.y)
      }
    })

    const canvas = canvasRef.current
    if (!canvas) return

    const rect = canvas.getBoundingClientRect()
    const padding = 80
    const graphWidth = maxX - minX + padding * 2
    const graphHeight = maxY - minY + padding * 2

    const scaleX = rect.width / graphWidth
    const scaleY = rect.height / graphHeight
    const newScale = Math.max(Math.min(scaleX, scaleY, 1.5), 0.3)

    const centerGraphX = (minX + maxX) / 2
    const centerGraphY = (minY + maxY) / 2
    const centerCanvasX = rect.width / 2
    const centerCanvasY = rect.height / 2

    const offsetX = (centerCanvasX - centerGraphX)
    const offsetY = (centerCanvasY - centerGraphY)

    setTransform({
      x: offsetX,
      y: offsetY,
      scale: newScale
    })
  }

  return (
    <div ref={containerRef} className="relative w-full h-full bg-[#0a0b0f] border-l border-[#2a2d3a]">
      <canvas
        ref={canvasRef}
        className="w-full h-full cursor-grab"
        onMouseMove={handleMouseMove}
        onMouseDown={handleMouseDown}
        onMouseUp={handleMouseUp}
        onMouseEnter={() => setIsMouseOver(true)}
        onMouseLeave={() => {
          setIsMouseOver(false)
          handleMouseUp()
        }}
        onWheel={handleWheel}
      />
      <div className="absolute top-4 right-4 flex gap-2">
        <button
          onClick={fitToView}
          className="px-3 py-1.5 rounded text-[11px] font-medium bg-[#13151f]/90 text-slate-400 border border-[#2a2d3a] hover:text-white transition-colors"
          title="Fit all nodes in view"
        >
          Fit View
        </button>
        <button
          onClick={resetView}
          className="px-3 py-1.5 rounded text-[11px] font-medium bg-[#13151f]/90 text-slate-400 border border-[#2a2d3a] hover:text-white transition-colors"
          title="Reset zoom and pan"
        >
          Reset
        </button>
        <button
          onClick={() => setFocusMode(!focusMode)}
          className={`px-3 py-1.5 rounded text-[11px] font-medium transition-colors ${
            focusMode
              ? "bg-emerald-500 text-white"
              : "bg-[#13151f]/90 text-slate-400 border border-[#2a2d3a] hover:text-white"
          }`}
        >
          {focusMode ? "Focus: ON" : "Focus: OFF"}
        </button>
        <button
          onClick={() => setPhysicsEnabled(!physicsEnabled)}
          className={`px-3 py-1.5 rounded text-[11px] font-medium transition-colors ${
            physicsEnabled
              ? "bg-purple-500 text-white"
              : "bg-[#13151f]/90 text-slate-400 border border-[#2a2d3a] hover:text-white"
          }`}
        >
          {physicsEnabled ? "Physics: ON" : "Physics: OFF"}
        </button>
        <button
          onClick={() => setAutoRotate(!autoRotate)}
          className={`px-3 py-1.5 rounded text-[11px] font-medium transition-colors ${
            autoRotate
              ? "bg-cyan-500 text-white"
              : "bg-[#13151f]/90 text-slate-400 border border-[#2a2d3a] hover:text-white"
          }`}
        >
          {autoRotate ? "Rotate: ON" : "Rotate: OFF"}
        </button>
        {mounted && (
          <button
            onClick={() => setUseULFColors(!useULFColors)}
            className={`px-3 py-1.5 rounded text-[11px] font-medium transition-colors ${
              useULFColors
                ? "bg-violet-500 text-white"
                : "bg-[#13151f]/90 text-slate-400 border border-[#2a2d3a] hover:text-white"
            }`}
            title="Toggle ULF color mode (idx-based)"
          >
            {useULFColors ? "ULF: ON" : "ULF: OFF"}
          </button>
        )}
        {selectedNode && (
          <button
            onClick={() => {
              setSelectedNode(null)
              onNodeSelect?.(null)
              setFocusMode(false)
            }}
            className="px-3 py-1.5 rounded text-[11px] font-medium bg-red-500/20 text-red-400 border border-red-500/30 hover:bg-red-500/30 transition-colors"
          >
            Clear
          </button>
        )}
      </div>
      <div className="absolute top-4 left-4 flex flex-col gap-2">
        <div className="flex flex-col gap-1 bg-[#13151f]/90 border border-[#2a2d3a] rounded p-2">
          <button
            onClick={() => setTransform(prev => ({ ...prev, scale: Math.min(prev.scale * 1.2, 3) }))}
            className="w-7 h-7 rounded text-slate-400 hover:text-white hover:bg-[#2a2d3a] transition-colors flex items-center justify-center text-lg font-medium"
          >
            +
          </button>
          <div className="text-[9px] text-slate-500 text-center py-0.5">
            {Math.round(transform.scale * 100)}%
          </div>
          <button
            onClick={() => setTransform(prev => ({ ...prev, scale: Math.max(prev.scale * 0.8, 0.3) }))}
            className="w-7 h-7 rounded text-slate-400 hover:text-white hover:bg-[#2a2d3a] transition-colors flex items-center justify-center text-lg font-medium"
          >
            -
          </button>
        </div>
        {autoRotate && (
          <div className="bg-[#13151f]/90 border border-[#2a2d3a] rounded p-2 flex flex-col gap-1">
            <div className="text-[9px] text-slate-500 text-center">Speed</div>
            <input
              type="range"
              min="0"
              max="100"
              step="5"
              value={rotateSpeed}
              onChange={(e) => setRotateSpeed(Number(e.target.value))}
              className="w-16 h-1.5 accent-cyan-500 cursor-pointer"
            />
            <div className="text-[9px] text-slate-400 text-center">{rotateSpeed}%</div>
          </div>
        )}
      </div>
      <div className={`absolute top-4 left-1/2 -translate-x-1/2 rounded px-4 py-2 text-[11px] ${
          useULFColors 
            ? "bg-violet-950/90 border border-violet-500/50 text-violet-300" 
            : "bg-[#13151f]/90 border border-[#2a2d3a] text-slate-400"
        }`}>
        {useULFColors ? (
          <span>
            <span className="font-bold">Q2I ULF Mode</span> | Ob(C) = {'{'}O,K,P,B,I,M,T{'}'} | {graphData.nodes.length} nodes | {graphData.edges.length} Hom(F,S)
          </span>
        ) : (
          <span>Long COVID Research Network | {graphData.nodes.length} nodes | {graphData.edges.length} connections</span>
        )}
      </div>
      {selectedNode && (
        <div className="absolute bottom-4 left-1/2 -translate-x-1/2 bg-[#13151f]/95 border border-[#38bdf8] rounded px-4 py-2 text-[11px] text-white">
          Selected: {graphData.nodes.find((n) => n.id === selectedNode)?.label}
        </div>
      )}
    </div>
  )
}
