/*
  # ULF (Universal Logic Framework) Metadata Toevoegen
  
  Pure ULF wiskunde implementatie: |arch⟩ ≡ |⊧,⊧,⊧⟩
  
  1. Network Nodes ULF Extensies
    - `idx` (integer) - idx: Ob(𝓒) ↔ ℤ₇ ⊧ idx ≈ mod7 ∈ {0,1,2,3,4,5,6}
    - `ulf_category` (text) - {𝕆,𝕂,ℙ,𝔹,𝕀,𝕄,𝕋} categorie mapping
    - `ulf_layer` (text) - {𝒮,𝒞,𝒱,𝒯,ℒ,𝒢,𝒜} layer mapping
    - `n1`, `n2`, `n3`, `n4` (integer) - Tensor coordinates {ₙ₁ⁿ²ιⁿ³ₙ₄}
    - `is_phi` (boolean) - Φ (state) = true vs Ψ (phase) = false
    - `lock_state` (text) - ∇Φ ≠ 0 (unlocked) vs ∇Ψ = 0 (psi_lock)
    - `depth` (integer) - depth(n) = 4 - n
    - `nesting` (integer) - {ⁿ|Φ⟩} recursion level
    
  2. Network Edges ULF Extensies
    - `phi_berry` (float) - φ_Berry(Ψ,Φ,Ω) Berry phase
    - `hom_strength` (float) - ||Hom(Ψ,Φ)||² strength
    - `idx_distance` (integer) - |idx(Ψ)-idx(Φ)| 
    - `tensor_notation` (text) - |Φⁱ⟩⟨Ψʲ| notatie
    - `operator` (text) - {ι,⟠,φ,lock,ℱ} operator type
    
  3. Constraints & Indices
    - idx moet in range [0,6] liggen (mod 7)
    - Tensor closure: (n₁ - n₄) + (n₂ + n₃) ≡ 0 (mod 7)
*/

-- Network Nodes: ULF metadata kolommen
DO $$ BEGIN
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'network_nodes' AND column_name = 'idx') THEN
    ALTER TABLE network_nodes ADD COLUMN idx integer DEFAULT 0 CHECK (idx >= 0 AND idx <= 6);
  END IF;
END $$;

DO $$ BEGIN
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'network_nodes' AND column_name = 'ulf_category') THEN
    ALTER TABLE network_nodes ADD COLUMN ulf_category text DEFAULT '𝕆';
  END IF;
END $$;

DO $$ BEGIN
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'network_nodes' AND column_name = 'ulf_layer') THEN
    ALTER TABLE network_nodes ADD COLUMN ulf_layer text DEFAULT '𝒮';
  END IF;
END $$;

DO $$ BEGIN
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'network_nodes' AND column_name = 'n1') THEN
    ALTER TABLE network_nodes ADD COLUMN n1 integer DEFAULT 0 CHECK (n1 >= 0 AND n1 <= 6);
  END IF;
END $$;

DO $$ BEGIN
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'network_nodes' AND column_name = 'n2') THEN
    ALTER TABLE network_nodes ADD COLUMN n2 integer DEFAULT 0 CHECK (n2 >= 0 AND n2 <= 6);
  END IF;
END $$;

DO $$ BEGIN
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'network_nodes' AND column_name = 'n3') THEN
    ALTER TABLE network_nodes ADD COLUMN n3 integer DEFAULT 0 CHECK (n3 >= 0 AND n3 <= 6);
  END IF;
END $$;

DO $$ BEGIN
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'network_nodes' AND column_name = 'n4') THEN
    ALTER TABLE network_nodes ADD COLUMN n4 integer DEFAULT 0 CHECK (n4 >= 0 AND n4 <= 6);
  END IF;
END $$;

DO $$ BEGIN
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'network_nodes' AND column_name = 'is_phi') THEN
    ALTER TABLE network_nodes ADD COLUMN is_phi boolean DEFAULT true;
  END IF;
END $$;

DO $$ BEGIN
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'network_nodes' AND column_name = 'lock_state') THEN
    ALTER TABLE network_nodes ADD COLUMN lock_state text DEFAULT 'unlocked' CHECK (lock_state IN ('phi_lock', 'psi_lock', 'unlocked'));
  END IF;
END $$;

DO $$ BEGIN
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'network_nodes' AND column_name = 'depth') THEN
    ALTER TABLE network_nodes ADD COLUMN depth integer DEFAULT 4;
  END IF;
END $$;

DO $$ BEGIN
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'network_nodes' AND column_name = 'nesting') THEN
    ALTER TABLE network_nodes ADD COLUMN nesting integer DEFAULT 0;
  END IF;
END $$;

-- Network Edges: ULF metadata kolommen
DO $$ BEGIN
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'network_edges' AND column_name = 'phi_berry') THEN
    ALTER TABLE network_edges ADD COLUMN phi_berry float DEFAULT 0.0;
  END IF;
END $$;

DO $$ BEGIN
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'network_edges' AND column_name = 'hom_strength') THEN
    ALTER TABLE network_edges ADD COLUMN hom_strength float DEFAULT 1.0;
  END IF;
END $$;

DO $$ BEGIN
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'network_edges' AND column_name = 'idx_distance') THEN
    ALTER TABLE network_edges ADD COLUMN idx_distance integer DEFAULT 0;
  END IF;
END $$;

DO $$ BEGIN
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'network_edges' AND column_name = 'tensor_notation') THEN
    ALTER TABLE network_edges ADD COLUMN tensor_notation text DEFAULT '|0⟩⟨0|';
  END IF;
END $$;

DO $$ BEGIN
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'network_edges' AND column_name = 'operator') THEN
    ALTER TABLE network_edges ADD COLUMN operator text DEFAULT 'ι' CHECK (operator IN ('ι', '⟠', 'φ', 'lock', 'ℱ'));
  END IF;
END $$;

-- Index voor snelle idx lookups (mod 7 operations)
CREATE INDEX IF NOT EXISTS idx_network_nodes_idx ON network_nodes(idx);
CREATE INDEX IF NOT EXISTS idx_network_nodes_ulf_category ON network_nodes(ulf_category);
CREATE INDEX IF NOT EXISTS idx_network_edges_operator ON network_edges(operator);
