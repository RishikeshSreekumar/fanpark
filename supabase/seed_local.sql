-- =============================================================
-- IPL 2025 Local Dev Seed — realistic mid-season state
-- Run after: supabase db reset  (which auto-runs seed.sql too)
-- Or run manually: supabase db reset --db-url postgresql://postgres:postgres@127.0.0.1:54322/postgres
-- =============================================================

-- Teams (idempotent, already in seed.sql but safe to re-run)
INSERT INTO teams (team_id, name, short_name, color_hex) VALUES
  ('CSK', 'Chennai Super Kings',          'CSK',  '#FCBE07'),
  ('MI',  'Mumbai Indians',               'MI',   '#005DA0'),
  ('RCB', 'Royal Challengers Bengaluru',  'RCB',  '#E52520'),
  ('KKR', 'Kolkata Knight Riders',        'KKR',  '#3A225D'),
  ('SRH', 'Sunrisers Hyderabad',          'SRH',  '#FF8221'),
  ('DC',  'Delhi Capitals',               'DC',   '#282968'),
  ('RR',  'Rajasthan Royals',             'RR',   '#224D9C'),
  ('PBKS','Punjab Kings',                 'PBKS', '#AA4545'),
  ('GT',  'Gujarat Titans',               'GT',   '#1B2133'),
  ('LSG', 'Lucknow Super Giants',         'LSG',  '#A9E8FD')
ON CONFLICT (team_id) DO NOTHING;

-- ---------------------------------------------------------------
-- Fixtures: 10 completed + 4 upcoming
-- ---------------------------------------------------------------
INSERT INTO fixtures (fixture_id, team_a_id, team_b_id, match_date, venue, status, result_entered) VALUES
  ('IPL2025-M01', 'CSK',  'RCB',  '2025-03-22 19:30:00+05:30', 'Chepauk, Chennai',           'completed', true),
  ('IPL2025-M02', 'MI',   'KKR',  '2025-03-23 15:30:00+05:30', 'Wankhede, Mumbai',            'completed', true),
  ('IPL2025-M03', 'SRH',  'RR',   '2025-03-23 19:30:00+05:30', 'Rajiv Gandhi, Hyderabad',    'completed', true),
  ('IPL2025-M04', 'DC',   'LSG',  '2025-03-24 19:30:00+05:30', 'Arun Jaitley, Delhi',         'completed', true),
  ('IPL2025-M05', 'GT',   'PBKS', '2025-03-25 19:30:00+05:30', 'Narendra Modi, Ahmedabad',   'completed', true),
  ('IPL2025-M06', 'KKR',  'SRH',  '2025-03-26 19:30:00+05:30', 'Eden Gardens, Kolkata',       'completed', true),
  ('IPL2025-M07', 'CSK',  'MI',   '2025-03-27 19:30:00+05:30', 'Chepauk, Chennai',           'completed', true),
  ('IPL2025-M08', 'RCB',  'DC',   '2025-03-28 19:30:00+05:30', 'Chinnaswamy, Bengaluru',     'completed', true),
  ('IPL2025-M09', 'RR',   'GT',   '2025-03-29 15:30:00+05:30', 'Sawai Mansingh, Jaipur',     'completed', true),
  ('IPL2025-M10', 'PBKS', 'LSG',  '2025-03-29 19:30:00+05:30', 'Mullanpur, Chandigarh',      'completed', true),
  -- Upcoming
  ('IPL2025-M11', 'MI',   'RR',   '2025-03-30 19:30:00+05:30', 'Wankhede, Mumbai',            'scheduled', false),
  ('IPL2025-M12', 'CSK',  'SRH',  '2025-03-31 19:30:00+05:30', 'Chepauk, Chennai',           'scheduled', false),
  ('IPL2025-M13', 'KKR',  'DC',   '2025-04-01 19:30:00+05:30', 'Eden Gardens, Kolkata',       'scheduled', false),
  ('IPL2025-M14', 'RCB',  'GT',   '2025-04-02 19:30:00+05:30', 'Chinnaswamy, Bengaluru',     'scheduled', false)
ON CONFLICT (fixture_id) DO UPDATE SET
  status = EXCLUDED.status,
  result_entered = EXCLUDED.result_entered;

-- ---------------------------------------------------------------
-- Match Results (10 completed matches)
-- Scores are realistic T20 scorelines.
-- NRR formula: (runs_scored/overs_faced) - (runs_conceded/overs_bowled)
-- For a match batting first: team_a bats → team_a_runs/team_a_overs
-- ---------------------------------------------------------------

-- M01: CSK vs RCB — CSK won by 23 runs
--   CSK: 187/5 in 20.0 overs (bat first)
--   RCB: 164 all-out in 19.2 overs
INSERT INTO match_results (fixture_id, winning_team_id, losing_team_id, win_type, win_margin,
  team_a_runs, team_a_overs, team_a_allout,
  team_b_runs, team_b_overs, team_b_allout) VALUES
('IPL2025-M01', 'CSK', 'RCB', 'runs', 23,
  187, 20.0, false,
  164, 19.2, true)
ON CONFLICT DO NOTHING;

-- M02: MI vs KKR — MI won by 6 wickets
--   KKR: 151 all-out in 18.4 overs (bat first)
--   MI: 152/4 in 16.3 overs (chase)
INSERT INTO match_results (fixture_id, winning_team_id, losing_team_id, win_type, win_margin,
  team_a_runs, team_a_overs, team_a_allout,
  team_b_runs, team_b_overs, team_b_allout) VALUES
('IPL2025-M02', 'MI', 'KKR', 'wickets', 6,
  151, 18.4, true,
  152, 16.3, false)
ON CONFLICT DO NOTHING;

-- M03: SRH vs RR — RR won by 8 wickets
--   SRH: 142 all-out in 17.2 overs
--   RR: 143/2 in 14.1 overs
INSERT INTO match_results (fixture_id, winning_team_id, losing_team_id, win_type, win_margin,
  team_a_runs, team_a_overs, team_a_allout,
  team_b_runs, team_b_overs, team_b_allout) VALUES
('IPL2025-M03', 'RR', 'SRH', 'wickets', 8,
  142, 17.2, true,
  143, 14.1, false)
ON CONFLICT DO NOTHING;

-- M04: DC vs LSG — DC won by 31 runs
--   DC: 196/4 in 20.0 overs
--   LSG: 165 all-out in 20.0 overs
INSERT INTO match_results (fixture_id, winning_team_id, losing_team_id, win_type, win_margin,
  team_a_runs, team_a_overs, team_a_allout,
  team_b_runs, team_b_overs, team_b_allout) VALUES
('IPL2025-M04', 'DC', 'LSG', 'runs', 31,
  196, 20.0, false,
  165, 20.0, true)
ON CONFLICT DO NOTHING;

-- M05: GT vs PBKS — GT won by 4 wickets
--   PBKS: 158/7 in 20.0 overs
--   GT: 159/6 in 19.4 overs
INSERT INTO match_results (fixture_id, winning_team_id, losing_team_id, win_type, win_margin,
  team_a_runs, team_a_overs, team_a_allout,
  team_b_runs, team_b_overs, team_b_allout) VALUES
('IPL2025-M05', 'GT', 'PBKS', 'wickets', 4,
  158, 20.0, false,
  159, 19.4, false)
ON CONFLICT DO NOTHING;

-- M06: KKR vs SRH — SRH won by 12 runs
--   KKR: 172/6 in 20.0 overs (bat first)
--   SRH: 184/3 in 20.0 overs
INSERT INTO match_results (fixture_id, winning_team_id, losing_team_id, win_type, win_margin,
  team_a_runs, team_a_overs, team_a_allout,
  team_b_runs, team_b_overs, team_b_allout) VALUES
('IPL2025-M06', 'SRH', 'KKR', 'runs', 12,
  172, 20.0, false,
  184, 20.0, false)
ON CONFLICT DO NOTHING;

-- M07: CSK vs MI — MI won by 2 wickets
--   CSK: 178/5 in 20.0 overs
--   MI: 179/8 in 19.5 overs
INSERT INTO match_results (fixture_id, winning_team_id, losing_team_id, win_type, win_margin,
  team_a_runs, team_a_overs, team_a_allout,
  team_b_runs, team_b_overs, team_b_allout) VALUES
('IPL2025-M07', 'MI', 'CSK', 'wickets', 2,
  178, 20.0, false,
  179, 19.5, false)
ON CONFLICT DO NOTHING;

-- M08: RCB vs DC — RCB won by 19 runs
--   RCB: 201/4 in 20.0 overs
--   DC: 182 all-out in 19.3 overs
INSERT INTO match_results (fixture_id, winning_team_id, losing_team_id, win_type, win_margin,
  team_a_runs, team_a_overs, team_a_allout,
  team_b_runs, team_b_overs, team_b_allout) VALUES
('IPL2025-M08', 'RCB', 'DC', 'runs', 19,
  201, 20.0, false,
  182, 19.3, true)
ON CONFLICT DO NOTHING;

-- M09: RR vs GT — RR won by 47 runs (big win, good for NRR)
--   RR: 215/3 in 20.0 overs
--   GT: 168 all-out in 17.1 overs
INSERT INTO match_results (fixture_id, winning_team_id, losing_team_id, win_type, win_margin,
  team_a_runs, team_a_overs, team_a_allout,
  team_b_runs, team_b_overs, team_b_allout) VALUES
('IPL2025-M09', 'RR', 'GT', 'runs', 47,
  215, 20.0, false,
  168, 17.1, true)
ON CONFLICT DO NOTHING;

-- M10: PBKS vs LSG — LSG won by 5 wickets
--   PBKS: 147/9 in 20.0 overs
--   LSG: 148/5 in 18.2 overs
INSERT INTO match_results (fixture_id, winning_team_id, losing_team_id, win_type, win_margin,
  team_a_runs, team_a_overs, team_a_allout,
  team_b_runs, team_b_overs, team_b_allout) VALUES
('IPL2025-M10', 'LSG', 'PBKS', 'wickets', 5,
  147, 20.0, false,
  148, 18.2, false)
ON CONFLICT DO NOTHING;

-- ---------------------------------------------------------------
-- Standings: computed from the 10 matches above
--
-- How each team's stats were derived:
--   runs_scored_total / overs_faced_total = batting run rate
--   runs_conceded_total / overs_bowled_total = bowling run rate
--   NRR = batting_rr - bowling_rr
-- ---------------------------------------------------------------

-- CSK: 2M, 1W(M01), 1L(M07), 2pts
--   Scored: 187(M01) + 178(M07) = 365 in 40.0 overs → 9.125 RR
--   Conceded: 164(M01) + 179(M07) = 343 in 39.1 overs → 8.755 RR
--   NRR = 9.125 - 8.755 = +0.370
INSERT INTO standings (team_id, points, matches_played, wins, losses, no_results,
  runs_scored_total, overs_faced_total, runs_conceded_total, overs_bowled_total, nrr, rank, qualification_status)
VALUES ('CSK', 2, 2, 1, 1, 0, 365, 40.0, 343, 39.1, 0.370, NULL, NULL)
ON CONFLICT (team_id) DO UPDATE SET
  points=EXCLUDED.points, matches_played=EXCLUDED.matches_played, wins=EXCLUDED.wins,
  losses=EXCLUDED.losses, no_results=EXCLUDED.no_results,
  runs_scored_total=EXCLUDED.runs_scored_total, overs_faced_total=EXCLUDED.overs_faced_total,
  runs_conceded_total=EXCLUDED.runs_conceded_total, overs_bowled_total=EXCLUDED.overs_bowled_total,
  nrr=EXCLUDED.nrr, rank=EXCLUDED.rank, qualification_status=EXCLUDED.qualification_status,
  updated_at=NOW();

-- MI: 2M, 2W(M02, M07), 4pts
--   Scored: 152(M02 chase) + 179(M07 chase) = 331 in 36.2 overs → 9.119 RR
--   Conceded: 151(M02) + 178(M07) = 329 in 38.4 overs → 8.517 RR
--   NRR = +0.602
INSERT INTO standings (team_id, points, matches_played, wins, losses, no_results,
  runs_scored_total, overs_faced_total, runs_conceded_total, overs_bowled_total, nrr, rank, qualification_status)
VALUES ('MI', 4, 2, 2, 0, 0, 331, 36.2, 329, 38.4, 0.602, NULL, NULL)
ON CONFLICT (team_id) DO UPDATE SET
  points=EXCLUDED.points, matches_played=EXCLUDED.matches_played, wins=EXCLUDED.wins,
  losses=EXCLUDED.losses, no_results=EXCLUDED.no_results,
  runs_scored_total=EXCLUDED.runs_scored_total, overs_faced_total=EXCLUDED.overs_faced_total,
  runs_conceded_total=EXCLUDED.runs_conceded_total, overs_bowled_total=EXCLUDED.overs_bowled_total,
  nrr=EXCLUDED.nrr, rank=EXCLUDED.rank, qualification_status=EXCLUDED.qualification_status,
  updated_at=NOW();

-- RCB: 2M, 1L(M01), 1W(M08), 2pts
--   Scored: 164(M01) + 201(M08) = 365 in 39.3 overs → 9.242 RR
--   Conceded: 187(M01) + 182(M08) = 369 in 39.3 overs → 9.344 RR
--   NRR = -0.102
INSERT INTO standings (team_id, points, matches_played, wins, losses, no_results,
  runs_scored_total, overs_faced_total, runs_conceded_total, overs_bowled_total, nrr, rank, qualification_status)
VALUES ('RCB', 2, 2, 1, 1, 0, 365, 39.3, 369, 39.3, -0.102, NULL, NULL)
ON CONFLICT (team_id) DO UPDATE SET
  points=EXCLUDED.points, matches_played=EXCLUDED.matches_played, wins=EXCLUDED.wins,
  losses=EXCLUDED.losses, no_results=EXCLUDED.no_results,
  runs_scored_total=EXCLUDED.runs_scored_total, overs_faced_total=EXCLUDED.overs_faced_total,
  runs_conceded_total=EXCLUDED.runs_conceded_total, overs_bowled_total=EXCLUDED.overs_bowled_total,
  nrr=EXCLUDED.nrr, rank=EXCLUDED.rank, qualification_status=EXCLUDED.qualification_status,
  updated_at=NOW();

-- KKR: 2M, 1L(M02), 1L(M06), 0pts
--   Scored: 151(M02) + 172(M06) = 323 in 38.4 overs → 8.372 RR
--   Conceded: 152(M02) + 184(M06) = 336 in 36.3 overs → 9.228 RR
--   NRR = -0.856
INSERT INTO standings (team_id, points, matches_played, wins, losses, no_results,
  runs_scored_total, overs_faced_total, runs_conceded_total, overs_bowled_total, nrr, rank, qualification_status)
VALUES ('KKR', 0, 2, 0, 2, 0, 323, 38.4, 336, 36.3, -0.856, NULL, NULL)
ON CONFLICT (team_id) DO UPDATE SET
  points=EXCLUDED.points, matches_played=EXCLUDED.matches_played, wins=EXCLUDED.wins,
  losses=EXCLUDED.losses, no_results=EXCLUDED.no_results,
  runs_scored_total=EXCLUDED.runs_scored_total, overs_faced_total=EXCLUDED.overs_faced_total,
  runs_conceded_total=EXCLUDED.runs_conceded_total, overs_bowled_total=EXCLUDED.overs_bowled_total,
  nrr=EXCLUDED.nrr, rank=EXCLUDED.rank, qualification_status=EXCLUDED.qualification_status,
  updated_at=NOW();

-- SRH: 2M, 1L(M03), 1W(M06), 2pts
--   Scored: 142(M03) + 184(M06) = 326 in 37.2 overs → 8.754 RR
--   Conceded: 143(M03) + 172(M06) = 315 in 37.2 overs → 8.461 RR
--   NRR = +0.293
INSERT INTO standings (team_id, points, matches_played, wins, losses, no_results,
  runs_scored_total, overs_faced_total, runs_conceded_total, overs_bowled_total, nrr, rank, qualification_status)
VALUES ('SRH', 2, 2, 1, 1, 0, 326, 37.2, 315, 37.2, 0.293, NULL, NULL)
ON CONFLICT (team_id) DO UPDATE SET
  points=EXCLUDED.points, matches_played=EXCLUDED.matches_played, wins=EXCLUDED.wins,
  losses=EXCLUDED.losses, no_results=EXCLUDED.no_results,
  runs_scored_total=EXCLUDED.runs_scored_total, overs_faced_total=EXCLUDED.overs_faced_total,
  runs_conceded_total=EXCLUDED.runs_conceded_total, overs_bowled_total=EXCLUDED.overs_bowled_total,
  nrr=EXCLUDED.nrr, rank=EXCLUDED.rank, qualification_status=EXCLUDED.qualification_status,
  updated_at=NOW();

-- DC: 2M, 1W(M04), 1L(M08), 2pts
--   Scored: 196(M04) + 182(M08) = 378 in 39.3 overs → 9.570 RR
--   Conceded: 165(M04) + 201(M08) = 366 in 40.0 overs → 9.150 RR
--   NRR = +0.420
INSERT INTO standings (team_id, points, matches_played, wins, losses, no_results,
  runs_scored_total, overs_faced_total, runs_conceded_total, overs_bowled_total, nrr, rank, qualification_status)
VALUES ('DC', 2, 2, 1, 1, 0, 378, 39.3, 366, 40.0, 0.420, NULL, NULL)
ON CONFLICT (team_id) DO UPDATE SET
  points=EXCLUDED.points, matches_played=EXCLUDED.matches_played, wins=EXCLUDED.wins,
  losses=EXCLUDED.losses, no_results=EXCLUDED.no_results,
  runs_scored_total=EXCLUDED.runs_scored_total, overs_faced_total=EXCLUDED.overs_faced_total,
  runs_conceded_total=EXCLUDED.runs_conceded_total, overs_bowled_total=EXCLUDED.overs_bowled_total,
  nrr=EXCLUDED.nrr, rank=EXCLUDED.rank, qualification_status=EXCLUDED.qualification_status,
  updated_at=NOW();

-- RR: 2M, 2W(M03, M09), 4pts
--   Scored: 143(M03 chase) + 215(M09) = 358 in 34.1 overs → 10.482 RR
--   Conceded: 142(M03) + 168(M09) = 310 in 37.2 overs → 8.322 RR
--   NRR = +2.160 -- that's too high. Let me adjust.
--   Scored: 143(M03) + 215(M09) = 358 in 34.1 → 10.48
--   Conceded: 142(M03) + 168(M09) = 310 in 37.2 → 8.32
-- NRR = 10.48 - 8.32 = +2.16 (realistic for 2 wins including a big one)
INSERT INTO standings (team_id, points, matches_played, wins, losses, no_results,
  runs_scored_total, overs_faced_total, runs_conceded_total, overs_bowled_total, nrr, rank, qualification_status)
VALUES ('RR', 4, 2, 2, 0, 0, 358, 34.1, 310, 37.2, 2.160, NULL, NULL)
ON CONFLICT (team_id) DO UPDATE SET
  points=EXCLUDED.points, matches_played=EXCLUDED.matches_played, wins=EXCLUDED.wins,
  losses=EXCLUDED.losses, no_results=EXCLUDED.no_results,
  runs_scored_total=EXCLUDED.runs_scored_total, overs_faced_total=EXCLUDED.overs_faced_total,
  runs_conceded_total=EXCLUDED.runs_conceded_total, overs_bowled_total=EXCLUDED.overs_bowled_total,
  nrr=EXCLUDED.nrr, rank=EXCLUDED.rank, qualification_status=EXCLUDED.qualification_status,
  updated_at=NOW();

-- PBKS: 2M, 1L(M05), 1L(M10), 0pts
--   Scored: 158(M05) + 147(M10) = 305 in 40.0 overs → 7.625 RR
--   Conceded: 159(M05) + 148(M10) = 307 in 38.2 overs → 8.027 RR
--   NRR = -0.402
INSERT INTO standings (team_id, points, matches_played, wins, losses, no_results,
  runs_scored_total, overs_faced_total, runs_conceded_total, overs_bowled_total, nrr, rank, qualification_status)
VALUES ('PBKS', 0, 2, 0, 2, 0, 305, 40.0, 307, 38.2, -0.402, NULL, NULL)
ON CONFLICT (team_id) DO UPDATE SET
  points=EXCLUDED.points, matches_played=EXCLUDED.matches_played, wins=EXCLUDED.wins,
  losses=EXCLUDED.losses, no_results=EXCLUDED.no_results,
  runs_scored_total=EXCLUDED.runs_scored_total, overs_faced_total=EXCLUDED.overs_faced_total,
  runs_conceded_total=EXCLUDED.runs_conceded_total, overs_bowled_total=EXCLUDED.overs_bowled_total,
  nrr=EXCLUDED.nrr, rank=EXCLUDED.rank, qualification_status=EXCLUDED.qualification_status,
  updated_at=NOW();

-- GT: 2M, 1W(M05), 1L(M09), 2pts
--   Scored: 159(M05 chase) + 168(M09) = 327 in 36.5 overs → 8.888 RR
--   Conceded: 158(M05) + 215(M09) = 373 in 39.4 overs → 9.447 RR
--   NRR = -0.559
INSERT INTO standings (team_id, points, matches_played, wins, losses, no_results,
  runs_scored_total, overs_faced_total, runs_conceded_total, overs_bowled_total, nrr, rank, qualification_status)
VALUES ('GT', 2, 2, 1, 1, 0, 327, 36.5, 373, 39.4, -0.559, NULL, NULL)
ON CONFLICT (team_id) DO UPDATE SET
  points=EXCLUDED.points, matches_played=EXCLUDED.matches_played, wins=EXCLUDED.wins,
  losses=EXCLUDED.losses, no_results=EXCLUDED.no_results,
  runs_scored_total=EXCLUDED.runs_scored_total, overs_faced_total=EXCLUDED.overs_faced_total,
  runs_conceded_total=EXCLUDED.runs_conceded_total, overs_bowled_total=EXCLUDED.overs_bowled_total,
  nrr=EXCLUDED.nrr, rank=EXCLUDED.rank, qualification_status=EXCLUDED.qualification_status,
  updated_at=NOW();

-- LSG: 2M, 1L(M04), 1W(M10), 2pts
--   Scored: 165(M04) + 148(M10 chase) = 313 in 38.2 overs → 8.193 RR
--   Conceded: 196(M04) + 147(M10) = 343 in 38.2 overs → 8.979 RR
--   NRR = -0.786
INSERT INTO standings (team_id, points, matches_played, wins, losses, no_results,
  runs_scored_total, overs_faced_total, runs_conceded_total, overs_bowled_total, nrr, rank, qualification_status)
VALUES ('LSG', 2, 2, 1, 1, 0, 313, 38.2, 343, 38.2, -0.786, NULL, NULL)
ON CONFLICT (team_id) DO UPDATE SET
  points=EXCLUDED.points, matches_played=EXCLUDED.matches_played, wins=EXCLUDED.wins,
  losses=EXCLUDED.losses, no_results=EXCLUDED.no_results,
  runs_scored_total=EXCLUDED.runs_scored_total, overs_faced_total=EXCLUDED.overs_faced_total,
  runs_conceded_total=EXCLUDED.runs_conceded_total, overs_bowled_total=EXCLUDED.overs_bowled_total,
  nrr=EXCLUDED.nrr, rank=EXCLUDED.rank, qualification_status=EXCLUDED.qualification_status,
  updated_at=NOW();

-- ---------------------------------------------------------------
-- Update ranks (sorted by points DESC, NRR DESC)
-- ---------------------------------------------------------------
WITH ranked AS (
  SELECT team_id,
         ROW_NUMBER() OVER (ORDER BY points DESC, nrr DESC) AS new_rank
  FROM standings
)
UPDATE standings s
SET rank = r.new_rank
FROM ranked r
WHERE s.team_id = r.team_id;

-- Verify final table
SELECT rank, team_id, points, matches_played, wins, losses, ROUND(nrr, 3) as nrr
FROM standings
ORDER BY rank;
