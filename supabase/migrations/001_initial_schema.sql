-- Teams
CREATE TABLE IF NOT EXISTS teams (
  team_id   TEXT PRIMARY KEY,
  name      TEXT NOT NULL,
  short_name TEXT NOT NULL,
  color_hex TEXT
);

-- Fixtures
CREATE TABLE IF NOT EXISTS fixtures (
  fixture_id    TEXT PRIMARY KEY,
  team_a_id     TEXT REFERENCES teams(team_id),
  team_b_id     TEXT REFERENCES teams(team_id),
  match_date    TIMESTAMPTZ NOT NULL,
  venue         TEXT,
  status        TEXT DEFAULT 'scheduled',
  result_entered BOOLEAN DEFAULT FALSE
);

-- Match Results
CREATE TABLE IF NOT EXISTS match_results (
  result_id     UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  fixture_id    TEXT REFERENCES fixtures(fixture_id),
  winning_team_id TEXT REFERENCES teams(team_id),
  losing_team_id  TEXT REFERENCES teams(team_id),
  win_type      TEXT,
  win_margin    INTEGER,
  team_a_runs   INTEGER,
  team_a_overs  DECIMAL(5,1),
  team_a_allout BOOLEAN DEFAULT FALSE,
  team_b_runs   INTEGER,
  team_b_overs  DECIMAL(5,1),
  team_b_allout BOOLEAN DEFAULT FALSE,
  created_at    TIMESTAMPTZ DEFAULT NOW()
);

-- Standings
CREATE TABLE IF NOT EXISTS standings (
  team_id              TEXT PRIMARY KEY REFERENCES teams(team_id),
  points               INTEGER DEFAULT 0,
  matches_played       INTEGER DEFAULT 0,
  wins                 INTEGER DEFAULT 0,
  losses               INTEGER DEFAULT 0,
  no_results           INTEGER DEFAULT 0,
  runs_scored_total    INTEGER DEFAULT 0,
  overs_faced_total    DECIMAL(7,1) DEFAULT 0,
  runs_conceded_total  INTEGER DEFAULT 0,
  overs_bowled_total   DECIMAL(7,1) DEFAULT 0,
  nrr                  DECIMAL(6,4) DEFAULT 0,
  rank                 INTEGER,
  qualification_status TEXT,
  updated_at           TIMESTAMPTZ DEFAULT NOW()
);

-- Calculated Match Results (NRR audit trail)
CREATE TABLE IF NOT EXISTS calculated_match_results (
  calc_id       UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  fixture_id    TEXT REFERENCES fixtures(fixture_id),
  team_id       TEXT REFERENCES teams(team_id),
  nrr_before    DECIMAL(6,4),
  nrr_after     DECIMAL(6,4),
  nrr_delta     DECIMAL(6,4),
  runs_scored   INTEGER,
  overs_faced   DECIMAL(5,1),
  runs_conceded INTEGER,
  overs_bowled  DECIMAL(5,1),
  computed_at   TIMESTAMPTZ DEFAULT NOW()
);

-- Inflection Point Cache
CREATE TABLE IF NOT EXISTS inflection_point_cache (
  cache_id        UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  fixture_id      TEXT,
  standings_hash  TEXT,
  winning_team_id TEXT,
  margin_mode     TEXT,
  bands_json      JSONB,
  computed_at     TIMESTAMPTZ DEFAULT NOW(),
  hit_count       INTEGER DEFAULT 0
);

-- User Preferences (RLS enforced)
CREATE TABLE IF NOT EXISTS user_preferences (
  user_id     UUID PRIMARY KEY REFERENCES auth.users(id),
  team_id     TEXT REFERENCES teams(team_id),
  updated_at  TIMESTAMPTZ DEFAULT NOW()
);

-- Saved Scenarios (RLS enforced)
CREATE TABLE IF NOT EXISTS saved_scenarios (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id         UUID REFERENCES auth.users(id),
  fixture_id      TEXT,
  winning_team_id TEXT,
  band_number     INTEGER,
  label           TEXT,
  saved_at        TIMESTAMPTZ DEFAULT NOW()
);

-- RLS Policies
ALTER TABLE user_preferences ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users can manage own preferences"
  ON user_preferences FOR ALL
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

ALTER TABLE saved_scenarios ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users can manage own scenarios"
  ON saved_scenarios FOR ALL
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);
