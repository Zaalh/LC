/*
  # Remove timestamp column from live_feed table

  1. Changes
    - Remove the `timestamp` column from `live_feed` table as it contained fake data
    - Feed items will be ordered by database insertion time instead
*/

ALTER TABLE live_feed DROP COLUMN IF EXISTS timestamp;
