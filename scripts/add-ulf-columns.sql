-- ULF (Universal Logic Framework) Database Schema Extension
-- Q²I ULLF v6 compliant metadata for network_nodes and network_edges

-- ============================================
-- NETWORK_NODES: Add ULF metadata columns
-- ============================================

-- Core ULF Category properties
ALTER TABLE network_nodes ADD COLUMN IF NOT EXISTS idx INTEGER;
ALTER TABLE network_nodes ADD COLUMN IF NOT EXISTS ulf_category TEXT;
ALTER TABLE network_nodes ADD COLUMN IF NOT EXISTS ulf_layer TEXT;

-- Tensor coordinates |n₁, n₂, n₃, n₄⟩
ALTER TABLE network_nodes ADD COLUMN IF NOT EXISTS n1 INTEGER DEFAULT 0;
ALTER TABLE network_nodes ADD COLUMN IF NOT EXISTS n2 INTEGER DEFAULT 0;
ALTER TABLE network_nodes ADD COLUMN IF NOT EXISTS n3 INTEGER DEFAULT 0;
ALTER TABLE network_nodes ADD COLUMN IF NOT EXISTS n4 INTEGER DEFAULT 0;

-- State properties
ALTER TABLE network_nodes ADD COLUMN IF NOT EXISTS is_phi BOOLEAN DEFAULT FALSE;
ALTER TABLE network_nodes ADD COLUMN IF NOT EXISTS lock_state TEXT DEFAULT 'unlocked';
ALTER TABLE network_nodes ADD COLUMN IF NOT EXISTS depth INTEGER DEFAULT 0;
ALTER TABLE network_nodes ADD COLUMN IF NOT EXISTS nesting INTEGER DEFAULT 0;

-- Lie group and coherence
ALTER TABLE network_nodes ADD COLUMN IF NOT EXISTS lie_g INTEGER;
ALTER TABLE network_nodes ADD COLUMN IF NOT EXISTS coherence DOUBLE PRECISION;

-- S_idx Perfectie Index (Q²I v6)
ALTER TABLE network_nodes ADD COLUMN IF NOT EXISTS s_idx DOUBLE PRECISION;
ALTER TABLE network_nodes ADD COLUMN IF NOT EXISTS s_idx_gamma DOUBLE PRECISION;
ALTER TABLE network_nodes ADD COLUMN IF NOT EXISTS s_idx_beta DOUBLE PRECISION;
ALTER TABLE network_nodes ADD COLUMN IF NOT EXISTS s_idx_ortho DOUBLE PRECISION;

-- ============================================
-- NETWORK_EDGES: Add ULF metadata columns
-- ============================================

-- Berry phase and Hom strength
ALTER TABLE network_edges ADD COLUMN IF NOT EXISTS phi_berry DOUBLE PRECISION;
ALTER TABLE network_edges ADD COLUMN IF NOT EXISTS hom_strength DOUBLE PRECISION;
ALTER TABLE network_edges ADD COLUMN IF NOT EXISTS idx_distance INTEGER;

-- Resonance and coherence
ALTER TABLE network_edges ADD COLUMN IF NOT EXISTS resonance_quality DOUBLE PRECISION;
ALTER TABLE network_edges ADD COLUMN IF NOT EXISTS lambda_coherence DOUBLE PRECISION;

-- Tensor notation and operators
ALTER TABLE network_edges ADD COLUMN IF NOT EXISTS tensor_notation TEXT;
ALTER TABLE network_edges ADD COLUMN IF NOT EXISTS operator TEXT;
ALTER TABLE network_edges ADD COLUMN IF NOT EXISTS is_phase_mapped BOOLEAN DEFAULT FALSE;

-- S_idx Perfectie Index for edges (Q²I v6)
ALTER TABLE network_edges ADD COLUMN IF NOT EXISTS s_idx DOUBLE PRECISION;
ALTER TABLE network_edges ADD COLUMN IF NOT EXISTS s_idx_gamma DOUBLE PRECISION;
ALTER TABLE network_edges ADD COLUMN IF NOT EXISTS s_idx_beta DOUBLE PRECISION;
ALTER TABLE network_edges ADD COLUMN IF NOT EXISTS s_idx_ortho DOUBLE PRECISION;

-- ============================================
-- INDEXES for ULF queries
-- ============================================

CREATE INDEX IF NOT EXISTS idx_nodes_ulf_category ON network_nodes(ulf_category);
CREATE INDEX IF NOT EXISTS idx_nodes_idx ON network_nodes(idx);
CREATE INDEX IF NOT EXISTS idx_nodes_is_phi ON network_nodes(is_phi);
CREATE INDEX IF NOT EXISTS idx_nodes_s_idx ON network_nodes(s_idx);

CREATE INDEX IF NOT EXISTS idx_edges_operator ON network_edges(operator);
CREATE INDEX IF NOT EXISTS idx_edges_is_phase_mapped ON network_edges(is_phase_mapped);
CREATE INDEX IF NOT EXISTS idx_edges_hom_strength ON network_edges(hom_strength);
CREATE INDEX IF NOT EXISTS idx_edges_s_idx ON network_edges(s_idx);

-- ============================================
-- COMMENTS for documentation
-- ============================================

COMMENT ON COLUMN network_nodes.idx IS 'ULF category index: 0=𝕆, 1=𝕂, 2=ℙ, 3=𝔹, 4=𝕀, 5=𝕄, 6=𝕋';
COMMENT ON COLUMN network_nodes.ulf_category IS 'ULF category symbol (𝕆,𝕂,ℙ,𝔹,𝕀,𝕄,𝕋)';
COMMENT ON COLUMN network_nodes.s_idx IS 'Perfectie Index S_idx ∈ [0,1] per Q²I v6';
COMMENT ON COLUMN network_nodes.lie_g IS 'Lie group dimension: [8,15,45,91,78,133,248]';
COMMENT ON COLUMN network_nodes.coherence IS 'λ_coherence = 7·tanh(S_idx·⌅/2)/(2-S_idx²)';

COMMENT ON COLUMN network_edges.phi_berry IS 'Berry phase φ_Berry(Ψ,Φ)';
COMMENT ON COLUMN network_edges.hom_strength IS 'Morfisme sterkte |F⟩⟨S|·e^(iφ)';
COMMENT ON COLUMN network_edges.is_phase_mapped IS '@Ψ phase mapping: idx+3 mod 7';
COMMENT ON COLUMN network_edges.tensor_notation IS 'Bra-ket notatie |Φⁱ⟩⟨Ψʲ|';
COMMENT ON COLUMN network_edges.s_idx IS 'Edge Perfectie Index S_idx ∈ [0,1]';
