/*
  # Restore Original RLS Policies
  
  1. Changes
    - Drop all existing policies
    - Recreate the original RLS policies from the initial migration
    - Restore public read access for all tables
    - Restore service role write access
  
  2. Security
    - Enable RLS on all tables (if not already enabled)
    - Public read access for research data
    - Service role write access for automated discovery
*/

-- Drop all existing policies
DROP POLICY IF EXISTS "Anyone can read network nodes" ON network_nodes;
DROP POLICY IF EXISTS "Anyone can read network edges" ON network_edges;
DROP POLICY IF EXISTS "Anyone can read discovery logs" ON discovery_logs;
DROP POLICY IF EXISTS "Anyone can read live feed" ON live_feed;
DROP POLICY IF EXISTS "Service role can insert nodes" ON network_nodes;
DROP POLICY IF EXISTS "Service role can update nodes" ON network_nodes;
DROP POLICY IF EXISTS "Service role can insert edges" ON network_edges;
DROP POLICY IF EXISTS "Service role can insert discovery logs" ON discovery_logs;
DROP POLICY IF EXISTS "Service role can insert live feed" ON live_feed;

-- Ensure RLS is enabled
ALTER TABLE network_nodes ENABLE ROW LEVEL SECURITY;
ALTER TABLE network_edges ENABLE ROW LEVEL SECURITY;
ALTER TABLE discovery_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE live_feed ENABLE ROW LEVEL SECURITY;

-- Recreate original public read policies
CREATE POLICY "Anyone can read network nodes"
  ON network_nodes FOR SELECT
  TO anon, authenticated
  USING (true);

CREATE POLICY "Anyone can read network edges"
  ON network_edges FOR SELECT
  TO anon, authenticated
  USING (true);

CREATE POLICY "Anyone can read discovery logs"
  ON discovery_logs FOR SELECT
  TO anon, authenticated
  USING (true);

CREATE POLICY "Anyone can read live feed"
  ON live_feed FOR SELECT
  TO anon, authenticated
  USING (true);

-- Recreate service role write policies
CREATE POLICY "Service role can insert nodes"
  ON network_nodes FOR INSERT
  TO service_role
  WITH CHECK (true);

CREATE POLICY "Service role can update nodes"
  ON network_nodes FOR UPDATE
  TO service_role
  USING (true)
  WITH CHECK (true);

CREATE POLICY "Service role can insert edges"
  ON network_edges FOR INSERT
  TO service_role
  WITH CHECK (true);

CREATE POLICY "Service role can insert discovery logs"
  ON discovery_logs FOR INSERT
  TO service_role
  WITH CHECK (true);

CREATE POLICY "Service role can insert live feed"
  ON live_feed FOR INSERT
  TO service_role
  WITH CHECK (true);
