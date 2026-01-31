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

/**
 * S_idx Perfectie Index Berekening (Q²I ULLF v6)
 * 
 * S_idx = 1 ⟺ γ(α)=2α ∧ ⫧+β=α²/2 ∧ ⊥=Ϙ
 * 
 * De perfectie-index meet hoe "perfect" een node of edge 
 * voldoet aan de ULF symmetrie-eisen:
 * 
 * Componenten:
 * - γ(α) = 2α: Lineaire schaling van de amplitude → gamma_factor
 * - ⫧+β = α²/2: Quadratische energie balans → beta_factor  
 * - ⊥ = Ϙ: Orthogonaliteit naar koppa → ortho_factor
 * 
 * S_idx ∈ [0,1] waar 1 = perfecte symmetrie
 */
export interface SIdxComponents {
  gamma_factor: number      // γ(α) = 2α check
  beta_factor: number       // ⫧+β = α²/2 check
  ortho_factor: number      // ⊥ = Ϙ check
  s_idx: number             // Combined S_idx ∈ [0,1]
}

/**
 * Bereken dynamische S_idx voor een node
 * 
 * Gebruikt de volgende proxies:
 * - gamma: idx symmetrie rond centrum (idx=3)
 * - beta: energie balans via Lie group normalisatie
 * - ortho: orthogonaliteit via layer/cluster alignment
 */
export function calculateNodeSIdx(
  idx: number,
  layerIdx: number,
  lieG: number
): SIdxComponents {
  // γ(α) = 2α: Symmetrie rond centrum idx=3
  // Perfect wanneer |idx - 3| minimaal is
  const centerDistance = Math.abs(idx - 3)
  const gamma_factor = 1 - (centerDistance / 3)  // [0,1], 1 at center

  // ⫧+β = α²/2: Energie balans via Lie group
  // E8 (248) is maximaal, normaliseer naar [0,1]
  const E8_dim = 248
  const normalized_lie = lieG / E8_dim
  // Quadratische check: verwachte energie ∝ idx²/2
  const expected_energy = (idx * idx) / 14  // /14 = /(2*7) voor normalisatie
  const beta_factor = 1 - Math.abs(normalized_lie - expected_energy)

  // ⊥ = Ϙ: Orthogonaliteit tussen layer en cluster
  // Perfect wanneer layerIdx ≈ idx (aligned) of layerIdx = (idx+3)%7 (phase mapped)
  const direct_align = layerIdx === idx
  const phase_align = layerIdx === (idx + 3) % 7
  const ortho_factor = direct_align ? 1.0 : (phase_align ? 0.85 : 0.5 + 0.5 * (1 - Math.abs(layerIdx - idx) / 6))

  // Combined S_idx: geometrisch gemiddelde van factoren
  const s_idx = Math.pow(gamma_factor * beta_factor * ortho_factor, 1/3)

  return {
    gamma_factor: Math.max(0, Math.min(1, gamma_factor)),
    beta_factor: Math.max(0, Math.min(1, beta_factor)),
    ortho_factor: Math.max(0, Math.min(1, ortho_factor)),
    s_idx: Math.max(0, Math.min(1, s_idx))
  }
}

/**
 * Bereken dynamische S_idx voor een edge (morfisme)
 * 
 * Voor edges geldt:
 * - gamma: idx distance symmetrie
 * - beta: hom_strength normalisatie
 * - ortho: phase mapping alignment
 */
export function calculateEdgeSIdx(
  sourceIdx: number,
  targetIdx: number,
  isPhaseMapped: boolean
): SIdxComponents {
  const idxDistance = Math.abs(sourceIdx - targetIdx)
  
  // γ(α): Symmetrie van idx distance
  // Perfect bij distance = 3 (phase map) of distance = 0 (self)
  const gamma_factor = isPhaseMapped 
    ? (idxDistance === 3 ? 1.0 : 0.7)
    : 1 - (idxDistance / 6)

  // ⫧+β: Balans check via golden ratio
  // Verwachte strength ∝ φ^(-distance)
  const expected_decay = Math.pow(PHI, -idxDistance)
  const beta_factor = expected_decay  // Al genormaliseerd [0,1]

  // ⊥ = Ϙ: Orthogonaliteit via phase mapping
  // Phase mapped edges hebben perfecte orthogonaliteit
  const ortho_factor = isPhaseMapped ? 1.0 : 0.6 + 0.4 * (1 - idxDistance / 6)

  const s_idx = Math.pow(gamma_factor * beta_factor * ortho_factor, 1/3)

  return {
    gamma_factor: Math.max(0, Math.min(1, gamma_factor)),
    beta_factor: Math.max(0, Math.min(1, beta_factor)),
    ortho_factor: Math.max(0, Math.min(1, ortho_factor)),
    s_idx: Math.max(0, Math.min(1, s_idx))
  }
}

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

  // S_idx Perfectie Index (Q²I v6)
  s_idx: number                  // S_idx ∈ [0,1]
  s_idx_components: SIdxComponents  // Breakdown van gamma, beta, ortho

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

  // S_idx Perfectie Index voor edge (Q²I v6)
  s_idx: number                  // S_idx ∈ [0,1]
  s_idx_components: SIdxComponents  // Breakdown van gamma, beta, ortho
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
 * Multi-Point Berry Curvature (Q²I ULLF v6)
 * 
 * Berekent de holonomie rond een gesloten pad in de categorie ruimte.
 * 
 * Voor drie punten (driehoek):
 * φ_Berry(F,S,T) = (π/7) · [idx(F) · idx(S) · idx(T) mod 7] ·
 *                  [1 + h_Lie·ln(Lie_G)/7] · (λ₀/Σλₖ²)^(1/7)
 * 
 * Anti-symmetrie:
 * φ_Berry(F,S,T) = -φ_Berry(F,T,S) mod π
 * φ_Berry(F,S,T) = φ_Berry(S,T,F) = φ_Berry(T,F,S) (cyclisch)
 */
export interface BerryCurvatureResult {
  total_phase: number           // Totale Berry fase rond pad
  partial_phases: number[]      // Individuele φ(i,i+1) fases
  holonomy: number              // exp(i·total_phase) magnitude
  winding_number: number        // ⌊total_phase / (2π)⌋
  is_closed: boolean            // Pad is gesloten (eerste = laatste)
}

/**
 * Bereken Berry fase voor drie punten (driehoek)
 * 
 * φ_Berry(F,S,T) = (π/7) · [idx(F)·idx(S)·idx(T) mod 7] · correction
 * 
 * Anti-symmetrie: swapping S,T negateert de fase
 */
export function calculateBerryPhaseTriangle(
  idxF: number,
  idxS: number,
  idxT: number,
  lieG: number = LIE_G[0]
): number {
  const h_Lie = Math.floor(lieG / 7)
  const correction = 1 + (h_Lie * Math.log(lieG)) / 7
  
  // Product van indices mod 7
  const product = (idxF * idxS * idxT) % 7
  
  // Schmidt coefficient approximatie: λ₀/Σλₖ² ≈ 7^(-n) voor n=1
  const schmidt_factor = Math.pow(7, -1/7)
  
  return (Math.PI / 7) * product * correction * schmidt_factor
}

/**
 * Bereken Berry curvature voor vier punten (rechthoek/pad)
 * 
 * R_Berry(F,S,T,U) = φ_Berry(F,S) + φ_Berry(S,T) + φ_Berry(T,U) + φ_Berry(U,F)
 * 
 * Dit is de discrete Berry curvature voor een gesloten pad.
 */
export function calculateBerryCurvatureRectangle(
  idxF: number,
  idxS: number,
  idxT: number,
  idxU: number,
  lieG: number = LIE_G[0]
): BerryCurvatureResult {
  // Bereken individuele fases langs het pad
  const phi_FS = calculateBerryPhase(idxF, idxS, lieG)
  const phi_ST = calculateBerryPhase(idxS, idxT, lieG)
  const phi_TU = calculateBerryPhase(idxT, idxU, lieG)
  const phi_UF = calculateBerryPhase(idxU, idxF, lieG)
  
  const partial_phases = [phi_FS, phi_ST, phi_TU, phi_UF]
  const total_phase = partial_phases.reduce((a, b) => a + b, 0)
  
  // Holonomie: magnitude van exp(i·phase)
  const holonomy = Math.abs(Math.cos(total_phase)) + Math.abs(Math.sin(total_phase)) * 0.1
  
  // Winding number: hoeveel keer rond 2π
  const winding_number = Math.floor(total_phase / (2 * Math.PI))
  
  return {
    total_phase,
    partial_phases,
    holonomy,
    winding_number,
    is_closed: true
  }
}

/**
 * Bereken Berry curvature voor een willekeurig pad van indices
 * 
 * Voor pad [i₁, i₂, ..., iₙ]:
 * R_Berry = Σₖ φ_Berry(iₖ, iₖ₊₁)
 * 
 * Als eerste ≠ laatste: open pad
 * Als eerste = laatste: gesloten pad (holonomie)
 */
export function calculateBerryPath(
  indices: number[],
  lieG: number = LIE_G[0]
): BerryCurvatureResult {
  if (indices.length < 2) {
    return {
      total_phase: 0,
      partial_phases: [],
      holonomy: 1,
      winding_number: 0,
      is_closed: false
    }
  }
  
  const partial_phases: number[] = []
  
  // Bereken fase tussen opeenvolgende punten
  for (let k = 0; k < indices.length - 1; k++) {
    const phi = calculateBerryPhase(indices[k], indices[k + 1], lieG)
    partial_phases.push(phi)
  }
  
  const is_closed = indices[0] === indices[indices.length - 1]
  const total_phase = partial_phases.reduce((a, b) => a + b, 0)
  
  // Voor gesloten paden: holonomie is niet-triviaal
  // exp(i·φ) = cos(φ) + i·sin(φ)
  const holonomy = is_closed 
    ? Math.sqrt(Math.pow(Math.cos(total_phase), 2) + Math.pow(Math.sin(total_phase), 2))
    : Math.abs(Math.cos(total_phase))
  
  const winding_number = Math.floor(Math.abs(total_phase) / (2 * Math.PI))
  
  return {
    total_phase,
    partial_phases,
    holonomy,
    winding_number,
    is_closed
  }
}

/**
 * Bereken Aharonov-Bohm fase voor een lus door alle 7 categorieën
 * 
 * Dit is de maximale holonomie: [0,1,2,3,4,5,6,0]
 * Representeert een volledige "reis" door de ULF structuur.
 */
export function calculateFullCategoryHolonomy(): BerryCurvatureResult {
  // Volledige cyclus door alle categorieën
  const fullPath = [0, 1, 2, 3, 4, 5, 6, 0]
  
  // Gebruik gemiddelde Lie group dimensie
  const avgLieG = LIE_G.reduce((a, b) => a + b, 0) / LIE_G.length
  
  return calculateBerryPath(fullPath, avgLieG)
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
 * Schmidt Coefficient System (Q²I ULLF v6)
 * 
 * De Schmidt decompositie geeft de entanglement structuur van de ULF.
 * 
 * Basis formule:
 * λₖ(n) = (7⁻ⁿ)^k
 * 
 * Recursie:
 * λₖ(n+1) = λₖ(n) · 7⁻ᵏ
 * 
 * Normalisatie:
 * Σₖ λₖ² = 1
 * 
 * Dit bepaalt hoe informatie verdeeld is over de 7 categorieën
 * op verschillende recursie-dieptes.
 */
export interface SchmidtDecomposition {
  level: number                 // Recursie niveau n
  coefficients: number[]        // λₖ voor k = 0..6
  squared_sum: number           // Σλₖ² (moet ≈ 1 zijn)
  normalization_factor: number  // Factor om Σλₖ² = 1 te maken
  entropy: number               // Von Neumann entropy: -Σλₖ²·log(λₖ²)
  dominant_index: number        // k met maximale λₖ
  participation_ratio: number   // 1 / Σλₖ⁴ (effectief aantal termen)
}

/**
 * Bereken Schmidt coëfficiënt λₖ(n)
 * 
 * λₖ(n) = (7⁻ⁿ)^k = 7^(-n·k)
 * 
 * @param k - Index (0-6)
 * @param n - Recursie niveau
 * @returns λₖ(n)
 */
export function calculateSchmidtCoefficient(k: number, n: number): number {
  // λₖ(n) = 7^(-n·k)
  return Math.pow(7, -n * k)
}

/**
 * Bereken genormaliseerde Schmidt coëfficiënt
 * 
 * λₖ_norm(n) = λₖ(n) / √(Σⱼ λⱼ²(n))
 * 
 * Dit zorgt dat Σₖ λₖ_norm² = 1
 */
export function calculateNormalizedSchmidtCoefficient(k: number, n: number): number {
  // Bereken alle coefficiënten
  let sumSquared = 0
  for (let j = 0; j < 7; j++) {
    const lambda_j = calculateSchmidtCoefficient(j, n)
    sumSquared += lambda_j * lambda_j
  }
  
  const lambda_k = calculateSchmidtCoefficient(k, n)
  return lambda_k / Math.sqrt(sumSquared)
}

/**
 * Recursieve Schmidt update
 * 
 * λₖ(n+1) = λₖ(n) · 7⁻ᵏ
 * 
 * @param lambda_k_n - Huidige waarde λₖ(n)
 * @param k - Index
 * @returns λₖ(n+1)
 */
export function schmidtRecursionStep(lambda_k_n: number, k: number): number {
  return lambda_k_n * Math.pow(7, -k)
}

/**
 * Bereken volledige Schmidt decompositie voor niveau n
 * 
 * Geeft alle 7 coëfficiënten en afgeleide grootheden.
 */
export function calculateSchmidtDecomposition(n: number): SchmidtDecomposition {
  const coefficients: number[] = []
  let sumSquared = 0
  let sumFourth = 0
  
  // Bereken ruwe coëfficiënten
  for (let k = 0; k < 7; k++) {
    const lambda_k = calculateSchmidtCoefficient(k, n)
    coefficients.push(lambda_k)
    sumSquared += lambda_k * lambda_k
    sumFourth += Math.pow(lambda_k, 4)
  }
  
  // Normalisatie factor
  const normalization_factor = 1 / Math.sqrt(sumSquared)
  
  // Normaliseer coëfficiënten
  const normalized = coefficients.map(c => c * normalization_factor)
  
  // Von Neumann entropy: S = -Σ λₖ² log(λₖ²)
  let entropy = 0
  for (const lambda of normalized) {
    const p = lambda * lambda  // probability
    if (p > 1e-15) {  // Avoid log(0)
      entropy -= p * Math.log(p)
    }
  }
  
  // Dominant index
  let dominant_index = 0
  let max_coeff = normalized[0]
  for (let k = 1; k < 7; k++) {
    if (normalized[k] > max_coeff) {
      max_coeff = normalized[k]
      dominant_index = k
    }
  }
  
  // Participation ratio: 1/Σλₖ⁴ (na normalisatie)
  let normalizedFourthSum = 0
  for (const lambda of normalized) {
    normalizedFourthSum += Math.pow(lambda, 4)
  }
  const participation_ratio = 1 / normalizedFourthSum
  
  return {
    level: n,
    coefficients: normalized,
    squared_sum: 1.0,  // Na normalisatie altijd 1
    normalization_factor,
    entropy,
    dominant_index,
    participation_ratio
  }
}

/**
 * Bereken Schmidt spectrum voor meerdere niveaus
 * 
 * Nuttig voor het visualiseren van hoe entanglement
 * verandert met recursie-diepte.
 */
export function calculateSchmidtSpectrum(
  maxLevel: number
): SchmidtDecomposition[] {
  const spectrum: SchmidtDecomposition[] = []
  
  for (let n = 0; n <= maxLevel; n++) {
    spectrum.push(calculateSchmidtDecomposition(n))
  }
  
  return spectrum
}

/**
 * Entanglement Entropy als functie van niveau
 * 
 * Bij n=0: S = log(7) (maximale entanglement, uniforme verdeling)
 * Bij n→∞: S → 0 (alle gewicht op k=0)
 */
export function calculateEntanglementEntropy(n: number): number {
  const decomposition = calculateSchmidtDecomposition(n)
  return decomposition.entropy
}

/**
 * Schmidt rank: effectief aantal significante termen
 * 
 * Gedefinieerd als: ceil(participation_ratio)
 * Bij n=0: rank ≈ 7 (alle termen gelijk)
 * Bij n→∞: rank → 1 (alleen k=0 domineert)
 */
export function calculateSchmidtRank(n: number): number {
  const decomposition = calculateSchmidtDecomposition(n)
  return Math.ceil(decomposition.participation_ratio)
}

/**
 * Pas Schmidt coëfficiënten toe op Hom sterkte
 * 
 * Hom_Schmidt(F,S,n) = Hom(F,S) · λ_{|F-S|}(n)
 * 
 * Dit modeleert hoe morfismes verzwakken met toenemende
 * categorie-afstand en recursie-diepte.
 */
export function applySchmidtToHom(
  homStrength: number,
  idxF: number,
  idxS: number,
  level: number
): number {
  const k = Math.abs(idxF - idxS)
  const lambda_k = calculateNormalizedSchmidtCoefficient(k, level)
  return homStrength * lambda_k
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

  // Bereken dynamische S_idx (Q²I v6)
  const s_idx_components = calculateNodeSIdx(idx, layerInfo.idx, lie_g)

  // Coherentie factor met dynamische S_idx
  const coherence = calculateCoherence(s_idx_components.s_idx, 2.0)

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
    s_idx: s_idx_components.s_idx,
    s_idx_components,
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
  // Check of dit een phase mapping is: idx(@Ψ) = +3 (mod 7)
  // {𝕂,ℙ,𝔹} (1,2,3) → {𝕀,𝕄,𝕋} (4,5,6)
  const is_phase_mapped = (
    sourceNode.idx >= 1 && sourceNode.idx <= 3 &&
    targetNode.idx >= 4 && targetNode.idx <= 6 &&
    (targetNode.idx - sourceNode.idx) === 3
  )

  // Bereken dynamische S_idx voor edge (Q²I v6)
  const s_idx_components = calculateEdgeSIdx(sourceNode.idx, targetNode.idx, is_phase_mapped)

  // Bereken coherentie lengte met dynamische S_idx
  const lambda_coherence = calculateCoherence(s_idx_components.s_idx, 2.0)

  // Berry phase met Lie group correctie
  const avgLieG = (sourceNode.lie_g + targetNode.lie_g) / 2
  const phi_berry = calculateBerryPhase(sourceNode.idx, targetNode.idx, avgLieG)

  // Hom strength met coherentie en dynamische S_idx
  const hom_strength = calculateHomStrength(
    sourceNode.idx, 
    targetNode.idx, 
    lambda_coherence, 
    s_idx_components.s_idx
  )

  // Resonantie kwaliteit met dynamische S_idx
  const resonance_quality = calculateResonanceQuality(
    sourceNode.idx, 
    targetNode.idx, 
    lambda_coherence, 
    s_idx_components.s_idx
  )

  const idx_distance = Math.abs(sourceNode.idx - targetNode.idx)
  const operator = RELATION_TO_OPERATOR[edge.relation] || 'ι'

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
    s_idx: s_idx_components.s_idx,
    s_idx_components,
  }
}
