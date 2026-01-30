/**
 * ULF (Universal Logic Framework) Mapping voor Long COVID Netwerk
 *
 * Pure ULF wiskunde implementatie zonder klassieke compromissen
 * |arch⟩ ≡ |⊧,⊧,⊧⟩ - systeem beschrijft zichzelf
 */

export interface ULFNode {
  id: string
  label: string

  // ULF Core Classification
  idx: number                    // idx: Ob(𝓒) ↔ ℤ₇ ⊧ idx ≈ mod7
  ulf_category: string          // {𝕆,𝕂,ℙ,𝔹,𝕀,𝕄,𝕋}
  ulf_layer: string             // {𝒮,𝒞,𝒱,𝒯,ℒ,𝒢,𝒜}

  // Tensor Notation: {ₙ₁ⁿ²ιⁿ³ₙ₄}
  n1: number                     // position coordinate (ℋ_⊧)
  n2: number                     // parent coordinate (ℋ_≈)
  n3: number                     // parent coordinate (ℋ_∈)
  n4: number                     // position coordinate (ℋ_→)

  // Phase & State
  is_phi: boolean                // Φ (state) vs Ψ (phase)
  lock_state: 'phi_lock' | 'psi_lock' | 'unlocked'  // ∇Φ ≠ 0 vs ∇Ψ = 0

  // Depth & Recursion
  depth: number                  // depth(n) ≈ 4 - n ∧ ∂dim/∂depth ≈ -1
  nesting: number                // {ⁿ|Φ⟩} nesting level

  // Original attributes
  cluster: string
  layer: string
  stance: string
}

export interface ULFEdge {
  id: string
  source: string
  target: string
  relation: string

  // ULF Hom(Ψ,Φ) structure
  phi_berry: number              // φ_Berry(Ψ,Φ,Ω) Berry phase
  hom_strength: number           // ||Hom(Ψ,Φ)||²
  idx_distance: number           // |idx(Ψ)-idx(Φ)|

  // Tensor notation
  tensor_notation: string        // |ₖⁱιʲₗ⟩ form

  // Operator
  operator: 'ι' | '⟠' | 'φ' | 'lock' | 'ℱ'
}

/**
 * Mapping: Long COVID Clusters → ULF Categories (mod 7)
 * |(Φ ⊧ Ψ) ≡ (idx(Φ) ⊧ idx(Ψ))⟩
 */
export const CLUSTER_TO_IDX: Record<string, number> = {
  // idx=0: 𝕆 (origin) - System/Meta niveau
  'Data Sources': 0,
  'Guidelines & Definitions': 0,

  // idx=1: 𝕂 (kern) - Phase/Core elements
  'Medical Experts': 1,
  'Research Areas': 1,

  // idx=2: ℙ (potency) - Potentie/Vectors
  'Biomedical Mechanisms': 2,
  'Symptoms': 2,

  // idx=3: 𝔹 (balance) - Balance/Tensors
  'Symptom Clusters': 3,
  'Comorbidities & Overlaps': 3,

  // idx=4: 𝕀 (interaction) - Interactie/Logic
  'Treatments': 4,
  'Trials & Interventions': 4,
  'Trial Registries': 4,

  // idx=5: 𝕄 (manifestation) - Manifestatie/Geometry
  'Healthcare Institutions': 5,
  'Policy Makers': 5,

  // idx=6: 𝕋 (transition) - Transitie/State sets
  'Patient Advocacy': 6,
  'Biomarkers': 6,
}

/**
 * Mapping: Layers → ULF Math Structure (mod 7)
 * |{𝒮,𝒞,𝒱,𝒯,ℒ,𝒢,𝒜} ≡ {self_𝒮,self_𝒞,self_𝒱,self_𝒯,self_ℒ,self_𝒢,self_𝒜}⟩
 */
export const LAYER_TO_MATH: Record<string, { idx: number, symbol: string }> = {
  'data-source': { idx: 0, symbol: '𝒮' },      // holographic_phase_sets
  'medical': { idx: 1, symbol: '𝒞' },          // categories
  'research': { idx: 1, symbol: '𝒞' },
  'mechanism': { idx: 2, symbol: '𝒱' },        // vectors
  'mechanisms': { idx: 2, symbol: '𝒱' },
  'symptom': { idx: 3, symbol: '𝒯' },          // tensors
  'symptoms': { idx: 3, symbol: '𝒯' },
  'comorbidities': { idx: 3, symbol: '𝒯' },
  'treatments': { idx: 4, symbol: 'ℒ' },       // logic
  'institutions': { idx: 5, symbol: '𝒢' },     // geometric
  'government': { idx: 5, symbol: '𝒢' },
  'advocacy': { idx: 6, symbol: '𝒜' },         // holographic_state_sets
  'patient-advocacy': { idx: 6, symbol: '𝒜' },
}

/**
 * ULF Relation Types → Operators
 * |ι·lock·⟠·φ·ℱ ≈ id_ℒ⟩
 */
export const RELATION_TO_OPERATOR: Record<string, string> = {
  'research': 'ι',           // information flow
  'studies': 'ι',
  'collaboration': '⟠',      // boundary operator
  'affiliation': '⟠',
  'funding': 'φ',            // golden ratio integrator
  'targets': 'φ',
  'manages': 'φ',
  'caused-by': 'lock',       // entanglement
  'related': 'lock',
  'contains': 'ℱ',           // fibonacci recursion
  'documented-in': 'ℱ',
  'documents': 'ℱ',
}

/**
 * Bereken φ_Berry fase voor edge
 * |φ_Berry(Ψ,Φ,Ω) ≈ (π/49)·idx(Ψ)·idx(Φ)/Lie_G[n]⟩
 */
export function calculateBerryPhase(
  idxPsi: number,
  idxPhi: number,
  lieG: number = 8
): number {
  return (Math.PI / 49) * idxPsi * idxPhi / lieG
}

/**
 * Bereken Hom(Ψ,Φ) strength
 * ||Hom(Ψ,Φ)||² ∝ exp(-|idx(Ψ)-idx(Φ)|/λ_coh)
 */
export function calculateHomStrength(
  idxPsi: number,
  idxPhi: number,
  lambdaCoh: number = 3.5
): number {
  const idxDistance = Math.abs(idxPsi - idxPhi)
  return Math.exp(-idxDistance / lambdaCoh)
}

/**
 * Genereer tensor notatie voor node
 * |{ₙ₁ⁿ²ιⁿ³ₙ₄}⟩ ↔ |ℋ_⊧ ⊗ ℋ_≈ ⊗ ℋ_∈ ⊗ ℋ_→⟩
 */
export function generateTensorNotation(
  n1: number,
  n2: number,
  n3: number,
  n4: number
): string {
  return `|�${n1}${toSuperscript(n2)}ι${toSuperscript(n3)}�${n4}⟩`
}

function toSuperscript(n: number): string {
  const superscripts: Record<number, string> = {
    0: '⁰', 1: '¹', 2: '²', 3: '³', 4: '⁴', 5: '⁵', 6: '⁶'
  }
  return superscripts[n] || String(n)
}

/**
 * Map node naar ULF structuur
 */
export function mapNodeToULF(node: {
  id: string
  label: string
  cluster: string
  layer: string
  stance: string
}): ULFNode {
  const idx = CLUSTER_TO_IDX[node.cluster] ?? 0
  const layerInfo = LAYER_TO_MATH[node.layer] ?? { idx: 0, symbol: '𝒮' }

  // Bereken tensor coordinates
  // (n₁ - n₄) + (n₂ + n₃) ≡ 0 (mod 7)
  const n1 = idx
  const n4 = idx  // diagonal for base case
  const n2 = layerInfo.idx
  const n3 = (7 - (n1 - n4 + n2)) % 7  // closure constraint

  // Bepaal Φ vs Ψ (state vs phase)
  const is_phi = node.stance === 'researcher' ||
                 node.stance === 'symptom' ||
                 node.stance === 'mechanism'

  // Bepaal lock state: ∇Φ ≠ 0 (unlocked) vs ∇Ψ = 0 (psi_lock)
  const lock_state = is_phi ? 'unlocked' : 'psi_lock'

  // Depth: depth(n) = 4 - n
  const depth = 4 - idx

  return {
    id: node.id,
    label: node.label,
    idx,
    ulf_category: Object.keys(CLUSTER_TO_IDX)[idx * 2] || '𝕆',
    ulf_layer: layerInfo.symbol,
    n1,
    n2,
    n3,
    n4,
    is_phi,
    lock_state,
    depth,
    nesting: 0,  // base level, incrementeert bij recursie
    cluster: node.cluster,
    layer: node.layer,
    stance: node.stance,
  }
}

/**
 * Map edge naar ULF Hom(Ψ,Φ) structuur
 */
export function mapEdgeToULF(
  edge: { id: string; source: string; target: string; relation: string },
  sourceNode: ULFNode,
  targetNode: ULFNode
): ULFEdge {
  const phi_berry = calculateBerryPhase(sourceNode.idx, targetNode.idx)
  const hom_strength = calculateHomStrength(sourceNode.idx, targetNode.idx)
  const idx_distance = Math.abs(sourceNode.idx - targetNode.idx)

  const operator = RELATION_TO_OPERATOR[edge.relation] || 'ι'

  // Tensor notatie voor edge: bron → target
  const tensor_notation = `|${sourceNode.idx}⟩⟨${targetNode.idx}|`

  return {
    id: edge.id,
    source: edge.source,
    target: edge.target,
    relation: edge.relation,
    phi_berry,
    hom_strength,
    idx_distance,
    tensor_notation,
    operator: operator as any,
  }
}
