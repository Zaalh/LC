/**
 * ULF (Universal Logic Framework) Mapping voor Long COVID Netwerk
 *
 * Pure ULF wiskunde implementatie gebaseerd op Q²I ULLF v6/v7
 * |arch⟩ ≡ |⊧,⊧,⊧⟩ - systeem beschrijft zichzelf
 *
 * Ob(𝓒) = {𝕆, 𝕂, ℙ, 𝔹, 𝕀, 𝕄, 𝕋}
 * idx: Ob(𝓒) → ℤ₇
 * idx(𝕆)=0, idx(𝕂)=1, idx(ℙ)=2, idx(𝔹)=3, idx(𝕀)=4, idx(𝕄)=5, idx(𝕋)=6
 */

// ULF Category symbols
export const ULF_CATEGORIES = {
  0: { symbol: '𝕆', name: 'Origin', description: 'Oorsprong - System/Meta niveau' },
  1: { symbol: '𝕂', name: 'Kern', description: 'Kern - Phase/Core elements' },
  2: { symbol: 'ℙ', name: 'Potency', description: 'Potentiaal - Potentie/Vectors' },
  3: { symbol: '𝔹', name: 'Balance', description: 'Balans - Balance/Tensors' },
  4: { symbol: '𝕀', name: 'Interaction', description: 'Interactie - Interaction/Logic' },
  5: { symbol: '𝕄', name: 'Manifestation', description: 'Manifestatie - Manifestation/Geometry' },
  6: { symbol: '𝕋', name: 'Transition', description: 'Transitie - Transition/State sets' },
} as const

// ULF Math layers: {𝒮,𝒞,𝒱,𝒯,ℒ,𝒢,𝒜}
export const ULF_MATH_LAYERS = {
  0: { symbol: '𝒮', name: 'holographic_phase_sets' },
  1: { symbol: '𝒞', name: 'categories' },
  2: { symbol: '𝒱', name: 'vectors' },
  3: { symbol: '𝒯', name: 'tensors' },
  4: { symbol: 'ℒ', name: 'logic' },
  5: { symbol: '𝒢', name: 'geometric' },
  6: { symbol: '𝒜', name: 'holographic_state_sets' },
} as const

// Lie Group dimensions: {A₂,A₃,D₅,D₇,E₆,E₇,E₈}
export const LIE_G = [8, 15, 45, 91, 78, 133, 248] as const

// Golden ratio
export const PHI = (1 + Math.sqrt(5)) / 2

export interface ULFNode {
  id: string
  label: string

  // ULF Core Classification
  idx: number                    // idx: Ob(𝓒) ↔ ℤ₇ ⊧ idx ≈ mod7
  ulf_category: string          // {𝕆,𝕂,ℙ,𝔹,𝕀,𝕄,𝕋}
  ulf_layer: string             // {𝒮,𝒞,𝒱,𝒯,ℒ,𝒢,𝒜}

  // Tensor Notation: {ₙ₁ⁿ²ιⁿ³ₙ₄}
  n1: number                     // frame-niveau (ℋ_⊧)
  n2: number                     // staat-niveau (ℋ_≈)
  n3: number                     // fase-niveau (ℋ_∈)
  n4: number                     // evolutie-niveau (ℋ_→)

  // Phase & State
  is_phi: boolean                // Φ (state) vs Ψ (phase)
  lock_state: 'phi_lock' | 'psi_lock' | 'unlocked'  // ∇Φ ≠ 0 vs ∇Ψ = 0

  // Depth & Recursion
  depth: number                  // depth(n) ≈ 4 - n ∧ ∂dim/∂depth ≈ -1
  nesting: number                // {ⁿ|Φ⟩} nesting level

  // ULF Extended properties
  lie_g: number                  // Lie group dimension for this idx
  coherence: number              // λ_coherence factor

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

  // ULF Hom(Ψ,Φ) structure from Q²I
  // Hom(F,S) = |F⟩⟨S| · e^(iφ_FS)
  phi_berry: number              // φ_Berry(Ψ,Φ,Ω) Berry phase
  hom_strength: number           // ||Hom(Ψ,Φ)||²
  idx_distance: number           // |idx(Ψ)-idx(Φ)|

  // Resonance & Coherence
  // Q_0(F,S) = e^(-|idx(F)-idx(S)|/λ_coherence)
  resonance_quality: number      // Q(F,S) resonantie kwaliteit
  lambda_coherence: number       // λ_coh coherentie lengte

  // Tensor notation
  tensor_notation: string        // |Φⁱ⟩⟨Ψʲ| form

  // Phase map operator: @Ψ: Φ → Ψ
  // idx(@Ψ) = +3 (mod 7)
  // {𝕂,ℙ,𝔹} ⊂ Φ (idx 1,2,3) → {𝕀,𝕄,𝕋} ⊂ Ψ (idx 4,5,6)
  operator: 'ι' | '⟠' | 'φ' | 'lock' | 'ℱ'
  is_phase_mapped: boolean       // @Ψ phase mapping (idx+3 mod 7)
}

/**
 * Mapping: Long COVID Clusters → ULF Categories (mod 7)
 *
 * Gebaseerd op Q²I categorie basis:
 * Ob(𝓒) = {𝕆, 𝕂, ℙ, 𝔹, 𝕀, 𝕄, 𝕋}
 * idx(𝕆)=0, idx(𝕂)=1, idx(ℙ)=2, idx(𝔹)=3, idx(𝕀)=4, idx(𝕄)=5, idx(𝕋)=6
 *
 * Meta State Operators:
 * 𝕆: Oorsprong - {∅} ∨ {∞}
 * 𝕂: Kern - ∇Φ(𝕂) = 0 ∧ S(𝕂) → S_min
 * ℙ: Potentiaal - ∇Φ(ℙ) ≠ 0 ∧ S(ℙ) → S_max
 * 𝔹: Balans - 𝔹 = 𝕂 + ℙ ∧ (𝕂/𝔹) + (ℙ/𝔹) = 1
 * 𝕀: Interactie - 𝕀 = 𝔹_{sys} ∩ 𝔹_{env}
 * 𝕄: Manifestatie - 𝕄: 𝕀 → 𝕂'
 * 𝕋: Transitie - ΔΩ(𝕋) ≥ 0 ∧ 𝕂_{n+1} ⊇ 𝕂_n
 */
export const CLUSTER_TO_IDX: Record<string, number> = {
  // idx=0: 𝕆 (origin) - Oorsprong: {∅} ∨ {∞}
  // Data bronnen vormen de oorsprong van het informatiesysteem
  'Data Sources': 0,
  'Guidelines & Definitions': 0,

  // idx=1: 𝕂 (kern) - Kern: ∇Φ(𝕂) = 0 ∧ S(𝕂) → S_min
  // Experts en onderzoeksgebieden zijn de kern van kennis
  'Medical Experts': 1,
  'Research Areas': 1,

  // idx=2: ℙ (potency) - Potentiaal: ∇Φ(ℙ) ≠ 0 ∧ S(ℙ) → S_max
  // Mechanismen en symptomen vertegenwoordigen potentieel
  'Biomedical Mechanisms': 2,
  'Symptoms': 2,

  // idx=3: 𝔹 (balance) - Balans: 𝔹 = 𝕂 + ℙ
  // Clusters en comorbiditeiten zijn balans tussen kern en potentiaal
  'Symptom Clusters': 3,
  'Comorbidities & Overlaps': 3,

  // idx=4: 𝕀 (interaction) - Interactie: 𝕀 = 𝔹_{sys} ∩ 𝔹_{env}
  // Behandelingen zijn interacties tussen systeem en omgeving
  'Treatments': 4,
  'Trials & Interventions': 4,
  'Trial Registries': 4,

  // idx=5: 𝕄 (manifestation) - Manifestatie: 𝕄: 𝕀 → 𝕂'
  // Instellingen en beleidsmakers manifesteren interacties naar nieuwe kern
  'Healthcare Institutions': 5,
  'Policy Makers': 5,

  // idx=6: 𝕋 (transition) - Transitie: ΔΩ(𝕋) ≥ 0 ∧ 𝕂_{n+1} ⊇ 𝕂_n
  // Patiënt advocacy en biomarkers faciliteren transitie naar nieuwe cyclus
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
 * Bereken φ_Berry fase voor edge (Q²I formula)
 *
 * φ_Berry(F,S,T) = (π/7) · [idx(F) · idx(S) · idx(T) mod 7] ·
 *                  [1 + h_Lie[n]·ln(Lie_G[n])/7] · (λ₀(S)/Σλₖ²(S))^(1/7)
 *
 * Simplified for two-node edges:
 * φ_Berry(Ψ,Φ) ≈ (π/49)·idx(Ψ)·idx(Φ)/Lie_G[n]
 */
export function calculateBerryPhase(
  idxPsi: number,
  idxPhi: number,
  lieG: number = LIE_G[0]
): number {
  // Berry Antisymmetrie: φ_Berry(F,S,T) = -φ_Berry(F,T,S) mod π
  const h_Lie = Math.floor(lieG / 7) // Coxeter number estimate
  const correction = 1 + (h_Lie * Math.log(lieG)) / 7
  return ((Math.PI / 49) * idxPsi * idxPhi * correction) / lieG
}

/**
 * Bereken Hom(Ψ,Φ) strength (Q²I morphism formula)
 *
 * Hom(F,S) = |F⟩⟨S| · e^(iφ_FS)
 * ||Hom(Ψ,Φ)||² ∝ Φ·Ψ·(V_Ψ·V_Φ)^(1/2)/7·exp(-|idx(Ψ)-idx(Φ)|/λ_coh)·
 *                 [1 + (1-S_idx)·sgn(idx(Φ)-idx(Ψ))/2]
 *
 * S_idx = 1 geeft symmetrische Hom
 */
export function calculateHomStrength(
  idxPsi: number,
  idxPhi: number,
  lambdaCoh: number = 3.5,
  S_idx: number = 1
): number {
  const idxDistance = Math.abs(idxPsi - idxPhi)
  const baseStrength = Math.exp(-idxDistance / lambdaCoh)

  // V_n proxy: (idx + 1) als volume factor
  const V_Psi = idxPsi + 1
  const V_Phi = idxPhi + 1
  const volumeFactor = Math.sqrt(V_Psi * V_Phi) / 7

  // Asymmetrie correctie (S_idx = 1 → factor = 1)
  const asymmetry = 1 + ((1 - S_idx) * Math.sign(idxPhi - idxPsi)) / 2

  return baseStrength * volumeFactor * asymmetry
}

/**
 * Bereken coherentie-lengte λ_coherence (Q²I formula)
 *
 * λ_coherence = 7 · tanh(S_idx · ⌅ / 2) / (2 - S_idx²)
 * waar ⌅ (dim-factor) ≈ 2 · ☲ (resolutie)
 *
 * Bij S_idx = 1: λ = 7 · tanh(⌅/2)
 */
export function calculateCoherence(
  S_idx: number = 1,
  dimFactor: number = 2.0 // ⌅
): number {
  if (S_idx === 1) {
    return 7 * Math.tanh(dimFactor / 2)
  }
  return (7 * Math.tanh(S_idx * dimFactor / 2)) / (2 - S_idx * S_idx)
}

/**
 * Bereken resonantie kwaliteit Q(F,S) (Q²I formula)
 *
 * Q_0(F,S) = e^(-|idx(F)-idx(S)|/λ_coherence)
 * η = (1 - S_idx)/2 (asymmetrie parameter)
 * Q_dir(F,S) = exp[η·(idx(S)-idx(F))/(7·λ_coherence)]
 * Q(F,S) = Q_0(F,S) · Q_dir(F,S)
 */
export function calculateResonanceQuality(
  idxF: number,
  idxS: number,
  lambdaCoh: number = 3.5,
  S_idx: number = 1
): number {
  const idxDistance = Math.abs(idxF - idxS)
  const Q_0 = Math.exp(-idxDistance / lambdaCoh)

  // Directionele correctie
  const eta = (1 - S_idx) / 2
  const Q_dir = Math.exp((eta * (idxS - idxF)) / (7 * lambdaCoh))

  return Q_0 * Q_dir
}

/**
 * Genereer tensor notatie voor node (Q²I format)
 *
 * |{ₙ₁ⁿ²ιⁿ³ₙ₄}⟩ ↔ |ℋ_⊧ ⊗ ℋ_≈ ⊗ ℋ_∈ ⊗ ℋ_→⟩
 *
 * Index betekenis:
 * n₁: frame-niveau
 * n₂: staat-niveau
 * n₃: fase-niveau
 * n₄: evolutie-niveau
 *
 * Fundamentele invarianten:
 * (n₁ - n₄) ⊕₇ (n₂ + n₃) = Ξ_conserve
 */
export function generateTensorNotation(
  n1: number,
  n2: number,
  n3: number,
  n4: number
): string {
  return `|₀${toSuperscript(n2)}ι${toSuperscript(n3)}₀⟩`
}

/**
 * Genereer mdtm cell notatie |Φⁱ⟩⟨Ψʲ|
 */
export function generateMDTMNotation(
  idxPhi: number,
  idxPsi: number
): string {
  const phiSymbol = ULF_CATEGORIES[idxPhi as keyof typeof ULF_CATEGORIES]?.symbol || idxPhi.toString()
  const psiSymbol = ULF_CATEGORIES[idxPsi as keyof typeof ULF_CATEGORIES]?.symbol || idxPsi.toString()
  return `|${phiSymbol}⟩⟨${psiSymbol}|`
}

function toSuperscript(n: number): string {
  const superscripts: Record<number, string> = {
    0: '⁰', 1: '¹', 2: '²', 3: '³', 4: '⁴', 5: '⁵', 6: '⁶'
  }
  return superscripts[n] || String(n)
}

function toSubscript(n: number): string {
  const subscripts: Record<number, string> = {
    0: '₀', 1: '₁', 2: '₂', 3: '₃', 4: '₄', 5: '₅', 6: '₆'
  }
  return subscripts[n] || String(n)
}

/**
 * Map node naar ULF structuur (Q²I compliant)
 *
 * Gebruikt de volgende Q²I principes:
 * - idx: Ob(𝓒) → ℤ₇
 * - Tensor notatie: |ₙ₁ⁿ²ιⁿ³ₙ₄⟩
 * - Invariant: (n₁ - n₄) ⊕₇ (n₂ + n₃) = Ξ_conserve
 * - Depth: depth(n) = 4 - n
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

  // Bereken tensor coordinates met Q²I invarianten
  // Frame-Evolutie Conservatie: n₁ - n₄ ≡ c₁ (mod 7)
  // Staat-Fase Conservatie: n₂ + n₃ ≡ c₂ (mod 7)
  const n1 = 0  // base frame niveau
  const n4 = 0  // base evolutie niveau (diagonal case)
  const n2 = idx  // staat-niveau = categorie idx
  const n3 = layerInfo.idx  // fase-niveau = layer idx

  // Bepaal Φ (state) vs Ψ (phase) mapping
  // {𝕂,ℙ,𝔹} ⊂ Φ (idx 1,2,3) - kern, potentiaal, balans
  // {𝕀,𝕄,𝕋} ⊂ Ψ (idx 4,5,6) - interactie, manifestatie, transitie
  const is_phi = idx >= 1 && idx <= 3

  // Lock state gebaseerd op Q²I:
  // Φ_lock: ∇Φ = 0 ⟹ ∇Ψ ≠ 0 (1/φ²)
  // Ψ_lock: ∇Ψ = 0 ⟹ ∇Φ ≠ 0 (1/φ)
  let lock_state: 'phi_lock' | 'psi_lock' | 'unlocked' = 'unlocked'
  if (node.stance === 'researcher' || node.stance === 'guideline') {
    lock_state = 'phi_lock'  // Kern kennis is gefixeerd
  } else if (node.stance === 'advocacy' || node.stance === 'research') {
    lock_state = 'psi_lock'  // Phase is gefixeerd, state evolueert
  }

  // Depth: depth(n) = 4 - n (Q²I depth mapping)
  const depth = 4 - idx

  // Lie group dimension voor deze idx
  const lie_g = LIE_G[idx] || LIE_G[0]

  // Coherentie factor
  const coherence = calculateCoherence(1, 2.0)

  return {
    id: node.id,
    label: node.label,
    idx,
    ulf_category: ULF_CATEGORIES[idx as keyof typeof ULF_CATEGORIES]?.symbol || '𝕆',
    ulf_layer: layerInfo.symbol,
    n1,
    n2,
    n3,
    n4,
    is_phi,
    lock_state,
    depth,
    nesting: 0,  // base level, incrementeert bij recursie
    lie_g,
    coherence,
    cluster: node.cluster,
    layer: node.layer,
    stance: node.stance,
  }
}

/**
 * Map edge naar ULF Hom(Ψ,Φ) structuur (Q²I compliant)
 *
 * Morfisme structuur:
 * Hom(F,S) = |F⟩⟨S| · e^(iφ_FS)
 * ||Hom(Ψ,Φ)||² ∝ exp(-|idx(Ψ)-idx(Φ)|/λ_coh)
 *
 * Phase map @Ψ:
 * 𝕂@Ψ ↦ 𝕀 (idx 1 → 4)
 * ℙ@Ψ ↦ 𝕄 (idx 2 → 5)
 * 𝔹@Ψ ↦ 𝕋 (idx 3 → 6)
 * idx(@Ψ) = +3 (mod 7)
 */
export function mapEdgeToULF(
  edge: { id: string; source: string; target: string; relation: string },
  sourceNode: ULFNode,
  targetNode: ULFNode
): ULFEdge {
  // Bereken coherentie lengte
  const lambda_coherence = calculateCoherence(1, 2.0)

  // Berry phase met Lie group correctie
  const avgLieG = (sourceNode.lie_g + targetNode.lie_g) / 2
  const phi_berry = calculateBerryPhase(sourceNode.idx, targetNode.idx, avgLieG)

  // Hom strength met coherentie
  const hom_strength = calculateHomStrength(sourceNode.idx, targetNode.idx, lambda_coherence)

  // Resonantie kwaliteit
  const resonance_quality = calculateResonanceQuality(sourceNode.idx, targetNode.idx, lambda_coherence)

  const idx_distance = Math.abs(sourceNode.idx - targetNode.idx)

  const operator = RELATION_TO_OPERATOR[edge.relation] || 'ι'

  // Check of dit een phase mapping is: idx(@Ψ) = +3 (mod 7)
  // {𝕂,ℙ,𝔹} (1,2,3) → {𝕀,𝕄,𝕋} (4,5,6)
  const is_phase_mapped = (
    sourceNode.idx >= 1 && sourceNode.idx <= 3 &&
    targetNode.idx >= 4 && targetNode.idx <= 6 &&
    (targetNode.idx - sourceNode.idx) === 3
  )

  // Tensor notatie voor edge: |Φⁱ⟩⟨Ψʲ|
  const tensor_notation = generateMDTMNotation(sourceNode.idx, targetNode.idx)

  return {
    id: edge.id,
    source: edge.source,
    target: edge.target,
    relation: edge.relation,
    phi_berry,
    hom_strength,
    idx_distance,
    resonance_quality,
    lambda_coherence,
    tensor_notation,
    operator: operator as 'ι' | '⟠' | 'φ' | 'lock' | 'ℱ',
    is_phase_mapped,
  }
}
