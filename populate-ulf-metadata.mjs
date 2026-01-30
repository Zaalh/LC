import { createClient } from '@supabase/supabase-js'
import { config } from 'dotenv'

config()

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL
const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY
const supabase = createClient(supabaseUrl, supabaseKey)

/**
 * ULF Mapping: Clusters → idx (mod 7)
 * |idx: Ob(𝓒) ↔ ℤ₇⟩ ⊧ |idx ≈ mod7⟩
 */
const CLUSTER_TO_IDX = {
  'Data Sources': 0,              // 𝕆 (origin)
  'Guidelines & Definitions': 0,
  'Medical Experts': 1,           // 𝕂 (kern)
  'Research Areas': 1,
  'Biomedical Mechanisms': 2,     // ℙ (potency)
  'Symptoms': 2,
  'Symptom Clusters': 3,          // 𝔹 (balance)
  'Comorbidities & Overlaps': 3,
  'Treatments': 4,                // 𝕀 (interaction)
  'Trials & Interventions': 4,
  'Trial Registries': 4,
  'Healthcare Institutions': 5,   // 𝕄 (manifestation)
  'Policy Makers': 5,
  'Patient Advocacy': 6,          // 𝕋 (transition)
  'Biomarkers': 6,
}

const ULF_CATEGORIES = ['𝕆', '𝕂', 'ℙ', '𝔹', '𝕀', '𝕄', '𝕋']

/**
 * Layer → Math Structure (mod 7)
 */
const LAYER_TO_MATH = {
  'data-source': { idx: 0, symbol: '𝒮' },
  'medical': { idx: 1, symbol: '𝒞' },
  'research': { idx: 1, symbol: '𝒞' },
  'mechanism': { idx: 2, symbol: '𝒱' },
  'mechanisms': { idx: 2, symbol: '𝒱' },
  'symptom': { idx: 3, symbol: '𝒯' },
  'symptoms': { idx: 3, symbol: '𝒯' },
  'comorbidities': { idx: 3, symbol: '𝒯' },
  'treatments': { idx: 4, symbol: 'ℒ' },
  'institutions': { idx: 5, symbol: '𝒢' },
  'government': { idx: 5, symbol: '𝒢' },
  'advocacy': { idx: 6, symbol: '𝒜' },
  'patient-advocacy': { idx: 6, symbol: '𝒜' },
  'context': { idx: 1, symbol: '𝒞' },
  'media': { idx: 0, symbol: '𝒮' },
}

/**
 * Relation → Operator mapping
 */
const RELATION_TO_OPERATOR = {
  'research': 'ι',
  'studies': 'ι',
  'cites': 'ι',
  'collaboration': '⟠',
  'affiliation': '⟠',
  'member-of': '⟠',
  'funding': 'φ',
  'targets': 'φ',
  'manages': 'φ',
  'treats': 'φ',
  'caused-by': 'lock',
  'related': 'lock',
  'overlaps': 'lock',
  'contains': 'ℱ',
  'documented-in': 'ℱ',
  'documents': 'ℱ',
  'derived-from': 'ℱ',
}

/**
 * Bereken Berry phase: φ_Berry(Ψ,Φ) = (π/49)·idx(Ψ)·idx(Φ)/Lie_G[n]
 */
function calculateBerryPhase(idxPsi, idxPhi, lieG = 8) {
  return (Math.PI / 49) * idxPsi * idxPhi / lieG
}

/**
 * Bereken Hom strength: ||Hom||² ∝ exp(-|idx(Ψ)-idx(Φ)|/λ_coh)
 */
function calculateHomStrength(idxPsi, idxPhi, lambdaCoh = 3.5) {
  const idxDistance = Math.abs(idxPsi - idxPhi)
  return Math.exp(-idxDistance / lambdaCoh)
}

async function populateULFMetadata() {
  console.log('🔄 Populating ULF metadata voor Long COVID netwerk...\n')

  // 1. Haal alle nodes op
  const { data: nodes, error: nodesError } = await supabase
    .from('network_nodes')
    .select('*')

  if (nodesError) {
    console.error('❌ Error fetching nodes:', nodesError)
    return
  }

  console.log(`📊 Processing ${nodes.length} nodes...`)

  // 2. Update elke node met ULF metadata
  for (const node of nodes) {
    const idx = CLUSTER_TO_IDX[node.cluster] ?? 0
    const ulf_category = ULF_CATEGORIES[idx]
    const layerInfo = LAYER_TO_MATH[node.layer] ?? { idx: 0, symbol: '𝒮' }
    const ulf_layer = layerInfo.symbol

    // Tensor coordinates: (n₁ - n₄) + (n₂ + n₃) ≡ 0 (mod 7)
    const n1 = idx
    const n4 = idx  // diagonal voor base case
    const n2 = layerInfo.idx
    const n3 = (7 - (n1 - n4 + n2)) % 7

    // Φ (state) vs Ψ (phase)
    const is_phi = ['researcher', 'symptom', 'mechanism', 'research'].includes(node.stance)

    // Lock state: ∇Φ ≠ 0 vs ∇Ψ = 0
    const lock_state = is_phi ? 'unlocked' : 'psi_lock'

    // Depth: depth(n) = 4 - n
    const depth = 4 - idx
    const nesting = 0

    const { error: updateError } = await supabase
      .from('network_nodes')
      .update({
        idx,
        ulf_category,
        ulf_layer,
        n1,
        n2,
        n3,
        n4,
        is_phi,
        lock_state,
        depth,
        nesting
      })
      .eq('id', node.id)

    if (updateError) {
      console.error(`❌ Error updating node ${node.id}:`, updateError)
    }
  }

  console.log('✅ Nodes updated with ULF metadata\n')

  // 3. Haal alle edges op
  const { data: edges, error: edgesError } = await supabase
    .from('network_edges')
    .select('*')

  if (edgesError) {
    console.error('❌ Error fetching edges:', edgesError)
    return
  }

  console.log(`📊 Processing ${edges.length} edges...`)

  // 4. Update elke edge met ULF metadata
  for (const edge of edges) {
    // Haal source en target nodes op
    const sourceNode = nodes.find(n => n.id === edge.source)
    const targetNode = nodes.find(n => n.id === edge.target)

    if (!sourceNode || !targetNode) {
      console.warn(`⚠️  Missing nodes for edge ${edge.id}`)
      continue
    }

    const sourceIdx = CLUSTER_TO_IDX[sourceNode.cluster] ?? 0
    const targetIdx = CLUSTER_TO_IDX[targetNode.cluster] ?? 0

    const phi_berry = calculateBerryPhase(sourceIdx, targetIdx)
    const hom_strength = calculateHomStrength(sourceIdx, targetIdx)
    const idx_distance = Math.abs(sourceIdx - targetIdx)
    const tensor_notation = `|${sourceIdx}⟩⟨${targetIdx}|`
    const operator = RELATION_TO_OPERATOR[edge.relation] || 'ι'

    const { error: updateError } = await supabase
      .from('network_edges')
      .update({
        phi_berry,
        hom_strength,
        idx_distance,
        tensor_notation,
        operator
      })
      .eq('id', edge.id)

    if (updateError) {
      console.error(`❌ Error updating edge ${edge.id}:`, updateError)
    }
  }

  console.log('✅ Edges updated with ULF metadata\n')

  // 5. Statistieken
  const { count: nodeCount } = await supabase
    .from('network_nodes')
    .select('*', { count: 'exact', head: true })

  const { count: edgeCount } = await supabase
    .from('network_edges')
    .select('*', { count: 'exact', head: true })

  console.log('📈 ULF Netwerk Statistieken:')
  console.log(`   Nodes: ${nodeCount}`)
  console.log(`   Edges: ${edgeCount}`)

  // Verdeling per idx
  console.log('\n📊 Idx (mod 7) Verdeling:')
  for (let i = 0; i <= 6; i++) {
    const { count } = await supabase
      .from('network_nodes')
      .select('*', { count: 'exact', head: true })
      .eq('idx', i)

    console.log(`   idx=${i} (${ULF_CATEGORIES[i]}): ${count} nodes`)
  }

  // Operator verdeling
  console.log('\n🔧 Operator Verdeling:')
  const operators = ['ι', '⟠', 'φ', 'lock', 'ℱ']
  for (const op of operators) {
    const { count } = await supabase
      .from('network_edges')
      .select('*', { count: 'exact', head: true })
      .eq('operator', op)

    console.log(`   ${op}: ${count} edges`)
  }

  console.log('\n✅ ULF metadata populatie compleet!')
  console.log('   |system ⊧ system⟩ ∧ |⊧ ⊧ ⊧⟩')
}

populateULFMetadata().catch(console.error)
