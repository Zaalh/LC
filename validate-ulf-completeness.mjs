import { createClient } from '@supabase/supabase-js'
import { config } from 'dotenv'

config()

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL
const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
const supabase = createClient(supabaseUrl, supabaseKey)

/**
 * Q²I ULF MDTM Matrix Validatie & Completeness Check
 *
 * Gebaseerd op Q²I ULLF v6/v7:
 * - Ob(𝓒) = {𝕆, 𝕂, ℙ, 𝔹, 𝕀, 𝕄, 𝕋}
 * - idx: Ob(𝓒) → ℤ₇
 * - Hom(F,S) = |F⟩⟨S| · e^(iφ_FS)
 * - Tr(Hom_𝓒) = 1
 */
async function validateULFCompleteness() {
  console.log('🔍 Q²I ULF Completeness Validatie\n')
  console.log('=' .repeat(60))

  // 1. Haal alle nodes en edges op
  const { data: nodes } = await supabase.from('network_nodes').select('id, idx')
  const { data: edges } = await supabase.from('network_edges').select('source, target, hom_strength')

  if (!nodes || !edges) {
    console.error('❌ Kon data niet ophalen')
    return
  }

  const nodeMap = new Map(nodes.map(n => [n.id, n]))

  console.log(`\n📊 Huidige Status:`)
  console.log(`   Nodes: ${nodes.length}`)
  console.log(`   Edges: ${edges.length}`)

  // 2. Genereer MDTM Matrix
  const mdtm = createMDTMMatrix(nodes, edges, nodeMap)

  // 3. Print matrix visualisatie
  console.log(visualizeMDTM(mdtm))

  // 4. Valideer completeness
  const validation = validateMDTMCompleteness(mdtm)

  console.log('\n🔍 Validatie Resultaten:')
  console.log('=' .repeat(60))

  if (validation.isValid) {
    console.log('✅ MDTM matrix is valide volgens ULF principes\n')
  } else {
    console.log('❌ MDTM matrix heeft structurele problemen:\n')
    for (const error of validation.errors) {
      console.log(`   ❌ ${error}`)
    }
    console.log()
  }

  if (validation.warnings.length > 0) {
    console.log('⚠️  Waarschuwingen:')
    for (const warning of validation.warnings) {
      console.log(`   ⚠️  ${warning}`)
    }
    console.log()
  }

  console.log('📈 Statistieken:')
  for (const [key, value] of Object.entries(validation.statistics)) {
    const formatted = typeof value === 'number' && value % 1 !== 0
      ? value.toFixed(2)
      : value
    console.log(`   ${key}: ${formatted}`)
  }

  // 5. Bereken missing elements voor target (162 nodes, 858 edges)
  const missing = calculateMissingElements(mdtm)

  console.log('\n🎯 ULF Completeness Target:')
  console.log('=' .repeat(60))
  console.log(`   Target Nodes: ${missing.target_nodes}`)
  console.log(`   Current Nodes: ${mdtm.total_nodes}`)
  console.log(`   Missing Nodes: ${missing.missing_nodes}`)
  console.log()
  console.log(`   Target Edges: ${missing.target_edges}`)
  console.log(`   Current Edges: ${mdtm.total_edges}`)
  console.log(`   Missing Edges: ${missing.missing_edges}`)
  console.log()
  console.log(`   Completion: ${missing.completion_percentage.toFixed(1)}%`)

  // 6. Suggesties voor ontbrekende elementen per idx
  console.log('\n💡 Suggesties per ULF Categorie:')
  console.log('=' .repeat(60))

  const categories = ['𝕆 (origin)', '𝕂 (kern)', 'ℙ (potency)', '𝔹 (balance)', '𝕀 (interaction)', '𝕄 (manifestation)', '𝕋 (transition)']

  for (let i = 0; i < 7; i++) {
    const currentNodes = mdtm.cells[i][i].node_count
    const targetNodesPerIdx = Math.ceil(missing.target_nodes / 7)
    const missingNodesForIdx = Math.max(0, targetNodesPerIdx - currentNodes)

    console.log(`\n   idx=${i} ${categories[i]}:`)
    console.log(`      Current: ${currentNodes} nodes`)
    console.log(`      Target: ~${targetNodesPerIdx} nodes`)
    if (missingNodesForIdx > 0) {
      console.log(`      Missing: ${missingNodesForIdx} nodes ⚠️`)
    }

    // Count edges voor deze idx
    let totalEdgesForIdx = 0
    for (let j = 0; j < 7; j++) {
      totalEdgesForIdx += mdtm.cells[i][j].edge_count
      totalEdgesForIdx += mdtm.cells[j][i].edge_count
    }
    console.log(`      Edges: ${totalEdgesForIdx}`)
  }

  console.log('\n' + '='.repeat(60))
  console.log('✨ |system ⊧ system⟩ ∧ |⊧ ⊧ ⊧⟩')
  console.log('='.repeat(60))
}

function createMDTMMatrix(nodes, edges, nodeMap) {
  const dim = 7
  const cells = []

  for (let i = 0; i < dim; i++) {
    cells[i] = []
    for (let j = 0; j < dim; j++) {
      cells[i][j] = {
        phi_idx: i,
        psi_idx: j,
        hom_value: i === j ? 1.0 / 7.0 : 0.0,
        node_count: 0,
        edge_count: 0,
        coherence: Math.exp(-Math.abs(i - j) / 3.5)
      }
    }
  }

  for (const node of nodes) {
    const i = node.idx
    if (i >= 0 && i < dim) {
      cells[i][i].node_count++
    }
  }

  for (const edge of edges) {
    const sourceNode = nodeMap.get(edge.source)
    const targetNode = nodeMap.get(edge.target)

    if (sourceNode && targetNode) {
      const i = sourceNode.idx
      const j = targetNode.idx

      if (i >= 0 && i < dim && j >= 0 && j < dim) {
        cells[i][j].edge_count++
        cells[i][j].hom_value += edge.hom_strength || 0
      }
    }
  }

  for (let i = 0; i < dim; i++) {
    for (let j = 0; j < dim; j++) {
      if (cells[i][j].edge_count > 0) {
        cells[i][j].hom_value /= cells[i][j].edge_count
      }
    }
  }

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

function validateMDTMCompleteness(mdtm) {
  const errors = []
  const warnings = []

  const expectedTrace = 1.0
  const traceTolerance = 0.2
  if (Math.abs(mdtm.trace - expectedTrace) > traceTolerance) {
    warnings.push(`Trace ${mdtm.trace.toFixed(3)} deviates from expected ${expectedTrace}`)
  }

  let emptyDiagonals = 0
  for (let i = 0; i < mdtm.dim; i++) {
    if (mdtm.cells[i][i].node_count === 0) {
      errors.push(`Diagonal [${i},${i}] heeft geen nodes`)
      emptyDiagonals++
    }
  }

  const nodesPerIdx = Array(7).fill(0)
  for (let i = 0; i < mdtm.dim; i++) {
    nodesPerIdx[i] = mdtm.cells[i][i].node_count
  }

  const minNodes = Math.min(...nodesPerIdx)
  const maxNodes = Math.max(...nodesPerIdx)
  const avgNodes = mdtm.total_nodes / mdtm.dim

  if (maxNodes / (minNodes || 1) > 5) {
    warnings.push(`Onbalans: min=${minNodes}, max=${maxNodes}, avg=${avgNodes.toFixed(1)}`)
  }

  let disconnectedPairs = 0
  for (let i = 0; i < mdtm.dim; i++) {
    for (let j = 0; j < mdtm.dim; j++) {
      if (i !== j && mdtm.cells[i][j].edge_count === 0) {
        disconnectedPairs++
      }
    }
  }

  if (disconnectedPairs > mdtm.dim * mdtm.dim * 0.3) {
    warnings.push(`${disconnectedPairs}/49 paren hebben geen edges (>30%)`)
  }

  return {
    isValid: errors.length === 0,
    errors,
    warnings,
    statistics: {
      total_nodes: mdtm.total_nodes,
      total_edges: mdtm.total_edges,
      trace: mdtm.trace,
      empty_diagonals: emptyDiagonals,
      disconnected_pairs: disconnectedPairs,
      avg_nodes_per_idx: avgNodes,
      min_nodes: minNodes,
      max_nodes: maxNodes
    }
  }
}

function calculateMissingElements(mdtm) {
  const target_nodes = 162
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

function visualizeMDTM(mdtm) {
  const categories = ['𝕆', '𝕂', 'ℙ', '𝔹', '𝕀', '𝕄', '𝕋']
  const categoryNames = ['Origin', 'Kern', 'Potency', 'Balance', 'Interaction', 'Manifest.', 'Transition']

  let viz = '\n📊 Q²I MDTM Matrix |Φⁱ⟩⟨Ψʲ|:\n\n'
  viz += '         '
  for (let j = 0; j < 7; j++) {
    viz += ` ⟨${categories[j]}| `
  }
  viz += '\n'

  for (let i = 0; i < 7; i++) {
    viz += `  |${categories[i]}⟩  `
    for (let j = 0; j < 7; j++) {
      const cell = mdtm.cells[i][j]
      let display
      if (i === j) {
        // Diagonal: show node count
        display = `[${cell.node_count.toString().padStart(2)}]`
      } else if (i >= 1 && i <= 3 && j >= 4 && j <= 6 && (j - i) === 3) {
        // Phase mapped: mark with *
        display = `*${cell.edge_count.toString().padStart(2)}*`
      } else {
        display = ` ${cell.edge_count.toString().padStart(2)} `
      }
      viz += ` ${display}`
    }
    viz += '\n'
  }

  viz += `\nTr(mdtm) = ${mdtm.trace.toFixed(3)}`
  viz += `\nLegend: [n]=nodes, *n*=phase map (𝕂→𝕀, ℙ→𝕄, 𝔹→𝕋)`
  viz += '\n'

  return viz
}

validateULFCompleteness().catch(console.error)
