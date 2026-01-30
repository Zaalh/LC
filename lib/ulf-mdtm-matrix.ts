/**
 * ULF MDTM (Multi-Dimensional Tensor Matrix) Implementatie
 *
 * |mdtm⟩ ≡ |⊕_{Φ,Ψ∈Ob(𝓒)} |Φ⟩⟨Ψ|⟩
 * |mdtm[Φ,Ψ]⟩ ≡ |Φ⟩⟨Ψ|⟩ ≡ |state_context⟩⟨phase_projection|⟩
 */

export interface MDTMCell {
  phi_idx: number                // Φⁱ index (row)
  psi_idx: number                // Ψʲ index (column)
  tensor: string                 // |₀ⁱιʲ₀⟩ notation
  hom_value: number             // Hom(Ψⁱ,Φʲ) waarde
  node_count: number            // Aantal nodes in deze cel
  edge_count: number            // Aantal edges tussen deze indices
  coherence: number             // λ_coh fase coherentie
}

export interface ULFMDTMMatrix {
  dim: number                   // dim(mdtm) = 7 × 7 = 49
  cells: MDTMCell[][]          // 7×7 matrix
  trace: number                // Tr(mdtm) ≡ ∑ ⟨Ω|Ω⟩ ≡ 7
  total_nodes: number
  total_edges: number
}

/**
 * Genereer mdtm_template structuur
 *
 *     Ψⁿ→  {⟨𝕆|} {⟨𝕂|} {⟨ℙ|} {⟨𝔹|} {⟨𝕀|} {⟨𝕄|} {⟨𝕋|}
 * Φⁿ↓
 * {{|𝕆⟩}}; |₀⁰ι⁰₀⟩ |₀⁰ι¹₀⟩ |₀⁰ι²₀⟩ |₀⁰ι³₀⟩ |₀⁰ι⁴₀⟩ |₀⁰ι⁵₀⟩ |₀⁰ι⁶₀⟩
 * {|𝕂⟩};  |₀¹ι⁰₀⟩ |₀¹ι¹₀⟩ |₀¹ι²₀⟩ |₀¹ι³₀⟩ |₀¹ι⁴₀⟩ |₀¹ι⁵₀⟩ |₀¹ι⁶₀⟩
 * {|ℙ⟩};  |₀²ι⁰₀⟩ |₀²ι¹₀⟩ |₀²ι²₀⟩ |₀²ι³₀⟩ |₀²ι⁴₀⟩ |₀²ι⁵₀⟩ |₀²ι⁶₀⟩
 * {|𝔹⟩};  |₀³ι⁰₀⟩ |₀³ι¹₀⟩ |₀³ι²₀⟩ |₀³ι³₀⟩ |₀³ι⁴₀⟩ |₀³ι⁵₀⟩ |₀³ι⁶₀⟩
 * {|𝕀⟩};  |₀⁴ι⁰₀⟩ |₀⁴ι¹₀⟩ |₀⁴ι²₀⟩ |₀⁴ι³₀⟩ |₀⁴ι⁴₀⟩ |₀⁴ι⁵₀⟩ |₀⁴ι⁶₀⟩
 * {|𝕄⟩};  |₀⁵ι⁰₀⟩ |₀⁵ι¹₀⟩ |₀⁵ι²₀⟩ |₀⁵ι³₀⟩ |₀⁵ι⁴₀⟩ |₀⁵ι⁵₀⟩ |₀⁵ι⁶₀⟩
 * {|𝕋⟩};  |₀⁶ι⁰₀⟩ |₀⁶ι¹₀⟩ |₀⁶ι²₀⟩ |₀⁶ι³₀⟩ |₀⁶ι⁴₀⟩ |₀⁶ι⁵₀⟩ |₀⁶ι⁶₀⟩
 */
export function createMDTMMatrix(
  nodes: Array<{ idx: number }>,
  edges: Array<{ source: string; target: string; hom_strength: number }>,
  nodeMap: Map<string, { idx: number }>
): ULFMDTMMatrix {
  const dim = 7
  const cells: MDTMCell[][] = []

  // Initialize 7×7 matrix
  for (let i = 0; i < dim; i++) {
    cells[i] = []
    for (let j = 0; j < dim; j++) {
      cells[i][j] = {
        phi_idx: i,
        psi_idx: j,
        tensor: `|₀${toSuperscript(i)}ι${toSuperscript(j)}₀⟩`,
        hom_value: i === j ? 1.0 / 7.0 : 0.0,  // Diagonal: Tr = 1 ⟹ diag = 1/7
        node_count: 0,
        edge_count: 0,
        coherence: 1.0
      }
    }
  }

  // Populate node counts per idx
  for (const node of nodes) {
    const i = node.idx
    if (i >= 0 && i < dim) {
      // Diagonal cellen: |Φⁱ⟩⟨Φⁱ|
      cells[i][i].node_count++
    }
  }

  // Populate edge counts and Hom values
  for (const edge of edges) {
    const sourceNode = nodeMap.get(edge.source)
    const targetNode = nodeMap.get(edge.target)

    if (sourceNode && targetNode) {
      const i = sourceNode.idx
      const j = targetNode.idx

      if (i >= 0 && i < dim && j >= 0 && j < dim) {
        cells[i][j].edge_count++
        // Accumulate Hom strength (average later)
        cells[i][j].hom_value += edge.hom_strength
      }
    }
  }

  // Calculate average Hom values en coherence
  for (let i = 0; i < dim; i++) {
    for (let j = 0; j < dim; j++) {
      if (cells[i][j].edge_count > 0) {
        cells[i][j].hom_value /= cells[i][j].edge_count
      }

      // Coherence: exp(-|i-j|/λ_coh)
      const idxDistance = Math.abs(i - j)
      cells[i][j].coherence = Math.exp(-idxDistance / 3.5)
    }
  }

  // Calculate trace: Tr(mdtm) = ∑ᵢ ⟨i|i⟩
  let trace = 0
  for (let i = 0; i < dim; i++) {
    trace += cells[i][i].hom_value
  }

  return {
    dim,
    cells,
    trace,
    total_nodes: nodes.length,
    total_edges: edges.length
  }
}

/**
 * Valideer mdtm completeness volgens ULF principes
 * - Tr(mdtm) ≈ 1 (normalized)
 * - Alle diagonaal elementen > 0 (|Ω⟩⟨Ω| ≠ 0)
 * - Symmetrische distributie over idx
 */
export function validateMDTMCompleteness(mdtm: ULFMDTMMatrix): {
  isValid: boolean
  errors: string[]
  warnings: string[]
  statistics: Record<string, number>
} {
  const errors: string[] = []
  const warnings: string[] = []

  // Check trace
  const expectedTrace = 1.0
  const traceTolerance = 0.2
  if (Math.abs(mdtm.trace - expectedTrace) > traceTolerance) {
    warnings.push(
      `Trace ${mdtm.trace.toFixed(3)} deviates from expected ${expectedTrace}`
    )
  }

  // Check diagonal elements
  let emptyDiagonals = 0
  for (let i = 0; i < mdtm.dim; i++) {
    if (mdtm.cells[i][i].node_count === 0) {
      errors.push(`Diagonal element [${i},${i}] heeft geen nodes (|${i}⟩⟨${i}| = 0)`)
      emptyDiagonals++
    }
  }

  // Check idx distribution (should have nodes in all 7 categories)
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

  // Check connectivity (alle idx paren moeten edges hebben)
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

  const statistics = {
    total_nodes: mdtm.total_nodes,
    total_edges: mdtm.total_edges,
    trace: mdtm.trace,
    empty_diagonals: emptyDiagonals,
    disconnected_pairs: disconnectedPairs,
    avg_nodes_per_idx: avgNodes,
    min_nodes: minNodes,
    max_nodes: maxNodes
  }

  return {
    isValid: errors.length === 0,
    errors,
    warnings,
    statistics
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
 * Generate ASCII visualisatie van mdtm matrix
 */
export function visualizeMDTM(mdtm: ULFMDTMMatrix): string {
  const categories = ['𝕆', '𝕂', 'ℙ', '𝔹', '𝕀', '𝕄', '𝕋']

  let viz = '\nMDTM Matrix (node_count/edge_count):\n\n'
  viz += '     '
  for (let j = 0; j < 7; j++) {
    viz += `  ${categories[j]}  `
  }
  viz += '\n'

  for (let i = 0; i < 7; i++) {
    viz += ` ${categories[i]}  `
    for (let j = 0; j < 7; j++) {
      const cell = mdtm.cells[i][j]
      const display = i === j
        ? `[${cell.node_count.toString().padStart(2)}]`
        : ` ${cell.edge_count.toString().padStart(2)} `
      viz += ` ${display}`
    }
    viz += '\n'
  }

  viz += `\nTrace: ${mdtm.trace.toFixed(3)}\n`
  viz += `Total: ${mdtm.total_nodes} nodes, ${mdtm.total_edges} edges\n`

  return viz
}
