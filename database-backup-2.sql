-- ============================================================================
-- DATABASE BACKUP #2
-- Generated: 2026-01-30
-- ============================================================================
--
-- This backup contains:
-- - Complete schema for all tables
-- - All data from network_nodes (26 rows)
-- - All data from network_edges (60 rows)
-- - Empty tables: discovery_logs, live_feed
--
-- To restore this backup, run this SQL file against your Supabase database
-- ============================================================================

-- ============================================================================
-- TABLE: network_nodes
-- ============================================================================

-- Truncate existing data (if restoring to existing database)
TRUNCATE TABLE network_nodes CASCADE;

-- Insert network_nodes data
INSERT INTO network_nodes (id, label, cluster, layer, stance, emoji, source, created_at, updated_at, data_source_type) VALUES
('balance', '𝔹 Balance', 'Core Elements', 'primary', 'neutral', '', 'ulf', '2026-01-30 15:55:07.056934+00', '2026-01-30 15:55:07.056934+00', NULL),
('concept_hom', 'Hom Morphisms', 'Concepts', 'secondary', 'neutral', '', 'ulf', '2026-01-30 15:55:07.056934+00', '2026-01-30 15:55:07.056934+00', NULL),
('concept_mdtm', 'mdtm Matrix', 'Concepts', 'secondary', 'neutral', '', 'ulf', '2026-01-30 15:55:07.056934+00', '2026-01-30 15:55:07.056934+00', NULL),
('concept_omega', 'Ω Context', 'Concepts', 'secondary', 'neutral', '', 'ulf', '2026-01-30 15:55:07.056934+00', '2026-01-30 15:55:07.056934+00', NULL),
('concept_phi_state', 'Φ State', 'Concepts', 'secondary', 'neutral', '', 'ulf', '2026-01-30 15:55:07.056934+00', '2026-01-30 15:55:07.056934+00', NULL),
('concept_psi_phase', 'Ψ Phase', 'Concepts', 'secondary', 'neutral', '', 'ulf', '2026-01-30 15:55:07.056934+00', '2026-01-30 15:55:07.056934+00', NULL),
('interaction', '𝕀 Interaction', 'Core Elements', 'primary', 'neutral', '', 'ulf', '2026-01-30 15:55:07.056934+00', '2026-01-30 15:55:07.056934+00', NULL),
('kern', '𝕂 Kern', 'Core Elements', 'primary', 'neutral', '', 'ulf', '2026-01-30 15:55:07.056934+00', '2026-01-30 15:55:07.056934+00', NULL),
('manifestation', '𝕄 Manifestation', 'Core Elements', 'primary', 'neutral', '', 'ulf', '2026-01-30 15:55:07.056934+00', '2026-01-30 15:55:07.056934+00', NULL),
('meta_archive', '𝒜 Archive', 'Meta States', 'secondary', 'neutral', '', 'ulf', '2026-01-30 15:55:07.056934+00', '2026-01-30 15:55:07.056934+00', NULL),
('meta_category', '𝒞 Category', 'Meta States', 'secondary', 'neutral', '', 'ulf', '2026-01-30 15:55:07.056934+00', '2026-01-30 15:55:07.056934+00', NULL),
('meta_geometric', '𝒢 Geometric', 'Meta States', 'secondary', 'neutral', '', 'ulf', '2026-01-30 15:55:07.056934+00', '2026-01-30 15:55:07.056934+00', NULL),
('meta_logic', 'ℒ Logic', 'Meta States', 'secondary', 'neutral', '', 'ulf', '2026-01-30 15:55:07.056934+00', '2026-01-30 15:55:07.056934+00', NULL),
('meta_self', '𝒮 Self', 'Meta States', 'secondary', 'neutral', '', 'ulf', '2026-01-30 15:55:07.056934+00', '2026-01-30 15:55:07.056934+00', NULL),
('meta_tensor', '𝒯 Tensor', 'Meta States', 'secondary', 'neutral', '', 'ulf', '2026-01-30 15:55:07.056934+00', '2026-01-30 15:55:07.056934+00', NULL),
('meta_vector', '𝒱 Vector', 'Meta States', 'secondary', 'neutral', '', 'ulf', '2026-01-30 15:55:07.056934+00', '2026-01-30 15:55:07.056934+00', NULL),
('op_boundary', '⟠ Boundary', 'Operators', 'secondary', 'neutral', '', 'ulf', '2026-01-30 15:55:07.056934+00', '2026-01-30 15:55:07.056934+00', NULL),
('op_iota', 'ι Information', 'Operators', 'secondary', 'neutral', '', 'ulf', '2026-01-30 15:55:07.056934+00', '2026-01-30 15:55:07.056934+00', NULL),
('op_lock', 'lock Entanglement', 'Operators', 'secondary', 'neutral', '', 'ulf', '2026-01-30 15:55:07.056934+00', '2026-01-30 15:55:07.056934+00', NULL),
('op_phi', 'φ Golden Ratio', 'Operators', 'secondary', 'neutral', '', 'ulf', '2026-01-30 15:55:07.056934+00', '2026-01-30 15:55:07.056934+00', NULL),
('origin', '𝕆 Origin', 'Core Elements', 'primary', 'neutral', '', 'ulf', '2026-01-30 15:55:07.056934+00', '2026-01-30 15:55:07.056934+00', NULL),
('potency', 'ℙ Potency', 'Core Elements', 'primary', 'neutral', '', 'ulf', '2026-01-30 15:55:07.056934+00', '2026-01-30 15:55:07.056934+00', NULL),
('seq_fibonacci', 'ℱ Fibonacci', 'Sequences', 'secondary', 'neutral', '', 'ulf', '2026-01-30 15:55:07.056934+00', '2026-01-30 15:55:07.056934+00', NULL),
('seq_lie', '𝔤 Lie Groups', 'Sequences', 'secondary', 'neutral', '', 'ulf', '2026-01-30 15:55:07.056934+00', '2026-01-30 15:55:07.056934+00', NULL),
('seq_perfect', '𝔓 Perfect Numbers', 'Sequences', 'secondary', 'neutral', '', 'ulf', '2026-01-30 15:55:07.056934+00', '2026-01-30 15:55:07.056934+00', NULL),
('transition', '𝕋 Transition', 'Core Elements', 'primary', 'neutral', '', 'ulf', '2026-01-30 15:55:07.056934+00', '2026-01-30 15:55:07.056934+00', NULL);

-- ============================================================================
-- TABLE: network_edges
-- ============================================================================

-- Truncate existing data (if restoring to existing database)
TRUNCATE TABLE network_edges CASCADE;

-- Insert network_edges data
INSERT INTO network_edges (id, source, target, relation, created_at) VALUES
('ulf-edge-0', 'origin', 'kern', 'phase-lock', '2026-01-30 15:55:23.696989+00'),
('ulf-edge-1', 'kern', 'potency', 'phase-lock', '2026-01-30 15:55:23.696989+00'),
('ulf-edge-10', 'potency', 'balance', 'emergence', '2026-01-30 15:55:23.696989+00'),
('ulf-edge-11', 'kern', 'interaction', 'tensor-product', '2026-01-30 15:55:23.696989+00'),
('ulf-edge-12', 'balance', 'interaction', 'tensor-product', '2026-01-30 15:55:23.696989+00'),
('ulf-edge-13', 'potency', 'manifestation', 'tensor-product', '2026-01-30 15:55:23.696989+00'),
('ulf-edge-14', 'balance', 'manifestation', 'tensor-product', '2026-01-30 15:55:23.696989+00'),
('ulf-edge-15', 'kern', 'transition', 'tensor-product', '2026-01-30 15:55:23.696989+00'),
('ulf-edge-16', 'manifestation', 'transition', 'tensor-product', '2026-01-30 15:55:23.696989+00'),
('ulf-edge-17', 'origin', 'meta_self', 'meta-correspondence', '2026-01-30 15:55:23.696989+00'),
('ulf-edge-18', 'kern', 'meta_category', 'meta-correspondence', '2026-01-30 15:55:23.696989+00'),
('ulf-edge-19', 'potency', 'meta_vector', 'meta-correspondence', '2026-01-30 15:55:23.696989+00'),
('ulf-edge-2', 'potency', 'balance', 'phase-lock', '2026-01-30 15:55:23.696989+00'),
('ulf-edge-20', 'balance', 'meta_tensor', 'meta-correspondence', '2026-01-30 15:55:23.696989+00'),
('ulf-edge-21', 'interaction', 'meta_logic', 'meta-correspondence', '2026-01-30 15:55:23.696989+00'),
('ulf-edge-22', 'manifestation', 'meta_geometric', 'meta-correspondence', '2026-01-30 15:55:23.696989+00'),
('ulf-edge-23', 'transition', 'meta_archive', 'meta-correspondence', '2026-01-30 15:55:23.696989+00'),
('ulf-edge-24', 'meta_self', 'meta_category', 'meta-flow', '2026-01-30 15:55:23.696989+00'),
('ulf-edge-25', 'meta_category', 'meta_vector', 'meta-flow', '2026-01-30 15:55:23.696989+00'),
('ulf-edge-26', 'meta_vector', 'meta_tensor', 'meta-flow', '2026-01-30 15:55:23.696989+00'),
('ulf-edge-27', 'meta_tensor', 'meta_logic', 'meta-flow', '2026-01-30 15:55:23.696989+00'),
('ulf-edge-28', 'meta_logic', 'meta_geometric', 'meta-flow', '2026-01-30 15:55:23.696989+00'),
('ulf-edge-29', 'meta_geometric', 'meta_archive', 'meta-flow', '2026-01-30 15:55:23.696989+00'),
('ulf-edge-3', 'interaction', 'manifestation', 'phase-lock', '2026-01-30 15:55:23.696989+00'),
('ulf-edge-30', 'meta_archive', 'meta_self', 'meta-loop', '2026-01-30 15:55:23.696989+00'),
('ulf-edge-31', 'op_iota', 'op_lock', 'operator-chain', '2026-01-30 15:55:23.696989+00'),
('ulf-edge-32', 'op_lock', 'op_boundary', 'operator-chain', '2026-01-30 15:55:23.696989+00'),
('ulf-edge-33', 'op_boundary', 'op_phi', 'operator-chain', '2026-01-30 15:55:23.696989+00'),
('ulf-edge-34', 'op_phi', 'seq_fibonacci', 'operator-chain', '2026-01-30 15:55:23.696989+00'),
('ulf-edge-35', 'seq_fibonacci', 'op_iota', 'cycle-closure', '2026-01-30 15:55:23.696989+00'),
('ulf-edge-36', 'meta_logic', 'op_iota', 'defines', '2026-01-30 15:55:23.696989+00'),
('ulf-edge-37', 'meta_logic', 'op_lock', 'defines', '2026-01-30 15:55:23.696989+00'),
('ulf-edge-38', 'meta_logic', 'op_boundary', 'defines', '2026-01-30 15:55:23.696989+00'),
('ulf-edge-39', 'meta_logic', 'op_phi', 'defines', '2026-01-30 15:55:23.696989+00'),
('ulf-edge-4', 'manifestation', 'transition', 'phase-lock', '2026-01-30 15:55:23.696989+00'),
('ulf-edge-40', 'seq_lie', 'seq_perfect', 'sequence-relation', '2026-01-30 15:55:23.696989+00'),
('ulf-edge-41', 'seq_perfect', 'seq_fibonacci', 'sequence-relation', '2026-01-30 15:55:23.696989+00'),
('ulf-edge-42', 'seq_fibonacci', 'op_phi', 'limit-defines', '2026-01-30 15:55:23.696989+00'),
('ulf-edge-43', 'concept_omega', 'concept_phi_state', 'contains', '2026-01-30 15:55:23.696989+00'),
('ulf-edge-44', 'concept_omega', 'concept_psi_phase', 'contains', '2026-01-30 15:55:23.696989+00'),
('ulf-edge-45', 'concept_phi_state', 'concept_psi_phase', 'dual', '2026-01-30 15:55:23.696989+00'),
('ulf-edge-46', 'concept_hom', 'concept_phi_state', 'maps-from', '2026-01-30 15:55:23.696989+00'),
('ulf-edge-47', 'concept_hom', 'concept_psi_phase', 'maps-to', '2026-01-30 15:55:23.696989+00'),
('ulf-edge-48', 'concept_hom', 'concept_mdtm', 'realizes-as', '2026-01-30 15:55:23.696989+00'),
('ulf-edge-49', 'meta_geometric', 'concept_mdtm', 'instantiates', '2026-01-30 15:55:23.696989+00'),
('ulf-edge-5', 'kern', 'interaction', 'state-lock', '2026-01-30 15:55:23.696989+00'),
('ulf-edge-50', 'concept_mdtm', 'origin', 'encodes', '2026-01-30 15:55:23.696989+00'),
('ulf-edge-51', 'concept_mdtm', 'kern', 'encodes', '2026-01-30 15:55:23.696989+00'),
('ulf-edge-52', 'concept_mdtm', 'potency', 'encodes', '2026-01-30 15:55:23.696989+00'),
('ulf-edge-53', 'concept_mdtm', 'balance', 'encodes', '2026-01-30 15:55:23.696989+00'),
('ulf-edge-54', 'concept_mdtm', 'interaction', 'encodes', '2026-01-30 15:55:23.696989+00'),
('ulf-edge-55', 'concept_mdtm', 'manifestation', 'encodes', '2026-01-30 15:55:23.696989+00'),
('ulf-edge-56', 'concept_mdtm', 'transition', 'encodes', '2026-01-30 15:55:23.696989+00'),
('ulf-edge-57', 'balance', 'op_boundary', 'correspondence', '2026-01-30 15:55:23.696989+00'),
('ulf-edge-58', 'potency', 'op_phi', 'ratio', '2026-01-30 15:55:23.696989+00'),
('ulf-edge-59', 'kern', 'op_phi', 'ratio', '2026-01-30 15:55:23.696989+00'),
('ulf-edge-6', 'potency', 'manifestation', 'state-lock', '2026-01-30 15:55:23.696989+00'),
('ulf-edge-7', 'balance', 'transition', 'state-lock', '2026-01-30 15:55:23.696989+00'),
('ulf-edge-8', 'transition', 'origin', 'recursive-loop', '2026-01-30 15:55:23.696989+00'),
('ulf-edge-9', 'kern', 'balance', 'emergence', '2026-01-30 15:55:23.696989+00');

-- ============================================================================
-- TABLE: discovery_logs (empty)
-- ============================================================================

TRUNCATE TABLE discovery_logs CASCADE;

-- ============================================================================
-- TABLE: live_feed (empty)
-- ============================================================================

TRUNCATE TABLE live_feed CASCADE;

-- ============================================================================
-- BACKUP SUMMARY
-- ============================================================================
-- Network Nodes: 26 rows
-- Network Edges: 60 rows
-- Discovery Logs: 0 rows
-- Live Feed: 0 rows
--
-- Total: 86 rows backed up
-- ============================================================================
