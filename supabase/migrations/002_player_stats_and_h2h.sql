-- Add winning_team_id to fixtures for fast H2H lookups
ALTER TABLE fixtures ADD COLUMN IF NOT EXISTS winning_team_id TEXT REFERENCES teams(team_id);

-- Player Season Stats: aggregated per-player season totals
CREATE TABLE IF NOT EXISTS player_season_stats (
  player_id       TEXT PRIMARY KEY,           -- e.g. "kkr-rinku-singh"
  team_id         TEXT REFERENCES teams(team_id) NOT NULL,
  player_name     TEXT NOT NULL,
  matches         INTEGER DEFAULT 0,

  -- Batting
  season_runs     INTEGER DEFAULT 0,
  season_sixes    INTEGER DEFAULT 0,
  strike_rate     NUMERIC(6,2),               -- e.g. 158.40

  -- Bowling
  season_wickets  INTEGER DEFAULT 0,
  economy         NUMERIC(5,2),               -- e.g. 6.80
  bowling_avg     NUMERIC(6,2),               -- e.g. 22.40

  updated_at      TIMESTAMPTZ DEFAULT NOW()
);
