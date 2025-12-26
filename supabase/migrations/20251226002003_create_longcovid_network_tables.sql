/*
  # Long COVID Network Database Schema

  1. New Tables
    - `network_nodes`
      - `id` (text, primary key) - Unique node identifier
      - `label` (text) - Display name
      - `cluster` (text) - Node grouping/cluster
      - `layer` (text) - Network layer (symptoms, treatments, research, etc.)
      - `stance` (text) - Position/status (research, experimental, documented, etc.)
      - `emoji` (text, nullable) - Optional emoji icon
      - `source` (text) - Where this node was discovered (manual, clinicaltrials, cdc, etc.)
      - `created_at` (timestamptz) - When discovered
      - `updated_at` (timestamptz) - Last update
      
    - `network_edges`
      - `id` (text, primary key) - Unique edge identifier
      - `source` (text) - Source node ID
      - `target` (text) - Target node ID
      - `relation` (text) - Relationship type
      - `created_at` (timestamptz) - When discovered
      
    - `discovery_logs`
      - `id` (uuid, primary key) - Log entry ID
      - `timestamp` (timestamptz) - Discovery time
      - `source` (text) - Data source (ClinicalTrials.gov, CDC, etc.)
      - `nodes_found` (integer) - Number of new nodes
      - `edges_found` (integer) - Number of new edges
      - `status` (text) - Success or error status
      - `metadata` (jsonb) - Additional details
      
    - `live_feed`
      - `id` (uuid, primary key) - Feed item ID
      - `timestamp` (timestamptz) - When discovered
      - `source` (text) - Data source
      - `type` (text) - Item type (treatment, symptom, research, etc.)
      - `title` (text) - Feed item title
      - `description` (text) - Description
      - `related_node_ids` (text[]) - Array of related node IDs
      - `url` (text, nullable) - Optional URL
      - `created_at` (timestamptz) - Creation time

  2. Security
    - Enable RLS on all tables
    - Allow public read access (research data is public)
    - Restrict writes to service role only (automated discovery)
*/

-- Network nodes table
CREATE TABLE IF NOT EXISTS network_nodes (
  id text PRIMARY KEY,
  label text NOT NULL,
  cluster text NOT NULL,
  layer text NOT NULL,
  stance text NOT NULL,
  emoji text,
  source text NOT NULL DEFAULT 'manual',
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Network edges table
CREATE TABLE IF NOT EXISTS network_edges (
  id text PRIMARY KEY,
  source text NOT NULL,
  target text NOT NULL,
  relation text NOT NULL,
  created_at timestamptz DEFAULT now(),
  UNIQUE(source, target, relation)
);

-- Discovery logs table
CREATE TABLE IF NOT EXISTS discovery_logs (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  timestamp timestamptz DEFAULT now(),
  source text NOT NULL,
  nodes_found integer DEFAULT 0,
  edges_found integer DEFAULT 0,
  status text NOT NULL DEFAULT 'success',
  metadata jsonb DEFAULT '{}'::jsonb
);

-- Live feed table
CREATE TABLE IF NOT EXISTS live_feed (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  timestamp timestamptz DEFAULT now(),
  source text NOT NULL,
  type text NOT NULL,
  title text NOT NULL,
  description text NOT NULL,
  related_node_ids text[] DEFAULT '{}'::text[],
  url text,
  created_at timestamptz DEFAULT now()
);

-- Create indexes for better query performance
CREATE INDEX IF NOT EXISTS idx_nodes_layer ON network_nodes(layer);
CREATE INDEX IF NOT EXISTS idx_nodes_cluster ON network_nodes(cluster);
CREATE INDEX IF NOT EXISTS idx_nodes_source ON network_nodes(source);
CREATE INDEX IF NOT EXISTS idx_nodes_created ON network_nodes(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_edges_source ON network_edges(source);
CREATE INDEX IF NOT EXISTS idx_edges_target ON network_edges(target);
CREATE INDEX IF NOT EXISTS idx_discovery_timestamp ON discovery_logs(timestamp DESC);
CREATE INDEX IF NOT EXISTS idx_feed_created ON live_feed(created_at DESC);

-- Enable Row Level Security
ALTER TABLE network_nodes ENABLE ROW LEVEL SECURITY;
ALTER TABLE network_edges ENABLE ROW LEVEL SECURITY;
ALTER TABLE discovery_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE live_feed ENABLE ROW LEVEL SECURITY;

-- Public read access for all tables (research data is public)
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

-- Service role can insert/update (for automated discovery)
-- Note: service_role bypasses RLS, but we define these for clarity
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