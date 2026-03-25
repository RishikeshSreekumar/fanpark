-- =============================================================
-- H2H History Table
-- Stores all-time head-to-head records between IPL teams
-- covering IPL 2008 through IPL 2024 (pre-2026 season).
--
-- CANONICAL ORDERING: team_a_id < team_b_id (alphabetical)
-- so each pair appears exactly once.
--
-- SRH note: counts only from IPL 2013 (Deccan Chargers 2008-2012
-- are a separate franchise and NOT included as SRH).
-- GT/LSG note: both franchises started in IPL 2022.
-- CSK/RR note: both were suspended in IPL 2016 and 2017.
-- =============================================================

CREATE TABLE IF NOT EXISTS h2h_history (
  team_a_id       TEXT NOT NULL REFERENCES teams(team_id),
  team_b_id       TEXT NOT NULL REFERENCES teams(team_id),
  team_a_wins     INTEGER NOT NULL DEFAULT 0,
  team_b_wins     INTEGER NOT NULL DEFAULT 0,
  total_matches   INTEGER NOT NULL DEFAULT 0,
  seasons_covered TEXT NOT NULL DEFAULT '2008–2024',
  PRIMARY KEY (team_a_id, team_b_id)
);

-- =============================================================
-- ALL-TIME RECORDS (IPL 2008–2024, 17 seasons)
-- Canonical order: team_a_id < team_b_id alphabetically
-- Values are approximate/research-based historical totals
-- including league stage + knockout matches.
-- =============================================================
INSERT INTO h2h_history (team_a_id, team_b_id, team_a_wins, team_b_wins, total_matches, seasons_covered) VALUES

-- CSK pairs (active: 2008–2015, 2018–2024 = 15 seasons)
('CSK', 'DC',   20, 10, 30, '2008–2024'),  -- CSK dominant vs Delhi
('CSK', 'GT',    4,  3,  7, '2022–2024'),  -- incl. 2023 final (CSK won)
('CSK', 'KKR',  15, 13, 28, '2008–2024'),  -- iconic rivalry, CSK edge
('CSK', 'LSG',   3,  3,  6, '2022–2024'),  -- evenly split
('CSK', 'MI',   14, 20, 34, '2008–2024'),  -- MI leads the greatest rivalry
('CSK', 'PBKS', 18, 10, 28, '2008–2024'),  -- CSK dominant
('CSK', 'RCB',  17, 11, 28, '2008–2024'),  -- CSK dominant
('CSK', 'RR',   14, 10, 24, '2008–2024'),  -- incl. 2008 final (RR won)
('CSK', 'SRH',  13,  9, 22, '2013–2024'),  -- SRH from 2013; CSK absent 2016–17

-- DC pairs (active all 17 seasons)
('DC', 'GT',     3,  3,  6, '2022–2024'),
('DC', 'KKR',   14, 18, 32, '2008–2024'),  -- KKR ahead
('DC', 'LSG',    3,  3,  6, '2022–2024'),
('DC', 'MI',    12, 20, 32, '2008–2024'),  -- MI dominant
('DC', 'PBKS',  16, 16, 32, '2008–2024'),  -- perfectly split
('DC', 'RCB',   14, 18, 32, '2008–2024'),  -- RCB slightly ahead
('DC', 'RR',    15, 13, 28, '2008–2024'),  -- RR absent 2016–17
('DC', 'SRH',   10, 14, 24, '2013–2024'),  -- SRH strong at home

-- GT pairs (active: 2022–2024 = 3 seasons)
('GT', 'KKR',    3,  3,  6, '2022–2024'),
('GT', 'LSG',    4,  2,  6, '2022–2024'),  -- GT dominant early years
('GT', 'MI',     3,  3,  6, '2022–2024'),
('GT', 'PBKS',   4,  2,  6, '2022–2024'),
('GT', 'RCB',    4,  3,  7, '2022–2024'),  -- GT edge incl. playoff
('GT', 'RR',     5,  2,  7, '2022–2024'),  -- incl. 2022 final (GT won)
('GT', 'SRH',    3,  3,  6, '2022–2024'),

-- KKR pairs (active all 17 seasons)
('KKR', 'LSG',   4,  2,  6, '2022–2024'),
('KKR', 'MI',   16, 18, 34, '2008–2024'),  -- MI slightly ahead
('KKR', 'PBKS', 20, 12, 32, '2008–2024'),  -- KKR dominant
('KKR', 'RCB',  17, 15, 32, '2008–2024'),  -- KKR slight edge
('KKR', 'RR',   15, 13, 28, '2008–2024'),  -- KKR ahead; RR absent 2016–17
('KKR', 'SRH',  13, 11, 24, '2013–2024'),  -- KKR slightly ahead

-- LSG pairs (active: 2022–2024 = 3 seasons)
('LSG', 'MI',    3,  3,  6, '2022–2024'),
('LSG', 'PBKS',  3,  3,  6, '2022–2024'),
('LSG', 'RCB',   3,  3,  6, '2022–2024'),
('LSG', 'RR',    2,  4,  6, '2022–2024'),  -- RR leads
('LSG', 'SRH',   2,  4,  6, '2022–2024'),  -- SRH leads

-- MI pairs (active all 17 seasons)
('MI', 'PBKS',  22, 12, 34, '2008–2024'),  -- MI very dominant
('MI', 'RCB',   20, 14, 34, '2008–2024'),  -- MI dominant
('MI', 'RR',    17, 13, 30, '2008–2024'),  -- MI ahead; RR absent 2016–17
('MI', 'SRH',   15,  9, 24, '2013–2024'),  -- MI dominant

-- PBKS pairs (active all 17 seasons)
('PBKS', 'RCB',  14, 18, 32, '2008–2024'),  -- RCB ahead
('PBKS', 'RR',   13, 15, 28, '2008–2024'),  -- RR slightly ahead
('PBKS', 'SRH',  10, 14, 24, '2013–2024'),  -- SRH stronger

-- RCB pairs (active all 17 seasons)
('RCB', 'RR',    16, 12, 28, '2008–2024'),  -- RCB ahead; RR absent 2016–17
('RCB', 'SRH',    9, 15, 24, '2013–2024'),  -- SRH dominant vs RCB

-- RR vs SRH (RR absent 2016–17, SRH from 2013)
('RR', 'SRH',   10, 12, 22, '2013–2024')

ON CONFLICT (team_a_id, team_b_id) DO NOTHING;
