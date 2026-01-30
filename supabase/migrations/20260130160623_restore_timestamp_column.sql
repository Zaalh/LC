/*
  # Restore timestamp column to live_feed table
  
  1. Changes
    - Add back the `timestamp` column to `live_feed` table
    - Set default value to now()
  
  2. Notes
    - Restoring the database to its original state
*/

ALTER TABLE live_feed ADD COLUMN IF NOT EXISTS timestamp timestamptz DEFAULT now();
