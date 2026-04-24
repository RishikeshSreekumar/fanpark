-- match_quota: overs per side for rain-reduced or DLS-affected matches.
-- NULL = standard 20-over match. A value like 15 means all-out teams use 15.0
-- as the denominator instead of 20.0 when computing NRR.
ALTER TABLE match_results
  ADD COLUMN IF NOT EXISTS match_quota SMALLINT DEFAULT NULL;
