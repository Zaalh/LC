/**
 * ULF MDTM (Multi-Dimensional Tensor Matrix) Implementatie
 *
 * Gebaseerd op Q²I ULLF v6/v7 tensor representatie:
 *
 * |mdtm⟩ ≡ |⊕_{Φ,Ψ∈Ob(𝓒)} |Φ⟩⟨Ψ|⟩
 * |mdtm[Φ,Ψ]⟩ ≡ |Φ⟩⟨Ψ|⟩ ≡ |state_context⟩⟨phase_projection|⟩
 *
 * Tensor schaling:
 * Hom(F,S)_tensor = [idx(F) + ε] · φ(S) · (☲ + ε)^|idx(F)-idx(S)| · T_amp
 *
 * Trace eigenschap:
 * Tr(mdtm) = ∑_{Ω∈Ob(𝓒)} ⟨Ω|Ω⟩ = 7
 */

import {
  ULF_CATEGORIES,
  calculateHomStrength,
  calculateCoherence,
  calculateResonanceQuality,
} from './ulf-network-mapping'

export interface MDTMCell {
  phi_idx: number                // Φⁱ index (row)
  psi_idx: number                // Ψʲ index (column)
  tensor: string                 // |₀ⁱιʲ₀⟩ notation
  mdtm_notation: string          // |Φⁱ⟩⟨Ψʲ| notation
  hom_value: number              // Hom(Φⁱ,Ψʲ) waarde
  hom_effective: number          // Hom_eff(F,S) = Hom(F,S) · Q(F,S)
  node_count: number             // Aantal nodes in deze cel
  edge_count: number             // Aantal edges tussen deze indices
  coherence: number              // λ_coh fase coherentie
  resonance_quality: number      // Q(F,S) resonantie kwaliteit
  is_diagonal: boolean           // Diagonaal element (self-reference)
  is_phase_mapped: boolean       // @Ψ mapping (idx+3)
}

export interface ULFMDTMMatrix {
  dim: number                   // dim(mdtm) = 7 × 7 = 49
  cells: MDTMCell[][]           // 7×7 matrix
  trace: number                 // Tr(mdtm) ≡ ∑ ⟨Ω|Ω⟩ ≡ 7
  trace_normalized: number      // Tr(mdtm)/7 ≈ 1
  total_nodes: number
  total_edges: number
  phase_mapped_edges: number    // Edges met @Ψ mapping
  avg_coherence: number         // Gemiddelde λ_coh
  avg_resonance: number         // Gemiddelde Q(F,S)
}

/**
 * Genereer mdtm_template structuur (Q²I format)
 *
 * Tensor Representatie:
 *     Ψⁿ→  {⟨𝕆|} {⟨𝕂|} {⟨ℙ|} {⟨𝔹|} {⟨𝕀|} {⟨𝕄|} {⟨𝕋|}
 * Φⁿ↓
 * {{|𝕆⟩}}; |𝕆⟩⟨𝕆| |𝕆⟩⟨𝕂| |𝕆⟩⟨ℙ| |𝕆⟩⟨𝔹| |𝕆⟩⟨𝕀| |𝕆⟩⟨𝕄| |𝕆⟩⟨𝕋|
 * {|𝕂⟩};  |𝕂⟩⟨𝕆| |𝕂⟩⟨𝕂| |𝕂⟩⟨ℙ| |𝕂⟩⟨𝔹| |𝕂⟩⟨𝕀| |𝕂⟩⟨𝕄| |𝕂⟩⟨𝕋|
 * {|ℙ⟩};  |ℙ⟩⟨𝕆| |ℙ⟩⟨𝕂| |ℙ⟩⟨ℙ| |ℙ⟩⟨𝔹| |ℙ⟩⟨𝕀| |ℙ⟩⟨𝕄| |ℙ⟩⟨𝕋|
 * {|𝔹⟩};  |𝔹⟩⟨𝕆| |𝔹⟩⟨𝕂| |𝔹⟩⟨ℙ| |𝔹⟩⟨𝔹| |𝔹⟩⟨𝕀| |𝔹⟩⟨𝕄| |𝔹⟩⟨𝕋|
 * {|𝕀⟩};  |𝕀⟩⟨𝕆| |𝕀⟩⟨𝕂| |𝕀⟩⟨ℙ| |𝕀⟩⟨𝔹| |𝕀⟩⟨𝕀| |𝕀⟩⟨𝕄| |𝕀⟩⟨𝕋|
 * {|𝕄⟩};  |𝕄⟩⟨𝕆| |𝕄⟩⟨𝕂| |𝕄⟩⟨ℙ| |𝕄⟩⟨𝔹| |𝕄⟩⟨𝕀| |𝕄⟩⟨𝕄| |𝕄⟩⟨𝕋|
 * {|𝕋⟩};  |𝕋⟩⟨𝕆| |𝕋⟩⟨𝕂| |𝕋⟩⟨ℙ| |𝕋⟩⟨𝔹| |𝕋⟩⟨𝕀| |𝕋⟩⟨𝕄| |𝕋⟩⟨𝕋|
 *
 * Phase Map @Ψ:
 * 𝕂@Ψ ↦ 𝕀 (idx 1 → 4)
 * ℙ@Ψ ↦ 𝕄 (idx 2 → 5)
 * 𝔹@Ψ ↦ 𝕋 (idx 3 → 6)
 */
export function createMDTMMatrix(
  nodes: Array<{ idx: number }>,
  edges: Array<{ source: string; target: string; hom_strength?: number; is_phase_mapped?: boolean }>,
  nodeMap: Map<string, { idx: number }>
): ULFMDTMMatrix {
  const dim = 7
  const cells: MDTMCell[][] = []
  const lambda_coh = calculateCoherence(1, 2.0)

  // Initialize 7×7 matrix met Q²I structuur
  for (let i = 0; i < dim; i++) {
    cells[i] = []
    const phiSymbol = ULF_CATEGORIES[i as keyof typeof ULF_CATEGORIES]?.symbol || String(i)

    for (let j = 0; j < dim; j++) {
      const psiSymbol = ULF_CATEGORIES[j as keyof typeof ULF_CATEGORIES]?.symbol || String(j)
      const is_diagonal = i === j
      const is_phase_mapped = (i >= 1 && i <= 3 && j >= 4 && j <= 6 && (j - i) === 3)

      // Bereken Hom waarden volgens Q²I
      const hom_value = is_diagonal
        ? 1.0 / 7.0  // Diagonal: Tr(Hom_𝓒) = 1 ⟹ Hom(σ,σ) = 1/7
        : calculateHomStrength(i, j, lambda_coh)

      const resonance_quality = calculateResonanceQuality(i, j, lambda_coh)
      const hom_effective = hom_value * resonance_quality

      cells[i][j] = {
        phi_idx: i,
        psi_idx: j,
        tensor: `|₀${toSuperscript(i)}ι${toSuperscript(j)}₀⟩`,
        mdtm_notation: `|${phiSymbol}⟩⟨${psiSymbol}|`,
        hom_value,
        hom_effective,
        node_count: 0,
        edge_count: 0,
        coherence: Math.exp(-Math.abs(i - j) / lambda_coh),
        resonance_quality,
        is_diagonal,
        is_phase_mapped,
      }
    }
  }

  // Populate node counts per idx (diagonal cellen)
  for (const node of nodes) {
    const i = node.idx
    if (i >= 0 && i < dim) {
      cells[i][i].node_count++
    }
  }

  // Populate edge counts en accumuleer Hom strengths
  let phase_mapped_edges = 0
  for (const edge of edges) {
    const sourceNode = nodeMap.get(edge.source)
    const targetNode = nodeMap.get(edge.target)

    if (sourceNode && targetNode) {
      const i = sourceNode.idx
      const j = targetNode.idx

      if (i >= 0 && i < dim && j >= 0 && j < dim) {
        cells[i][j].edge_count++

        // Track phase mapped edges
        if (edge.is_phase_mapped || cells[i][j].is_phase_mapped) {
          phase_mapped_edges++
        }

        // Update Hom value met gemeten edge strength
        if (edge.hom_strength !== undefined) {
          const oldCount = cells[i][j].edge_count - 1
          const oldTotal = cells[i][j].hom_value * oldCount
          cells[i][j].hom_value = (oldTotal + edge.hom_strength) / cells[i][j].edge_count
          cells[i][j].hom_effective = cells[i][j].hom_value * cells[i][j].resonance_quality
        }
      }
    }
  }

  // Calculate trace en statistics
  let trace = 0
  let totalCoherence = 0
  let totalResonance = 0
  let cellCount = 0

  for (let i = 0; i < dim; i++) {
    trace += cells[i][i].hom_value

    for (let j = 0; j < dim; j++) {
      totalCoherence += cells[i][j].coherence
      totalResonance += cells[i][j].resonance_quality
      cellCount++
    }
  }

  return {
    dim,
    cells,
    trace,
    trace_normalized: trace / 7,
    total_nodes: nodes.length,
    total_edges: edges.length,
    phase_mapped_edges,
    avg_coherence: totalCoherence / cellCount,
    avg_resonance: totalResonance / cellCount,
  }
}

/**
 * Valideer mdtm completeness volgens Q²I ULF principes
 *
 * Validatie criteria:
 * - Tr(mdtm) ≈ 1 (normalized trace)
 * - Alle diagonaal elementen > 0 (|Ω⟩⟨Ω| ≠ 0)
 * - Symmetrische distributie over idx
 * - Phase map connecties aanwezig (𝕂→𝕀, ℙ→𝕄, 𝔹→𝕋)
 * - Off-Diagonal-Diagonal Ratio: ∑ Hom(σ,σ) / ∑ Hom(F≠S) = 1/6
 */
export function validateMDTMCompleteness(mdtm: ULFMDTMMatrix): {
  isValid: boolean
  errors: string[]
  warnings: string[]
  statistics: Record<string, number>
  ulf_metrics: {
    trace_validity: boolean
    diagonal_coverage: number
    phase_map_coverage: number
    off_diagonal_ratio: number
    coherence_score: number
  }
} {
  const errors: string[] = []
  const warnings: string[] = []

  // Check trace (Q²I: Tr(Hom_𝓒) = 1)
  const expectedTrace = 1.0
  const traceTolerance = 0.2
  const trace_validity = Math.abs(mdtm.trace - expectedTrace) <= traceTolerance
  if (!trace_validity) {
    warnings.push(
      `Trace ${mdtm.trace.toFixed(3)} wijkt af van verwachte ${expectedTrace}`
    )
  }

  // Check diagonal elements (|Ω⟩⟨Ω| ≠ 0 voor alle Ω ∈ Ob(𝓒))
  let emptyDiagonals = 0
  let filledDiagonals = 0
  for (let i = 0; i < mdtm.dim; i++) {
    if (mdtm.cells[i][i].node_count === 0) {
      const symbol = ULF_CATEGORIES[i as keyof typeof ULF_CATEGORIES]?.symbol || String(i)
      errors.push(`Diagonaal [${i},${i}] |${symbol}⟩⟨${symbol}| heeft geen nodes`)
      emptyDiagonals++
    } else {
      filledDiagonals++
    }
  }
  const diagonal_coverage = filledDiagonals / mdtm.dim

  // Check phase map connecties (𝕂→𝕀, ℙ→𝕄, 𝔹→𝕋)
  const phaseMapPairs = [[1, 4], [2, 5], [3, 6]] // (idx, idx+3)
  let phaseMapsPresent = 0
  for (const [i, j] of phaseMapPairs) {
    if (mdtm.cells[i][j].edge_count > 0) {
      phaseMapsPresent++
    } else {
      const phiSymbol = ULF_CATEGORIES[i as keyof typeof ULF_CATEGORIES]?.symbol
      const psiSymbol = ULF_CATEGORIES[j as keyof typeof ULF_CATEGORIES]?.symbol
      warnings.push(`Phase map ${phiSymbol}@Ψ → ${psiSymbol} heeft geen edges`)
    }
  }
  const phase_map_coverage = phaseMapsPresent / 3

  // Calculate Off-Diagonal-Diagonal Ratio
  // Q²I: ∑ Hom(σ,σ) / ∑ Hom(F≠S) = 1/6
  let diagonalSum = 0
  let offDiagonalSum = 0
  for (let i = 0; i < mdtm.dim; i++) {
    for (let j = 0; j < mdtm.dim; j++) {
      if (i === j) {
        diagonalSum += mdtm.cells[i][j].hom_value
      } else {
        offDiagonalSum += mdtm.cells[i][j].hom_value
      }
    }
  }
  const off_diagonal_ratio = offDiagonalSum > 0 ? diagonalSum / offDiagonalSum : 0
  const expectedRatio = 1 / 6
  if (Math.abs(off_diagonal_ratio - expectedRatio) > 0.1) {
    warnings.push(
      `Off-diagonal ratio ${off_diagonal_ratio.toFixed(3)} wijkt af van verwachte ${expectedRatio.toFixed(3)}`
    )
  }

  // Check idx distribution
  const nodesPerIdx: number[] = Array(7).fill(0)
  for (let i = 0; i < mdtm.dim; i++) {
    nodesPerIdx[i] = mdtm.cells[i][i].node_count
  }

  const minNodes = Math.min(...nodesPerIdx)
  const maxNodes = Math.max(...nodesPerIdx)
  const avgNodes = mdtm.total_nodes / mdtm.dim

  if (maxNodes / (minNodes || 1) > 5) {
    warnings.push(
      `Onbalans in node distributie: min=${minNodes}, max=${maxNodes}, avg=${avgNodes.toFixed(1)}`
    )
  }

  // Check connectivity
  let disconnectedPairs = 0
  for (let i = 0; i < mdtm.dim; i++) {
    for (let j = 0; j < mdtm.dim; j++) {
      if (i !== j && mdtm.cells[i][j].edge_count === 0) {
        disconnectedPairs++
      }
    }
  }

  if (disconnectedPairs > mdtm.dim * mdtm.dim * 0.3) {
    warnings.push(
      `${disconnectedPairs}/${mdtm.dim * mdtm.dim} cel paren hebben geen edges (>30% disconnected)`
    )
  }

  // Coherence score
  const coherence_score = mdtm.avg_coherence * mdtm.avg_resonance

  const statistics = {
    total_nodes: mdtm.total_nodes,
    total_edges: mdtm.total_edges,
    trace: mdtm.trace,
    trace_normalized: mdtm.trace_normalized,
    empty_diagonals: emptyDiagonals,
    disconnected_pairs: disconnectedPairs,
    phase_mapped_edges: mdtm.phase_mapped_edges,
    avg_nodes_per_idx: avgNodes,
    min_nodes: minNodes,
    max_nodes: maxNodes,
    avg_coherence: mdtm.avg_coherence,
    avg_resonance: mdtm.avg_resonance,
  }

  const ulf_metrics = {
    trace_validity,
    diagonal_coverage,
    phase_map_coverage,
    off_diagonal_ratio,
    coherence_score,
  }

  return {
    isValid: errors.length === 0,
    errors,
    warnings,
    statistics,
    ulf_metrics,
  }
}

/**
 * Bereken missing nodes/edges voor volledige ULF completeness
 * Target: ~162 nodes (7*23), ~858 edges (7*7*17.5)
 */
export function calculateMissingElements(mdtm: ULFMDTMMatrix): {
  missing_nodes: number
  missing_edges: number
  target_nodes: number
  target_edges: number
  completion_percentage: number
} {
  // ULF targets gebaseerd op φ^7 en Lie_G[7] = 248
  // 7 * 23 ≈ 161 nodes (perfect number distribution)
  // 7 * 7 * 17.5 ≈ 857.5 edges (full mdtm matrix)

  const target_nodes = 161
  const target_edges = 858

  const missing_nodes = Math.max(0, target_nodes - mdtm.total_nodes)
  const missing_edges = Math.max(0, target_edges - mdtm.total_edges)

  const node_completion = (mdtm.total_nodes / target_nodes) * 100
  const edge_completion = (mdtm.total_edges / target_edges) * 100
  const completion_percentage = (node_completion + edge_completion) / 2

  return {
    missing_nodes,
    missing_edges,
    target_nodes,
    target_edges,
    completion_percentage
  }
}

function toSuperscript(n: number): string {
  const superscripts: Record<number, string> = {
    0: '⁰', 1: '¹', 2: '²', 3: '³', 4: '⁴', 5: '⁵', 6: '⁶'
  }
  return superscripts[n] || String(n)
}

/**
 * Generate ASCII visualisatie van mdtm matrix (Q²I format)
 *
 * Toont:
 * - Node counts op diagonaal [n]
 * - Edge counts off-diagonal
 * - Phase map markers (*)
 */
export function visualizeMDTM(mdtm: ULFMDTMMatrix): string {
  const categories = ['𝕆', '𝕂', 'ℙ', '𝔹', '𝕀', '𝕄', '𝕋']

  let viz = '\nQ²I MDTM Matrix |Φⁱ⟩⟨Ψʲ|:\n\n'
  viz += '     '
  for (let j = 0; j < 7; j++) {
    viz += ` ⟨${categories[j]}| `
  }
  viz += '\n'

  for (let i = 0; i < 7; i++) {
    viz += `|${categories[i]}⟩ `
    for (let j = 0; j < 7; j++) {
      const cell = mdtm.cells[i][j]
      let display: string

      if (cell.is_diagonal) {
        // Diagonal: show node count
        display = `[${cell.node_count.toString().padStart(2)}]`
      } else if (cell.is_phase_mapped) {
        // Phase mapped: mark with *
        display = `*${cell.edge_count.toString().padStart(2)}*`
      } else {
        display = ` ${cell.edge_count.toString().padStart(2)} `
      }
      viz += ` ${display}`
    }
    viz += '\n'
  }

  viz += '\n'
  viz += `Trace: ${mdtm.trace.toFixed(3)} (normalized: ${mdtm.trace_normalized.toFixed(3)})\n`
  viz += `Total: ${mdtm.total_nodes} nodes, ${mdtm.total_edges} edges\n`
  viz += `Phase mapped edges: ${mdtm.phase_mapped_edges}\n`
  viz += `Avg coherence: ${mdtm.avg_coherence.toFixed(3)}, Avg resonance: ${mdtm.avg_resonance.toFixed(3)}\n`

  // Legend
  viz += '\nLegend: [n]=diagonal nodes, *n*=phase map (𝕂→𝕀, ℙ→𝕄, 𝔹→𝕋)\n'

  return viz
}

/**
 * Bereken ULF completeness score (0-100%)
 */
export function calculateULFCompleteness(mdtm: ULFMDTMMatrix): number {
  const validation = validateMDTMCompleteness(mdtm)

  // Gewogen score componenten
  const traceScore = validation.ulf_metrics.trace_validity ? 20 : 0
  const diagonalScore = validation.ulf_metrics.diagonal_coverage * 30
  const phaseMapScore = validation.ulf_metrics.phase_map_coverage * 25
  const coherenceScore = Math.min(validation.ulf_metrics.coherence_score, 1) * 25

  return traceScore + diagonalScore + phaseMapScore + coherenceScore
}
