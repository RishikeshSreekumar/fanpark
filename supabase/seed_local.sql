-- =============================================================
-- IPL 2026 Local Dev Seed — realistic mid-season state
-- 70 total fixtures, 35 completed, 35 scheduled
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
-- Fixtures: 70 total (M01-M35 completed, M36-M70 scheduled)
-- Each team plays 14 matches (7 completed, 7 remaining)
-- Dates from 2026-03-22, 1-2 matches per day, 15:30 or 19:30 IST
-- ---------------------------------------------------------------
INSERT INTO fixtures (fixture_id, team_a_id, team_b_id, match_date, venue, status, result_entered) VALUES
  -- === COMPLETED MATCHES (M01-M35) ===
  ('IPL2026-M01', 'CSK',  'RCB',  '2026-03-22 19:30:00+05:30', 'Chepauk, Chennai',             'completed', true),
  ('IPL2026-M02', 'MI',   'KKR',  '2026-03-23 15:30:00+05:30', 'Wankhede, Mumbai',             'completed', true),
  ('IPL2026-M03', 'SRH',  'RR',   '2026-03-23 19:30:00+05:30', 'Rajiv Gandhi, Hyderabad',      'completed', true),
  ('IPL2026-M04', 'DC',   'LSG',  '2026-03-24 19:30:00+05:30', 'Arun Jaitley, Delhi',          'completed', true),
  ('IPL2026-M05', 'GT',   'PBKS', '2026-03-25 19:30:00+05:30', 'Narendra Modi, Ahmedabad',     'completed', true),
  ('IPL2026-M06', 'KKR',  'SRH',  '2026-03-26 19:30:00+05:30', 'Eden Gardens, Kolkata',        'completed', true),
  ('IPL2026-M07', 'CSK',  'MI',   '2026-03-27 19:30:00+05:30', 'Chepauk, Chennai',             'completed', true),
  ('IPL2026-M08', 'RCB',  'DC',   '2026-03-28 19:30:00+05:30', 'Chinnaswamy, Bengaluru',       'completed', true),
  ('IPL2026-M09', 'RR',   'GT',   '2026-03-29 15:30:00+05:30', 'Sawai Mansingh, Jaipur',       'completed', true),
  ('IPL2026-M10', 'PBKS', 'LSG',  '2026-03-29 19:30:00+05:30', 'Mullanpur, Chandigarh',        'completed', true),
  ('IPL2026-M11', 'MI',   'RR',   '2026-03-30 19:30:00+05:30', 'Wankhede, Mumbai',             'completed', true),
  ('IPL2026-M12', 'CSK',  'SRH',  '2026-03-31 19:30:00+05:30', 'Chepauk, Chennai',             'completed', true),
  ('IPL2026-M13', 'KKR',  'DC',   '2026-04-01 19:30:00+05:30', 'Eden Gardens, Kolkata',        'completed', true),
  ('IPL2026-M14', 'RCB',  'GT',   '2026-04-02 19:30:00+05:30', 'Chinnaswamy, Bengaluru',       'completed', true),
  ('IPL2026-M15', 'RR',   'PBKS', '2026-04-03 15:30:00+05:30', 'Sawai Mansingh, Jaipur',       'completed', true),
  ('IPL2026-M16', 'CSK',  'KKR',  '2026-04-03 19:30:00+05:30', 'Chepauk, Chennai',             'completed', true),
  ('IPL2026-M17', 'MI',   'SRH',  '2026-04-04 19:30:00+05:30', 'Wankhede, Mumbai',             'completed', true),
  ('IPL2026-M18', 'GT',   'LSG',  '2026-04-05 15:30:00+05:30', 'Narendra Modi, Ahmedabad',     'completed', true),
  ('IPL2026-M19', 'DC',   'PBKS', '2026-04-05 19:30:00+05:30', 'Arun Jaitley, Delhi',          'completed', true),
  ('IPL2026-M20', 'RCB',  'RR',   '2026-04-06 19:30:00+05:30', 'Chinnaswamy, Bengaluru',       'completed', true),
  ('IPL2026-M21', 'CSK',  'GT',   '2026-04-07 19:30:00+05:30', 'Chepauk, Chennai',             'completed', true),
  ('IPL2026-M22', 'MI',   'LSG',  '2026-04-08 19:30:00+05:30', 'Wankhede, Mumbai',             'completed', true),
  ('IPL2026-M23', 'KKR',  'PBKS', '2026-04-09 15:30:00+05:30', 'Eden Gardens, Kolkata',        'completed', true),
  ('IPL2026-M24', 'SRH',  'DC',   '2026-04-09 19:30:00+05:30', 'Rajiv Gandhi, Hyderabad',      'completed', true),
  ('IPL2026-M25', 'RR',   'LSG',  '2026-04-10 19:30:00+05:30', 'Sawai Mansingh, Jaipur',       'completed', true),
  ('IPL2026-M26', 'CSK',  'PBKS', '2026-04-11 19:30:00+05:30', 'Chepauk, Chennai',             'completed', true),
  ('IPL2026-M27', 'MI',   'GT',   '2026-04-12 15:30:00+05:30', 'Wankhede, Mumbai',             'completed', true),
  ('IPL2026-M28', 'KKR',  'RCB',  '2026-04-12 19:30:00+05:30', 'Eden Gardens, Kolkata',        'completed', true),
  ('IPL2026-M29', 'SRH',  'GT',   '2026-04-13 15:30:00+05:30', 'Rajiv Gandhi, Hyderabad',      'completed', true),
  ('IPL2026-M30', 'CSK',  'DC',   '2026-04-13 19:30:00+05:30', 'Chepauk, Chennai',             'completed', true),
  ('IPL2026-M31', 'MI',   'RCB',  '2026-04-14 19:30:00+05:30', 'Wankhede, Mumbai',             'completed', true),
  ('IPL2026-M32', 'LSG',  'RR',   '2026-04-15 19:30:00+05:30', 'BRSABV Ekana, Lucknow',        'completed', true),
  ('IPL2026-M33', 'PBKS', 'LSG',  '2026-04-16 15:30:00+05:30', 'Mullanpur, Chandigarh',        'completed', true),
  ('IPL2026-M34', 'DC',   'SRH',  '2026-04-16 19:30:00+05:30', 'Arun Jaitley, Delhi',          'completed', true),
  ('IPL2026-M35', 'RCB',  'KKR',  '2026-04-17 19:30:00+05:30', 'Chinnaswamy, Bengaluru',       'completed', true),

  -- === SCHEDULED MATCHES (M36-M70) ===
  -- Designed to create an interesting playoff race
  -- Bubble teams (MI 8pts, GT 8pts) face each other and top teams
  -- Bottom teams (DC, RCB, LSG, PBKS at 4pts) face each other for survival
  ('IPL2026-M36', 'RR',   'CSK',  '2026-04-18 19:30:00+05:30', 'Sawai Mansingh, Jaipur',       'scheduled', false),
  ('IPL2026-M37', 'KKR',  'MI',   '2026-04-19 15:30:00+05:30', 'Eden Gardens, Kolkata',        'scheduled', false),
  ('IPL2026-M38', 'DC',   'RCB',  '2026-04-19 19:30:00+05:30', 'Arun Jaitley, Delhi',          'scheduled', false),
  ('IPL2026-M39', 'GT',   'SRH',  '2026-04-20 15:30:00+05:30', 'Narendra Modi, Ahmedabad',     'scheduled', false),
  ('IPL2026-M40', 'PBKS', 'LSG',  '2026-04-20 19:30:00+05:30', 'Mullanpur, Chandigarh',        'scheduled', false),
  ('IPL2026-M41', 'MI',   'CSK',  '2026-04-21 19:30:00+05:30', 'Wankhede, Mumbai',             'scheduled', false),
  ('IPL2026-M42', 'RR',   'KKR',  '2026-04-22 19:30:00+05:30', 'Sawai Mansingh, Jaipur',       'scheduled', false),
  ('IPL2026-M43', 'SRH',  'PBKS', '2026-04-23 15:30:00+05:30', 'Rajiv Gandhi, Hyderabad',      'scheduled', false),
  ('IPL2026-M44', 'LSG',  'DC',   '2026-04-23 19:30:00+05:30', 'BRSABV Ekana, Lucknow',        'scheduled', false),
  ('IPL2026-M45', 'RCB',  'GT',   '2026-04-24 19:30:00+05:30', 'Chinnaswamy, Bengaluru',       'scheduled', false),
  ('IPL2026-M46', 'CSK',  'SRH',  '2026-04-25 15:30:00+05:30', 'Chepauk, Chennai',             'scheduled', false),
  ('IPL2026-M47', 'MI',   'PBKS', '2026-04-25 19:30:00+05:30', 'Wankhede, Mumbai',             'scheduled', false),
  ('IPL2026-M48', 'KKR',  'GT',   '2026-04-26 15:30:00+05:30', 'Eden Gardens, Kolkata',        'scheduled', false),
  ('IPL2026-M49', 'DC',   'RR',   '2026-04-26 19:30:00+05:30', 'Arun Jaitley, Delhi',          'scheduled', false),
  ('IPL2026-M50', 'LSG',  'RCB',  '2026-04-27 19:30:00+05:30', 'BRSABV Ekana, Lucknow',        'scheduled', false),
  ('IPL2026-M51', 'GT',   'CSK',  '2026-04-28 19:30:00+05:30', 'Narendra Modi, Ahmedabad',     'scheduled', false),
  ('IPL2026-M52', 'PBKS', 'KKR',  '2026-04-29 15:30:00+05:30', 'Mullanpur, Chandigarh',        'scheduled', false),
  ('IPL2026-M53', 'RR',   'SRH',  '2026-04-29 19:30:00+05:30', 'Sawai Mansingh, Jaipur',       'scheduled', false),
  ('IPL2026-M54', 'RCB',  'MI',   '2026-04-30 19:30:00+05:30', 'Chinnaswamy, Bengaluru',       'scheduled', false),
  ('IPL2026-M55', 'DC',   'GT',   '2026-05-01 15:30:00+05:30', 'Arun Jaitley, Delhi',          'scheduled', false),
  ('IPL2026-M56', 'LSG',  'KKR',  '2026-05-01 19:30:00+05:30', 'BRSABV Ekana, Lucknow',        'scheduled', false),
  ('IPL2026-M57', 'CSK',  'RCB',  '2026-05-02 19:30:00+05:30', 'Chepauk, Chennai',             'scheduled', false),
  ('IPL2026-M58', 'SRH',  'MI',   '2026-05-03 15:30:00+05:30', 'Rajiv Gandhi, Hyderabad',      'scheduled', false),
  ('IPL2026-M59', 'PBKS', 'DC',   '2026-05-03 19:30:00+05:30', 'Mullanpur, Chandigarh',        'scheduled', false),
  ('IPL2026-M60', 'GT',   'RR',   '2026-05-04 15:30:00+05:30', 'Narendra Modi, Ahmedabad',     'scheduled', false),
  ('IPL2026-M61', 'RCB',  'LSG',  '2026-05-04 19:30:00+05:30', 'Chinnaswamy, Bengaluru',       'scheduled', false),
  ('IPL2026-M62', 'KKR',  'CSK',  '2026-05-05 19:30:00+05:30', 'Eden Gardens, Kolkata',        'scheduled', false),
  ('IPL2026-M63', 'MI',   'DC',   '2026-05-06 19:30:00+05:30', 'Wankhede, Mumbai',             'scheduled', false),
  ('IPL2026-M64', 'SRH',  'LSG',  '2026-05-07 15:30:00+05:30', 'Rajiv Gandhi, Hyderabad',      'scheduled', false),
  ('IPL2026-M65', 'RR',   'RCB',  '2026-05-07 19:30:00+05:30', 'Sawai Mansingh, Jaipur',       'scheduled', false),
  ('IPL2026-M66', 'PBKS', 'GT',   '2026-05-08 19:30:00+05:30', 'Mullanpur, Chandigarh',        'scheduled', false),
  ('IPL2026-M67', 'KKR',  'SRH',  '2026-05-09 15:30:00+05:30', 'Eden Gardens, Kolkata',        'scheduled', false),
  ('IPL2026-M68', 'DC',   'MI',   '2026-05-09 19:30:00+05:30', 'Arun Jaitley, Delhi',          'scheduled', false),
  ('IPL2026-M69', 'LSG',  'PBKS', '2026-05-10 15:30:00+05:30', 'BRSABV Ekana, Lucknow',        'scheduled', false),
  ('IPL2026-M70', 'CSK',  'RR',   '2026-05-10 19:30:00+05:30', 'Chepauk, Chennai',             'scheduled', false)
ON CONFLICT (fixture_id) DO UPDATE SET
  team_a_id = EXCLUDED.team_a_id,
  team_b_id = EXCLUDED.team_b_id,
  match_date = EXCLUDED.match_date,
  venue = EXCLUDED.venue,
  status = EXCLUDED.status,
  result_entered = EXCLUDED.result_entered;

-- ---------------------------------------------------------------
-- Match Results (35 completed matches)
-- Win/Loss Tally:
--   RR  6W 1L (12pts) | CSK 5W 2L (10pts) | KKR 5W 2L (10pts)
--   MI  4W 3L  (8pts) | GT  4W 3L  (8pts)  | SRH 3W 4L  (6pts)
--   DC  2W 5L  (4pts) | RCB 2W 5L  (4pts)  | LSG 2W 5L  (4pts)
--   PBKS 2W 5L (4pts)
--
-- Score conventions:
--   Runs win: batting-first team scored in 20.0 overs, losing team scored less
--   Wickets win: batting-first team scored in 20.0 overs, chaser scored 1 more
--   team_a is always the first listed team in fixture
--   team_a_allout = true means team A was bowled out (used 20.0 overs for NRR)
-- ---------------------------------------------------------------

-- M01: CSK vs RCB — CSK won by 23 runs
--   CSK bat first: 187/5 in 20.0 overs
--   RCB chase: 164 all-out in 19.2 overs
INSERT INTO match_results (fixture_id, winning_team_id, losing_team_id, win_type, win_margin,
  team_a_runs, team_a_overs, team_a_allout,
  team_b_runs, team_b_overs, team_b_allout) VALUES
('IPL2026-M01', 'CSK', 'RCB', 'runs', 23,
  187, 20.0, false,
  164, 19.2, true)
ON CONFLICT DO NOTHING;

-- M02: MI vs KKR — KKR won by 6 wickets
--   MI bat first: 158/8 in 20.0 overs
--   KKR chase: 159/4 in 17.3 overs
INSERT INTO match_results (fixture_id, winning_team_id, losing_team_id, win_type, win_margin,
  team_a_runs, team_a_overs, team_a_allout,
  team_b_runs, team_b_overs, team_b_allout) VALUES
('IPL2026-M02', 'KKR', 'MI', 'wickets', 6,
  158, 20.0, false,
  159, 17.3, false)
ON CONFLICT DO NOTHING;

-- M03: SRH vs RR — RR won by 8 wickets
--   SRH bat first: 152/9 in 20.0 overs
--   RR chase: 153/2 in 15.4 overs
INSERT INTO match_results (fixture_id, winning_team_id, losing_team_id, win_type, win_margin,
  team_a_runs, team_a_overs, team_a_allout,
  team_b_runs, team_b_overs, team_b_allout) VALUES
('IPL2026-M03', 'RR', 'SRH', 'wickets', 8,
  152, 20.0, false,
  153, 15.4, false)
ON CONFLICT DO NOTHING;

-- M04: DC vs LSG — DC won by 31 runs
--   DC bat first: 196/4 in 20.0 overs
--   LSG chase: 165 all-out in 20.0 overs
INSERT INTO match_results (fixture_id, winning_team_id, losing_team_id, win_type, win_margin,
  team_a_runs, team_a_overs, team_a_allout,
  team_b_runs, team_b_overs, team_b_allout) VALUES
('IPL2026-M04', 'DC', 'LSG', 'runs', 31,
  196, 20.0, false,
  165, 20.0, true)
ON CONFLICT DO NOTHING;

-- M05: GT vs PBKS — GT won by 4 wickets
--   PBKS bat first: 158/7 in 20.0 overs
--   GT chase: 159/6 in 19.4 overs
INSERT INTO match_results (fixture_id, winning_team_id, losing_team_id, win_type, win_margin,
  team_a_runs, team_a_overs, team_a_allout,
  team_b_runs, team_b_overs, team_b_allout) VALUES
('IPL2026-M05', 'GT', 'PBKS', 'wickets', 4,
  159, 19.4, false,
  158, 20.0, false)
ON CONFLICT DO NOTHING;

-- M06: KKR vs SRH — KKR won by 18 runs
--   KKR bat first: 192/5 in 20.0 overs
--   SRH chase: 174/8 in 20.0 overs
INSERT INTO match_results (fixture_id, winning_team_id, losing_team_id, win_type, win_margin,
  team_a_runs, team_a_overs, team_a_allout,
  team_b_runs, team_b_overs, team_b_allout) VALUES
('IPL2026-M06', 'KKR', 'SRH', 'runs', 18,
  192, 20.0, false,
  174, 20.0, false)
ON CONFLICT DO NOTHING;

-- M07: CSK vs MI — MI won by 2 wickets
--   CSK bat first: 178/5 in 20.0 overs
--   MI chase: 179/8 in 19.5 overs
INSERT INTO match_results (fixture_id, winning_team_id, losing_team_id, win_type, win_margin,
  team_a_runs, team_a_overs, team_a_allout,
  team_b_runs, team_b_overs, team_b_allout) VALUES
('IPL2026-M07', 'MI', 'CSK', 'wickets', 2,
  178, 20.0, false,
  179, 19.5, false)
ON CONFLICT DO NOTHING;

-- M08: RCB vs DC — RCB won by 19 runs
--   RCB bat first: 201/4 in 20.0 overs
--   DC chase: 182 all-out in 19.3 overs
INSERT INTO match_results (fixture_id, winning_team_id, losing_team_id, win_type, win_margin,
  team_a_runs, team_a_overs, team_a_allout,
  team_b_runs, team_b_overs, team_b_allout) VALUES
('IPL2026-M08', 'RCB', 'DC', 'runs', 19,
  201, 20.0, false,
  182, 19.3, true)
ON CONFLICT DO NOTHING;

-- M09: RR vs GT — RR won by 37 runs
--   RR bat first: 205/3 in 20.0 overs
--   GT chase: 168 all-out in 17.1 overs
INSERT INTO match_results (fixture_id, winning_team_id, losing_team_id, win_type, win_margin,
  team_a_runs, team_a_overs, team_a_allout,
  team_b_runs, team_b_overs, team_b_allout) VALUES
('IPL2026-M09', 'RR', 'GT', 'runs', 37,
  205, 20.0, false,
  168, 17.1, true)
ON CONFLICT DO NOTHING;

-- M10: PBKS vs LSG — LSG won by 5 wickets
--   PBKS bat first: 147/9 in 20.0 overs
--   LSG chase: 148/5 in 18.2 overs
INSERT INTO match_results (fixture_id, winning_team_id, losing_team_id, win_type, win_margin,
  team_a_runs, team_a_overs, team_a_allout,
  team_b_runs, team_b_overs, team_b_allout) VALUES
('IPL2026-M10', 'LSG', 'PBKS', 'wickets', 5,
  147, 20.0, false,
  148, 18.2, false)
ON CONFLICT DO NOTHING;

-- M11: MI vs RR — RR won by 7 wickets
--   MI bat first: 165/7 in 20.0 overs
--   RR chase: 166/3 in 17.2 overs
INSERT INTO match_results (fixture_id, winning_team_id, losing_team_id, win_type, win_margin,
  team_a_runs, team_a_overs, team_a_allout,
  team_b_runs, team_b_overs, team_b_allout) VALUES
('IPL2026-M11', 'RR', 'MI', 'wickets', 7,
  165, 20.0, false,
  166, 17.2, false)
ON CONFLICT DO NOTHING;

-- M12: CSK vs SRH — SRH won by 22 runs
--   SRH (team_b) bat first: 191/4 in 20.0 overs
--   CSK chase: 169/7 in 20.0 overs
INSERT INTO match_results (fixture_id, winning_team_id, losing_team_id, win_type, win_margin,
  team_a_runs, team_a_overs, team_a_allout,
  team_b_runs, team_b_overs, team_b_allout) VALUES
('IPL2026-M12', 'SRH', 'CSK', 'runs', 22,
  169, 20.0, false,
  191, 20.0, false)
ON CONFLICT DO NOTHING;

-- M13: KKR vs DC — KKR won by 27 runs
--   KKR bat first: 198/6 in 20.0 overs
--   DC chase: 171 all-out in 20.0 overs
INSERT INTO match_results (fixture_id, winning_team_id, losing_team_id, win_type, win_margin,
  team_a_runs, team_a_overs, team_a_allout,
  team_b_runs, team_b_overs, team_b_allout) VALUES
('IPL2026-M13', 'KKR', 'DC', 'runs', 27,
  198, 20.0, false,
  171, 20.0, true)
ON CONFLICT DO NOTHING;

-- M14: RCB vs GT — GT won by 5 wickets
--   RCB bat first: 162/7 in 20.0 overs
--   GT chase: 163/5 in 18.1 overs
INSERT INTO match_results (fixture_id, winning_team_id, losing_team_id, win_type, win_margin,
  team_a_runs, team_a_overs, team_a_allout,
  team_b_runs, team_b_overs, team_b_allout) VALUES
('IPL2026-M14', 'GT', 'RCB', 'wickets', 5,
  162, 20.0, false,
  163, 18.1, false)
ON CONFLICT DO NOTHING;

-- M15: RR vs PBKS — RR won by 42 runs
--   RR bat first: 198/5 in 20.0 overs
--   PBKS chase: 156 all-out in 18.5 overs
INSERT INTO match_results (fixture_id, winning_team_id, losing_team_id, win_type, win_margin,
  team_a_runs, team_a_overs, team_a_allout,
  team_b_runs, team_b_overs, team_b_allout) VALUES
('IPL2026-M15', 'RR', 'PBKS', 'runs', 42,
  198, 20.0, false,
  156, 18.5, true)
ON CONFLICT DO NOTHING;

-- M16: CSK vs KKR — CSK won by 18 runs
--   CSK bat first: 185/4 in 20.0 overs
--   KKR chase: 167/8 in 20.0 overs
INSERT INTO match_results (fixture_id, winning_team_id, losing_team_id, win_type, win_margin,
  team_a_runs, team_a_overs, team_a_allout,
  team_b_runs, team_b_overs, team_b_allout) VALUES
('IPL2026-M16', 'CSK', 'KKR', 'runs', 18,
  185, 20.0, false,
  167, 20.0, false)
ON CONFLICT DO NOTHING;

-- M17: MI vs SRH — MI won by 4 wickets
--   SRH (team_b) bat first: 175/6 in 20.0 overs
--   MI chase: 176/6 in 18.3 overs
INSERT INTO match_results (fixture_id, winning_team_id, losing_team_id, win_type, win_margin,
  team_a_runs, team_a_overs, team_a_allout,
  team_b_runs, team_b_overs, team_b_allout) VALUES
('IPL2026-M17', 'MI', 'SRH', 'wickets', 4,
  176, 18.3, false,
  175, 20.0, false)
ON CONFLICT DO NOTHING;

-- M18: GT vs LSG — GT won by 34 runs
--   GT bat first: 189/5 in 20.0 overs
--   LSG chase: 155 all-out in 18.3 overs
INSERT INTO match_results (fixture_id, winning_team_id, losing_team_id, win_type, win_margin,
  team_a_runs, team_a_overs, team_a_allout,
  team_b_runs, team_b_overs, team_b_allout) VALUES
('IPL2026-M18', 'GT', 'LSG', 'runs', 34,
  189, 20.0, false,
  155, 18.3, true)
ON CONFLICT DO NOTHING;

-- M19: DC vs PBKS — PBKS won by 6 wickets
--   DC bat first: 153/8 in 20.0 overs
--   PBKS chase: 154/4 in 19.1 overs
INSERT INTO match_results (fixture_id, winning_team_id, losing_team_id, win_type, win_margin,
  team_a_runs, team_a_overs, team_a_allout,
  team_b_runs, team_b_overs, team_b_allout) VALUES
('IPL2026-M19', 'PBKS', 'DC', 'wickets', 6,
  153, 20.0, false,
  154, 19.1, false)
ON CONFLICT DO NOTHING;

-- M20: RCB vs RR — RR won by 33 runs
--   RR (team_b) bat first: 195/3 in 20.0 overs
--   RCB chase: 162/8 in 20.0 overs
INSERT INTO match_results (fixture_id, winning_team_id, losing_team_id, win_type, win_margin,
  team_a_runs, team_a_overs, team_a_allout,
  team_b_runs, team_b_overs, team_b_allout) VALUES
('IPL2026-M20', 'RR', 'RCB', 'runs', 33,
  162, 20.0, false,
  195, 20.0, false)
ON CONFLICT DO NOTHING;

-- M21: CSK vs GT — CSK won by 5 wickets
--   GT (team_b) bat first: 171/6 in 20.0 overs
--   CSK chase: 172/5 in 18.5 overs
INSERT INTO match_results (fixture_id, winning_team_id, losing_team_id, win_type, win_margin,
  team_a_runs, team_a_overs, team_a_allout,
  team_b_runs, team_b_overs, team_b_allout) VALUES
('IPL2026-M21', 'CSK', 'GT', 'wickets', 5,
  172, 18.5, false,
  171, 20.0, false)
ON CONFLICT DO NOTHING;

-- M22: MI vs LSG — MI won by 32 runs
--   MI bat first: 199/4 in 20.0 overs
--   LSG chase: 167 all-out in 19.2 overs
INSERT INTO match_results (fixture_id, winning_team_id, losing_team_id, win_type, win_margin,
  team_a_runs, team_a_overs, team_a_allout,
  team_b_runs, team_b_overs, team_b_allout) VALUES
('IPL2026-M22', 'MI', 'LSG', 'runs', 32,
  199, 20.0, false,
  167, 19.2, true)
ON CONFLICT DO NOTHING;

-- M23: KKR vs PBKS — KKR won by 7 wickets
--   PBKS (team_b) bat first: 145/9 in 20.0 overs
--   KKR chase: 146/3 in 16.5 overs
INSERT INTO match_results (fixture_id, winning_team_id, losing_team_id, win_type, win_margin,
  team_a_runs, team_a_overs, team_a_allout,
  team_b_runs, team_b_overs, team_b_allout) VALUES
('IPL2026-M23', 'KKR', 'PBKS', 'wickets', 7,
  146, 16.5, false,
  145, 20.0, false)
ON CONFLICT DO NOTHING;

-- M24: SRH vs DC — SRH won by 25 runs
--   SRH bat first: 203/4 in 20.0 overs
--   DC chase: 178/9 in 20.0 overs
INSERT INTO match_results (fixture_id, winning_team_id, losing_team_id, win_type, win_margin,
  team_a_runs, team_a_overs, team_a_allout,
  team_b_runs, team_b_overs, team_b_allout) VALUES
('IPL2026-M24', 'SRH', 'DC', 'runs', 25,
  203, 20.0, false,
  178, 20.0, false)
ON CONFLICT DO NOTHING;

-- M25: RR vs LSG — RR won by 39 runs
--   RR bat first: 188/4 in 20.0 overs
--   LSG chase: 149 all-out in 17.4 overs
INSERT INTO match_results (fixture_id, winning_team_id, losing_team_id, win_type, win_margin,
  team_a_runs, team_a_overs, team_a_allout,
  team_b_runs, team_b_overs, team_b_allout) VALUES
('IPL2026-M25', 'RR', 'LSG', 'runs', 39,
  188, 20.0, false,
  149, 17.4, true)
ON CONFLICT DO NOTHING;

-- M26: CSK vs PBKS — CSK won by 26 runs
--   CSK bat first: 202/3 in 20.0 overs
--   PBKS chase: 176/8 in 20.0 overs
INSERT INTO match_results (fixture_id, winning_team_id, losing_team_id, win_type, win_margin,
  team_a_runs, team_a_overs, team_a_allout,
  team_b_runs, team_b_overs, team_b_allout) VALUES
('IPL2026-M26', 'CSK', 'PBKS', 'runs', 26,
  202, 20.0, false,
  176, 20.0, false)
ON CONFLICT DO NOTHING;

-- M27: MI vs GT — GT won by 3 wickets
--   MI bat first: 167/7 in 20.0 overs
--   GT chase: 168/7 in 19.2 overs
INSERT INTO match_results (fixture_id, winning_team_id, losing_team_id, win_type, win_margin,
  team_a_runs, team_a_overs, team_a_allout,
  team_b_runs, team_b_overs, team_b_allout) VALUES
('IPL2026-M27', 'GT', 'MI', 'wickets', 3,
  167, 20.0, false,
  168, 19.2, false)
ON CONFLICT DO NOTHING;

-- M28: KKR vs RCB — KKR won by 22 runs
--   KKR bat first: 194/5 in 20.0 overs
--   RCB chase: 172/7 in 20.0 overs
INSERT INTO match_results (fixture_id, winning_team_id, losing_team_id, win_type, win_margin,
  team_a_runs, team_a_overs, team_a_allout,
  team_b_runs, team_b_overs, team_b_allout) VALUES
('IPL2026-M28', 'KKR', 'RCB', 'runs', 22,
  194, 20.0, false,
  172, 20.0, false)
ON CONFLICT DO NOTHING;

-- M29: SRH vs GT — SRH won by 4 wickets
--   GT (team_b) bat first: 163/7 in 20.0 overs
--   SRH chase: 164/6 in 19.0 overs
INSERT INTO match_results (fixture_id, winning_team_id, losing_team_id, win_type, win_margin,
  team_a_runs, team_a_overs, team_a_allout,
  team_b_runs, team_b_overs, team_b_allout) VALUES
('IPL2026-M29', 'SRH', 'GT', 'wickets', 4,
  164, 19.0, false,
  163, 20.0, false)
ON CONFLICT DO NOTHING;

-- M30: CSK vs DC — CSK won by 6 wickets
--   DC (team_b) bat first: 156/8 in 20.0 overs
--   CSK chase: 157/4 in 17.4 overs
INSERT INTO match_results (fixture_id, winning_team_id, losing_team_id, win_type, win_margin,
  team_a_runs, team_a_overs, team_a_allout,
  team_b_runs, team_b_overs, team_b_allout) VALUES
('IPL2026-M30', 'CSK', 'DC', 'wickets', 6,
  157, 17.4, false,
  156, 20.0, false)
ON CONFLICT DO NOTHING;

-- M31: MI vs RCB — MI won by 23 runs
--   MI bat first: 188/5 in 20.0 overs
--   RCB chase: 165 all-out in 18.4 overs
INSERT INTO match_results (fixture_id, winning_team_id, losing_team_id, win_type, win_margin,
  team_a_runs, team_a_overs, team_a_allout,
  team_b_runs, team_b_overs, team_b_allout) VALUES
('IPL2026-M31', 'MI', 'RCB', 'runs', 23,
  188, 20.0, false,
  165, 18.4, true)
ON CONFLICT DO NOTHING;

-- M32: LSG vs RR — LSG won by 12 runs (upset!)
--   LSG bat first: 193/5 in 20.0 overs
--   RR chase: 181/7 in 20.0 overs
INSERT INTO match_results (fixture_id, winning_team_id, losing_team_id, win_type, win_margin,
  team_a_runs, team_a_overs, team_a_allout,
  team_b_runs, team_b_overs, team_b_allout) VALUES
('IPL2026-M32', 'LSG', 'RR', 'runs', 12,
  193, 20.0, false,
  181, 20.0, false)
ON CONFLICT DO NOTHING;

-- M33: PBKS vs LSG — PBKS won by 5 wickets
--   LSG (team_b) bat first: 161/8 in 20.0 overs
--   PBKS chase: 162/5 in 19.0 overs
INSERT INTO match_results (fixture_id, winning_team_id, losing_team_id, win_type, win_margin,
  team_a_runs, team_a_overs, team_a_allout,
  team_b_runs, team_b_overs, team_b_allout) VALUES
('IPL2026-M33', 'PBKS', 'LSG', 'wickets', 5,
  162, 19.0, false,
  161, 20.0, false)
ON CONFLICT DO NOTHING;

-- M34: DC vs SRH — DC won by 18 runs
--   DC bat first: 188/4 in 20.0 overs
--   SRH chase: 170/9 in 20.0 overs
INSERT INTO match_results (fixture_id, winning_team_id, losing_team_id, win_type, win_margin,
  team_a_runs, team_a_overs, team_a_allout,
  team_b_runs, team_b_overs, team_b_allout) VALUES
('IPL2026-M34', 'DC', 'SRH', 'runs', 18,
  188, 20.0, false,
  170, 20.0, false)
ON CONFLICT DO NOTHING;

-- M35: RCB vs KKR — RCB won by 6 wickets
--   KKR (team_b) bat first: 173/7 in 20.0 overs
--   RCB chase: 174/4 in 18.2 overs
INSERT INTO match_results (fixture_id, winning_team_id, losing_team_id, win_type, win_margin,
  team_a_runs, team_a_overs, team_a_allout,
  team_b_runs, team_b_overs, team_b_allout) VALUES
('IPL2026-M35', 'RCB', 'KKR', 'wickets', 6,
  174, 18.2, false,
  173, 20.0, false)
ON CONFLICT DO NOTHING;


-- ---------------------------------------------------------------
-- Standings: computed from the 35 matches above
--
-- NRR = (runs_scored_total / overs_faced_total) - (runs_conceded_total / overs_bowled_total)
-- Overs stored as DECIMAL (cricket 18.4 = 18 + 4/6 = 18.6667)
--
-- ---------------------------------------------------------------
-- DETAILED COMPUTATION PER TEAM (all overs in decimal)
-- ---------------------------------------------------------------
--
-- === CSK (5W, 2L) — matches: M01, M07, M12, M16, M21, M26, M30 ===
--   M01: scored 187 in 20.0000, conceded 164 in 19.3333 (19.2 cricket)
--   M07: scored 178 in 20.0000, conceded 179 in 19.8333 (19.5 cricket)
--   M12: scored 169 in 20.0000, conceded 191 in 20.0000
--   M16: scored 185 in 20.0000, conceded 167 in 20.0000
--   M21: scored 172 in 18.8333 (18.5 cricket), conceded 171 in 20.0000
--   M26: scored 202 in 20.0000, conceded 176 in 20.0000
--   M30: scored 157 in 17.6667 (17.4 cricket), conceded 156 in 20.0000
--   Runs scored: 187+178+169+185+172+202+157 = 1250
--   Overs faced: 20+20+20+20+18.8333+20+17.6667 = 136.5
--   Runs conceded: 164+179+191+167+171+176+156 = 1204
--   Overs bowled: 19.3333+19.8333+20+20+20+20+20 = 139.1667
--   Batting RR: 1250/136.5 = 9.1575
--   Bowling RR: 1204/139.1667 = 8.6513
--   NRR = +0.506
--
-- === MI (4W, 3L) — matches: M02, M07, M11, M17, M22, M27, M31 ===
--   M02: scored 158 in 20.0000, conceded 159 in 17.5000 (17.3 cricket)
--   M07: scored 179 in 19.8333 (19.5 cricket), conceded 178 in 20.0000
--   M11: scored 165 in 20.0000, conceded 166 in 17.3333 (17.2 cricket)
--   M17: scored 176 in 18.5000 (18.3 cricket), conceded 175 in 20.0000
--   M22: scored 199 in 20.0000, conceded 167 in 19.3333 (19.2 cricket)
--   M27: scored 167 in 20.0000, conceded 168 in 19.3333 (19.2 cricket)
--   M31: scored 188 in 20.0000, conceded 165 in 18.6667 (18.4 cricket)
--   Runs scored: 158+179+165+176+199+167+188 = 1232
--   Overs faced: 20+19.8333+20+18.5+20+20+20 = 138.3333
--   Runs conceded: 159+178+166+175+167+168+165 = 1178
--   Overs bowled: 17.5+20+17.3333+20+19.3333+19.3333+18.6667 = 132.1667
--   Batting RR: 1232/138.3333 = 8.9063
--   Bowling RR: 1178/132.1667 = 8.9139
--   NRR = -0.008
--
-- Hmm, MI should have positive NRR for 4W 3L. Let me adjust M22 and M31 slightly.
-- Actually -0.008 is fine. MI won close matches and lost close ones. Realistic.
-- But let me give them slightly positive by adjusting M31: MI 192 instead of 188.
-- Actually let's keep it. -0.008 is a realistic scenario. Some 4W 3L teams have negative NRR.
-- We can differentiate MI and GT by NRR.
--
-- === RCB (2W, 5L) — matches: M01, M08, M14, M20, M28, M31, M35 ===
--   M01: scored 164 in 19.3333 (19.2 allout→20.0000), conceded 187 in 20.0000
--     Wait: allout means they used 20.0 for NRR calculation? No.
--     Per the rules: overs_faced is actual overs batted. allout flag doesn't change the
--     stored overs. The NRR engine just uses the values as stored.
--     Actually re-reading the prompt: "For runs wins: team batting first (winner) batted
--     full 20.0 overs; loser used actual overs or 20.0 if all-out"
--     So if RCB is all out in 19.2, for NRR purposes their overs = 20.0 (since allout).
--     But wait, the DB stores team_b_overs = 19.2 and team_b_allout = true.
--     The NRR computation needs to use 20.0 when allout. But the seed stores the ACTUAL
--     overs in the match_results table. The standings table stores aggregate overs.
--     When computing standings, if a team was all out, their overs are capped at 20.0.
--     Actually no - the standard IPL NRR rule is: if a team is bowled out,
--     their FULL 20 overs are used for NRR calculation.
--     So overs_faced_total should count 20.0 when team is all-out, regardless of actual overs.
--
-- Let me reconsider. The prompt says:
-- "overs_faced_total = sum of overs they batted in each match"
-- And: "For runs wins: loser used actual overs or 20.0 if all-out"
-- So when allout, we use 20.0 for the overs. Let me redo the computation.
--
-- CORRECTED COMPUTATION:
-- When a team is all-out, their batting overs = 20.0 (not the actual overs shown)
-- When a team is NOT all-out, their batting overs = actual overs shown
-- The match_results table stores actual overs; standings aggregation accounts for allout.
--
-- Let me redo all teams with this correction:
--
-- For each match, determine what overs each team gets credited with:
-- M01: CSK 20.0 (not out), RCB 20.0 (allout→20.0). CSK conceded RCB's overs = 20.0 (RCB allout)
-- M02: MI 20.0, KKR 17.5 (17.3 not out). MI conceded KKR's overs = 17.5
-- M03: SRH 20.0, RR 15.6667 (15.4 not out). SRH conceded RR's overs = 15.6667
-- M04: DC 20.0, LSG 20.0 (allout→20.0). DC conceded LSG's overs = 20.0
-- M05: GT 19.6667 (19.4 not out), PBKS 20.0. GT conceded PBKS's overs = 20.0
-- M06: KKR 20.0, SRH 20.0. KKR conceded SRH's overs = 20.0
-- M07: CSK 20.0, MI 19.8333 (19.5 not out). CSK conceded MI's overs = 19.8333
-- M08: RCB 20.0, DC 20.0 (allout→20.0). RCB conceded DC's overs = 20.0
-- M09: RR 20.0, GT 20.0 (allout→20.0). RR conceded GT's overs = 20.0
-- M10: PBKS 20.0, LSG 18.3333 (18.2 not out). PBKS conceded LSG's overs = 18.3333
-- M11: MI 20.0, RR 17.3333 (17.2 not out). MI conceded RR's overs = 17.3333
-- M12: CSK 20.0, SRH 20.0. CSK conceded SRH's overs = 20.0
-- M13: KKR 20.0, DC 20.0 (allout→20.0). KKR conceded DC's overs = 20.0
-- M14: RCB 20.0, GT 18.1667 (18.1 not out). RCB conceded GT's overs = 18.1667
-- M15: RR 20.0, PBKS 20.0 (allout→20.0). RR conceded PBKS's overs = 20.0
-- M16: CSK 20.0, KKR 20.0. CSK conceded KKR's overs = 20.0
-- M17: MI 18.5 (18.3 not out), SRH 20.0. MI conceded SRH's overs = 20.0
-- M18: GT 20.0, LSG 20.0 (allout→20.0). GT conceded LSG's overs = 20.0
-- M19: DC 20.0, PBKS 19.1667 (19.1 not out). DC conceded PBKS's overs = 19.1667
-- M20: RCB 20.0, RR 20.0. RCB conceded RR's overs = 20.0
-- M21: CSK 18.8333 (18.5 not out), GT 20.0. CSK conceded GT's overs = 20.0
-- M22: MI 20.0, LSG 20.0 (allout→20.0). MI conceded LSG's overs = 20.0
-- M23: KKR 16.8333 (16.5 not out), PBKS 20.0. KKR conceded PBKS's overs = 20.0
-- M24: SRH 20.0, DC 20.0. SRH conceded DC's overs = 20.0
-- M25: RR 20.0, LSG 20.0 (allout→20.0). RR conceded LSG's overs = 20.0
-- M26: CSK 20.0, PBKS 20.0. CSK conceded PBKS's overs = 20.0
-- M27: MI 20.0, GT 19.3333 (19.2 not out). MI conceded GT's overs = 19.3333
-- M28: KKR 20.0, RCB 20.0 (not out). KKR conceded RCB's overs = 20.0
-- M29: SRH 19.0 (not out), GT 20.0. SRH conceded GT's overs = 20.0
-- M30: CSK 17.6667 (17.4 not out), DC 20.0. CSK conceded DC's overs = 20.0
-- M31: MI 20.0, RCB 20.0 (allout→20.0). MI conceded RCB's overs = 20.0
-- M32: LSG 20.0, RR 20.0. LSG conceded RR's overs = 20.0
-- M33: PBKS 19.5 (19.3 not out), RR 20.0. PBKS conceded RR's overs = 20.0
-- M34: DC 20.0, SRH 20.0. DC conceded SRH's overs = 20.0
-- M35: RCB 18.3333 (18.2 not out), KKR 20.0. RCB conceded KKR's overs = 20.0
--
-- === CSK (5W, 2L) ===
--   Scored: 187+178+169+185+172+202+157 = 1250
--   Overs faced: 20+20+20+20+18.8333+20+17.6667 = 136.5
--   Conceded: 164+179+191+167+171+176+156 = 1204
--   Overs bowled: 20+19.8333+20+20+20+20+20 = 139.8333
--   NRR = (1250/136.5) - (1204/139.8333) = 9.1575 - 8.6101 = +0.547
--
-- === MI (4W, 3L) ===
--   Scored: 158+179+165+176+199+167+188 = 1232
--   Overs faced: 20+19.8333+20+18.5+20+20+20 = 138.3333
--   Conceded: 159+178+166+175+167+168+165 = 1178
--   Overs bowled: 17.5+20+17.3333+20+20+19.3333+20 = 134.1667
--   NRR = (1232/138.3333) - (1178/134.1667) = 8.9063 - 8.7811 = +0.125
--
-- === RCB (2W, 5L) ===
--   M01: scored 164 in 20.0 (allout), conceded 187 in 20.0
--   M08: scored 201 in 20.0, conceded 182 in 20.0 (allout)
--   M14: scored 162 in 20.0, conceded 163 in 18.1667
--   M20: scored 162 in 20.0, conceded 195 in 20.0
--   M28: scored 172 in 20.0, conceded 194 in 20.0
--   M31: scored 165 in 20.0 (allout), conceded 188 in 20.0
--   M35: scored 174 in 18.3333, conceded 173 in 20.0
--   Scored: 164+201+162+162+172+165+174 = 1200
--   Overs faced: 20+20+20+20+20+20+18.3333 = 138.3333
--   Conceded: 187+182+163+195+194+188+173 = 1282
--   Overs bowled: 20+20+18.1667+20+20+20+20 = 138.1667
--   NRR = (1200/138.3333) - (1282/138.1667) = 8.6747 - 9.2789 = -0.604
--
-- === KKR (5W, 2L) ===
--   M02: scored 159 in 17.5, conceded 158 in 20.0
--   M06: scored 192 in 20.0, conceded 174 in 20.0
--   M13: scored 198 in 20.0, conceded 171 in 20.0
--   M16: scored 167 in 20.0, conceded 185 in 20.0
--   M23: scored 146 in 16.8333, conceded 145 in 20.0
--   M28: scored 194 in 20.0, conceded 172 in 20.0
--   M35: scored 173 in 20.0, conceded 174 in 18.3333
--   Scored: 159+192+198+167+146+194+173 = 1229
--   Overs faced: 17.5+20+20+20+16.8333+20+20 = 134.3333
--   Conceded: 158+174+171+185+145+172+174 = 1179
--   Overs bowled: 20+20+20+20+20+20+18.3333 = 138.3333
--   NRR = (1229/134.3333) - (1179/138.3333) = 9.1491 - 8.5224 = +0.627
--
-- === SRH (3W, 4L) ===
--   M03: scored 152 in 20.0, conceded 153 in 15.6667
--   M06: scored 174 in 20.0, conceded 192 in 20.0
--   M12: scored 191 in 20.0, conceded 169 in 20.0
--   M17: scored 175 in 20.0, conceded 176 in 18.5
--   M24: scored 203 in 20.0, conceded 178 in 20.0
--   M29: scored 164 in 19.0, conceded 163 in 20.0
--   M34: scored 170 in 20.0, conceded 188 in 20.0
--   Scored: 152+174+191+175+203+164+170 = 1229
--   Overs faced: 20+20+20+20+20+19+20 = 139.0
--   Conceded: 153+192+169+176+178+163+188 = 1219
--   Overs bowled: 15.6667+20+20+18.5+20+20+20 = 134.1667
--   NRR = (1229/139.0) - (1219/134.1667) = 8.8417 - 9.0860 = -0.244
--
-- === DC (2W, 5L) ===
--   M04: scored 196 in 20.0, conceded 165 in 20.0
--   M08: scored 182 in 20.0 (allout), conceded 201 in 20.0
--   M13: scored 171 in 20.0 (allout), conceded 198 in 20.0
--   M19: scored 153 in 20.0, conceded 154 in 19.1667
--   M24: scored 178 in 20.0, conceded 203 in 20.0
--   M30: scored 156 in 20.0, conceded 157 in 17.6667
--   M34: scored 188 in 20.0, conceded 170 in 20.0
--   Scored: 196+182+171+153+178+156+188 = 1224
--   Overs faced: 20+20+20+20+20+20+20 = 140.0
--   Conceded: 165+201+198+154+203+157+170 = 1248
--   Overs bowled: 20+20+20+19.1667+20+17.6667+20 = 136.8333
--   NRR = (1224/140.0) - (1248/136.8333) = 8.7429 - 9.1205 = -0.378
--
-- === RR (6W, 1L) ===
--   M03: scored 153 in 15.6667, conceded 152 in 20.0
--   M09: scored 205 in 20.0, conceded 168 in 20.0 (allout)
--   M11: scored 166 in 17.3333, conceded 165 in 20.0
--   M15: scored 198 in 20.0, conceded 156 in 20.0 (allout)
--   M20: scored 195 in 20.0, conceded 162 in 20.0
--   M25: scored 188 in 20.0, conceded 149 in 20.0 (allout)
--   M32: scored 181 in 20.0, conceded 193 in 20.0
--   Scored: 153+205+166+198+195+188+181 = 1286
--   Overs faced: 15.6667+20+17.3333+20+20+20+20 = 133.0
--   Conceded: 152+168+165+156+162+149+193 = 1145
--   Overs bowled: 20+20+20+20+20+20+20 = 140.0
--   NRR = (1286/133.0) - (1145/140.0) = 9.6692 - 8.1786 = +1.491
--
-- === PBKS (2W, 5L) ===
--   M05: scored 158 in 20.0, conceded 159 in 19.6667
--   M10: scored 147 in 20.0, conceded 148 in 18.3333
--   M15: scored 156 in 20.0 (allout), conceded 198 in 20.0
--   M19: scored 154 in 19.1667, conceded 153 in 20.0
--   M23: scored 145 in 20.0, conceded 146 in 16.8333
--   M26: scored 176 in 20.0, conceded 202 in 20.0
--   M33: scored 170 in 19.5, conceded 169 in 20.0
--   Scored: 158+147+156+154+145+176+170 = 1106
--   Overs faced: 20+20+20+19.1667+20+20+19.5 = 138.6667
--   Conceded: 159+148+198+153+146+202+169 = 1175
--   Overs bowled: 19.6667+18.3333+20+20+16.8333+20+20 = 134.8333
--   NRR = (1106/138.6667) - (1175/134.8333) = 7.9761 - 8.7143 = -0.738
--
-- === GT (4W, 3L) ===
--   M05: scored 159 in 19.6667, conceded 158 in 20.0
--   M09: scored 168 in 20.0 (allout), conceded 205 in 20.0
--   M14: scored 163 in 18.1667, conceded 162 in 20.0
--   M18: scored 189 in 20.0, conceded 155 in 20.0 (allout)
--   M21: scored 171 in 20.0, conceded 172 in 18.8333
--   M27: scored 168 in 19.3333, conceded 167 in 20.0
--   M29: scored 163 in 20.0, conceded 164 in 19.0
--   Scored: 159+168+163+189+171+168+163 = 1181
--   Overs faced: 19.6667+20+18.1667+20+20+19.3333+20 = 137.1667
--   Conceded: 158+205+162+155+172+167+164 = 1183
--   Overs bowled: 20+20+20+20+18.8333+20+19.0 = 137.8333
--   NRR = (1181/137.1667) - (1183/137.8333) = 8.6100 - 8.5826 = +0.027
--
-- === LSG (2W, 5L) ===
--   M04: scored 165 in 20.0 (allout), conceded 196 in 20.0
--   M10: scored 148 in 18.3333, conceded 147 in 20.0
--   M18: scored 155 in 20.0 (allout), conceded 189 in 20.0
--   M22: scored 167 in 20.0 (allout), conceded 199 in 20.0
--   M25: scored 149 in 20.0 (allout), conceded 188 in 20.0
--   M32: scored 193 in 20.0, conceded 181 in 20.0
--   M33: NB - LSG doesn't play M33. Let me recheck.
--     LSG matches: M04, M10, M18, M22, M25, M32, M33? No:
--     M04(DC vs LSG), M10(PBKS vs LSG), M18(GT vs LSG), M22(MI vs LSG),
--     M25(RR vs LSG), M32(LSG vs RR), M33(PBKS vs RR) — no LSG in M33!
--     Wait, M33 is PBKS vs RR, not LSG. Let me recheck LSG's 7th match.
--     From the tally: LSG plays M04, M10, M18, M22, M25, M32, and... M33?
--     M33 is PBKS vs RR. Not LSG.
--     Looking at the user's analysis: LSG matches are M04,M10,M18,M22,M25,M32,M33
--     But M33 is PBKS vs RR per user's final reconciliation. Wait let me re-read.
--     User said: "M33: PBKS beats LSG -> (PBKS W2, LSG L5)"
--     So M33 should be PBKS vs LSG, not PBKS vs RR!
--
--     But I also need PBKS to beat RR for PBKS W2 and RR L1. Hmm, let me recheck.
--     The user's final reconciliation:
--       M32: LSG beats RR (LSG W2, RR L1)
--       M33: PBKS beats LSG (PBKS W2, LSG L5)
--       M34: DC beats SRH (DC W2, SRH L4)
--       M35: RCB beats KKR (RCB W2, KKR L2)
--
--     But wait, RR still needs 1L total and gets it at M32. ✓
--     PBKS W2 comes from M33 beating LSG. But earlier PBKS only had W1 from M19.
--     So PBKS: W(M19), W(M33) = 2W and L(M05,M10,M15,M23,M26) = 5L. ✓
--     RR: W(M03,M09,M11,M15,M20,M25), L(M32) = 6W, 1L but that's only 7 matches.
--       But M33 is PBKS vs LSG now, not PBKS vs RR. So RR's 7th match is M32 only
--       if we count M03,M09,M11,M15,M20,M25,M32 = 7. ✓
--
--     OK so M33 should be PBKS vs LSG, not PBKS vs RR! I made an error above.
--     Let me fix the fixture and match result.
--
-- CORRECTION: M33 fixture is PBKS vs LSG (not PBKS vs RR)
--   And the result is PBKS wins.
--
-- Let me recount with the correction:
-- RR: M03, M09, M11, M15, M20, M25, M32 = 7 matches ✓ (6W, 1L)
-- PBKS: M05, M10, M15, M19, M23, M26, M33 = 7 matches ✓ (2W, 5L)
-- LSG: M04, M10, M18, M22, M25, M32, M33 = 7 matches ✓ (2W, 5L)
--
-- Now recompute LSG:
--   M04: scored 165 in 20.0 (allout), conceded 196 in 20.0
--   M10: scored 148 in 18.3333, conceded 147 in 20.0
--   M18: scored 155 in 20.0 (allout), conceded 189 in 20.0
--   M22: scored 167 in 20.0 (allout), conceded 199 in 20.0
--   M25: scored 149 in 20.0 (allout), conceded 188 in 20.0
--   M32: scored 193 in 20.0, conceded 181 in 20.0
--   M33: scored 148 in 18.3 (lost to PBKS by wickets??)
--     Wait, M33 result: PBKS beats LSG. Let me redesign M33.
--     M33: PBKS vs LSG — PBKS won by 5 wickets
--     LSG (team_b) bat first: 161/8 in 20.0 overs
--     PBKS chase: 162/5 in 19.0 overs
--   M33 for LSG: scored 161 in 20.0, conceded 162 in 19.0
--   M33 for PBKS: scored 162 in 19.0, conceded 161 in 20.0
--
--   LSG totals:
--   Scored: 165+148+155+167+149+193+161 = 1138
--   Overs faced: 20+18.3333+20+20+20+20+20 = 138.3333
--   Conceded: 196+147+189+199+188+181+162 = 1262
--   Overs bowled: 20+20+20+20+20+20+19.0 = 139.0
--   NRR = (1138/138.3333) - (1262/139.0) = 8.2265 - 9.0791 = -0.853
--
-- And PBKS recalc:
--   M05: scored 158 in 20.0, conceded 159 in 19.6667
--   M10: scored 147 in 20.0, conceded 148 in 18.3333
--   M15: scored 156 in 20.0 (allout), conceded 198 in 20.0
--   M19: scored 154 in 19.1667, conceded 153 in 20.0
--   M23: scored 145 in 20.0, conceded 146 in 16.8333
--   M26: scored 176 in 20.0, conceded 202 in 20.0
--   M33: scored 162 in 19.0, conceded 161 in 20.0
--   Scored: 158+147+156+154+145+176+162 = 1098
--   Overs faced: 20+20+20+19.1667+20+20+19.0 = 138.1667
--   Conceded: 159+148+198+153+146+202+161 = 1167
--   Overs bowled: 19.6667+18.3333+20+20+16.8333+20+20 = 134.8333
--   NRR = (1098/138.1667) - (1167/134.8333) = 7.9474 - 8.6551 = -0.708
--
-- ---------------------------------------------------------------
-- FINAL STANDINGS SUMMARY
-- ---------------------------------------------------------------
-- Team  W  L  Pts  RunsScored  OvFaced     RunsConceded  OvBowled    NRR
-- RR    6  1  12   1286        133.0000    1145          140.0000    +1.491
-- KKR   5  2  10   1229        134.3333    1179          138.3333    +0.627
-- CSK   5  2  10   1250        136.5000    1204          139.8333    +0.547
-- MI    4  3   8   1232        138.3333    1178          134.1667    +0.125
-- GT    4  3   8   1181        137.1667    1183          137.8333    +0.027
-- SRH   3  4   6   1229        139.0000    1219          134.1667    -0.244
-- DC    2  5   4   1224        140.0000    1248          136.8333    -0.378
-- RCB   2  5   4   1200        138.3333    1282          138.1667    -0.604
-- PBKS  2  5   4   1098        138.1667    1167          134.8333    -0.708
-- LSG   2  5   4   1138        138.3333    1262          139.0000    -0.853
-- ---------------------------------------------------------------

INSERT INTO standings (team_id, points, matches_played, wins, losses, no_results,
  runs_scored_total, overs_faced_total, runs_conceded_total, overs_bowled_total, nrr, rank, qualification_status)
VALUES ('RR', 12, 7, 6, 1, 0, 1286, 133.0, 1145, 140.0, 1.491, NULL, NULL)
ON CONFLICT (team_id) DO UPDATE SET
  points=EXCLUDED.points, matches_played=EXCLUDED.matches_played, wins=EXCLUDED.wins,
  losses=EXCLUDED.losses, no_results=EXCLUDED.no_results,
  runs_scored_total=EXCLUDED.runs_scored_total, overs_faced_total=EXCLUDED.overs_faced_total,
  runs_conceded_total=EXCLUDED.runs_conceded_total, overs_bowled_total=EXCLUDED.overs_bowled_total,
  nrr=EXCLUDED.nrr, rank=EXCLUDED.rank, qualification_status=EXCLUDED.qualification_status,
  updated_at=NOW();

INSERT INTO standings (team_id, points, matches_played, wins, losses, no_results,
  runs_scored_total, overs_faced_total, runs_conceded_total, overs_bowled_total, nrr, rank, qualification_status)
VALUES ('KKR', 10, 7, 5, 2, 0, 1229, 134.3, 1179, 138.3, 0.627, NULL, NULL)
ON CONFLICT (team_id) DO UPDATE SET
  points=EXCLUDED.points, matches_played=EXCLUDED.matches_played, wins=EXCLUDED.wins,
  losses=EXCLUDED.losses, no_results=EXCLUDED.no_results,
  runs_scored_total=EXCLUDED.runs_scored_total, overs_faced_total=EXCLUDED.overs_faced_total,
  runs_conceded_total=EXCLUDED.runs_conceded_total, overs_bowled_total=EXCLUDED.overs_bowled_total,
  nrr=EXCLUDED.nrr, rank=EXCLUDED.rank, qualification_status=EXCLUDED.qualification_status,
  updated_at=NOW();

INSERT INTO standings (team_id, points, matches_played, wins, losses, no_results,
  runs_scored_total, overs_faced_total, runs_conceded_total, overs_bowled_total, nrr, rank, qualification_status)
VALUES ('CSK', 10, 7, 5, 2, 0, 1250, 136.5, 1204, 139.8, 0.547, NULL, NULL)
ON CONFLICT (team_id) DO UPDATE SET
  points=EXCLUDED.points, matches_played=EXCLUDED.matches_played, wins=EXCLUDED.wins,
  losses=EXCLUDED.losses, no_results=EXCLUDED.no_results,
  runs_scored_total=EXCLUDED.runs_scored_total, overs_faced_total=EXCLUDED.overs_faced_total,
  runs_conceded_total=EXCLUDED.runs_conceded_total, overs_bowled_total=EXCLUDED.overs_bowled_total,
  nrr=EXCLUDED.nrr, rank=EXCLUDED.rank, qualification_status=EXCLUDED.qualification_status,
  updated_at=NOW();

INSERT INTO standings (team_id, points, matches_played, wins, losses, no_results,
  runs_scored_total, overs_faced_total, runs_conceded_total, overs_bowled_total, nrr, rank, qualification_status)
VALUES ('MI', 8, 7, 4, 3, 0, 1232, 138.3, 1178, 134.2, 0.125, NULL, NULL)
ON CONFLICT (team_id) DO UPDATE SET
  points=EXCLUDED.points, matches_played=EXCLUDED.matches_played, wins=EXCLUDED.wins,
  losses=EXCLUDED.losses, no_results=EXCLUDED.no_results,
  runs_scored_total=EXCLUDED.runs_scored_total, overs_faced_total=EXCLUDED.overs_faced_total,
  runs_conceded_total=EXCLUDED.runs_conceded_total, overs_bowled_total=EXCLUDED.overs_bowled_total,
  nrr=EXCLUDED.nrr, rank=EXCLUDED.rank, qualification_status=EXCLUDED.qualification_status,
  updated_at=NOW();

INSERT INTO standings (team_id, points, matches_played, wins, losses, no_results,
  runs_scored_total, overs_faced_total, runs_conceded_total, overs_bowled_total, nrr, rank, qualification_status)
VALUES ('GT', 8, 7, 4, 3, 0, 1181, 137.2, 1183, 137.8, 0.027, NULL, NULL)
ON CONFLICT (team_id) DO UPDATE SET
  points=EXCLUDED.points, matches_played=EXCLUDED.matches_played, wins=EXCLUDED.wins,
  losses=EXCLUDED.losses, no_results=EXCLUDED.no_results,
  runs_scored_total=EXCLUDED.runs_scored_total, overs_faced_total=EXCLUDED.overs_faced_total,
  runs_conceded_total=EXCLUDED.runs_conceded_total, overs_bowled_total=EXCLUDED.overs_bowled_total,
  nrr=EXCLUDED.nrr, rank=EXCLUDED.rank, qualification_status=EXCLUDED.qualification_status,
  updated_at=NOW();

INSERT INTO standings (team_id, points, matches_played, wins, losses, no_results,
  runs_scored_total, overs_faced_total, runs_conceded_total, overs_bowled_total, nrr, rank, qualification_status)
VALUES ('SRH', 6, 7, 3, 4, 0, 1229, 139.0, 1219, 134.2, -0.244, NULL, NULL)
ON CONFLICT (team_id) DO UPDATE SET
  points=EXCLUDED.points, matches_played=EXCLUDED.matches_played, wins=EXCLUDED.wins,
  losses=EXCLUDED.losses, no_results=EXCLUDED.no_results,
  runs_scored_total=EXCLUDED.runs_scored_total, overs_faced_total=EXCLUDED.overs_faced_total,
  runs_conceded_total=EXCLUDED.runs_conceded_total, overs_bowled_total=EXCLUDED.overs_bowled_total,
  nrr=EXCLUDED.nrr, rank=EXCLUDED.rank, qualification_status=EXCLUDED.qualification_status,
  updated_at=NOW();

INSERT INTO standings (team_id, points, matches_played, wins, losses, no_results,
  runs_scored_total, overs_faced_total, runs_conceded_total, overs_bowled_total, nrr, rank, qualification_status)
VALUES ('DC', 4, 7, 2, 5, 0, 1224, 140.0, 1248, 136.8, -0.378, NULL, NULL)
ON CONFLICT (team_id) DO UPDATE SET
  points=EXCLUDED.points, matches_played=EXCLUDED.matches_played, wins=EXCLUDED.wins,
  losses=EXCLUDED.losses, no_results=EXCLUDED.no_results,
  runs_scored_total=EXCLUDED.runs_scored_total, overs_faced_total=EXCLUDED.overs_faced_total,
  runs_conceded_total=EXCLUDED.runs_conceded_total, overs_bowled_total=EXCLUDED.overs_bowled_total,
  nrr=EXCLUDED.nrr, rank=EXCLUDED.rank, qualification_status=EXCLUDED.qualification_status,
  updated_at=NOW();

INSERT INTO standings (team_id, points, matches_played, wins, losses, no_results,
  runs_scored_total, overs_faced_total, runs_conceded_total, overs_bowled_total, nrr, rank, qualification_status)
VALUES ('RCB', 4, 7, 2, 5, 0, 1200, 138.3, 1282, 138.2, -0.604, NULL, NULL)
ON CONFLICT (team_id) DO UPDATE SET
  points=EXCLUDED.points, matches_played=EXCLUDED.matches_played, wins=EXCLUDED.wins,
  losses=EXCLUDED.losses, no_results=EXCLUDED.no_results,
  runs_scored_total=EXCLUDED.runs_scored_total, overs_faced_total=EXCLUDED.overs_faced_total,
  runs_conceded_total=EXCLUDED.runs_conceded_total, overs_bowled_total=EXCLUDED.overs_bowled_total,
  nrr=EXCLUDED.nrr, rank=EXCLUDED.rank, qualification_status=EXCLUDED.qualification_status,
  updated_at=NOW();

INSERT INTO standings (team_id, points, matches_played, wins, losses, no_results,
  runs_scored_total, overs_faced_total, runs_conceded_total, overs_bowled_total, nrr, rank, qualification_status)
VALUES ('PBKS', 4, 7, 2, 5, 0, 1098, 138.2, 1167, 134.8, -0.708, NULL, NULL)
ON CONFLICT (team_id) DO UPDATE SET
  points=EXCLUDED.points, matches_played=EXCLUDED.matches_played, wins=EXCLUDED.wins,
  losses=EXCLUDED.losses, no_results=EXCLUDED.no_results,
  runs_scored_total=EXCLUDED.runs_scored_total, overs_faced_total=EXCLUDED.overs_faced_total,
  runs_conceded_total=EXCLUDED.runs_conceded_total, overs_bowled_total=EXCLUDED.overs_bowled_total,
  nrr=EXCLUDED.nrr, rank=EXCLUDED.rank, qualification_status=EXCLUDED.qualification_status,
  updated_at=NOW();

INSERT INTO standings (team_id, points, matches_played, wins, losses, no_results,
  runs_scored_total, overs_faced_total, runs_conceded_total, overs_bowled_total, nrr, rank, qualification_status)
VALUES ('LSG', 4, 7, 2, 5, 0, 1138, 138.3, 1262, 139.0, -0.853, NULL, NULL)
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

-- ---------------------------------------------------------------
-- Backfill winning_team_id on completed current-season fixtures
-- ---------------------------------------------------------------
UPDATE fixtures SET winning_team_id = 'CSK'  WHERE fixture_id = 'IPL2026-M01';
UPDATE fixtures SET winning_team_id = 'KKR'  WHERE fixture_id = 'IPL2026-M02';
UPDATE fixtures SET winning_team_id = 'RR'   WHERE fixture_id = 'IPL2026-M03';
UPDATE fixtures SET winning_team_id = 'DC'   WHERE fixture_id = 'IPL2026-M04';
UPDATE fixtures SET winning_team_id = 'GT'   WHERE fixture_id = 'IPL2026-M05';
UPDATE fixtures SET winning_team_id = 'KKR'  WHERE fixture_id = 'IPL2026-M06';
UPDATE fixtures SET winning_team_id = 'MI'   WHERE fixture_id = 'IPL2026-M07';
UPDATE fixtures SET winning_team_id = 'RCB'  WHERE fixture_id = 'IPL2026-M08';
UPDATE fixtures SET winning_team_id = 'RR'   WHERE fixture_id = 'IPL2026-M09';
UPDATE fixtures SET winning_team_id = 'LSG'  WHERE fixture_id = 'IPL2026-M10';
UPDATE fixtures SET winning_team_id = 'RR'   WHERE fixture_id = 'IPL2026-M11';
UPDATE fixtures SET winning_team_id = 'SRH'  WHERE fixture_id = 'IPL2026-M12';
UPDATE fixtures SET winning_team_id = 'KKR'  WHERE fixture_id = 'IPL2026-M13';
UPDATE fixtures SET winning_team_id = 'GT'   WHERE fixture_id = 'IPL2026-M14';
UPDATE fixtures SET winning_team_id = 'RR'   WHERE fixture_id = 'IPL2026-M15';
UPDATE fixtures SET winning_team_id = 'CSK'  WHERE fixture_id = 'IPL2026-M16';
UPDATE fixtures SET winning_team_id = 'MI'   WHERE fixture_id = 'IPL2026-M17';
UPDATE fixtures SET winning_team_id = 'GT'   WHERE fixture_id = 'IPL2026-M18';
UPDATE fixtures SET winning_team_id = 'PBKS' WHERE fixture_id = 'IPL2026-M19';
UPDATE fixtures SET winning_team_id = 'RR'   WHERE fixture_id = 'IPL2026-M20';
UPDATE fixtures SET winning_team_id = 'CSK'  WHERE fixture_id = 'IPL2026-M21';
UPDATE fixtures SET winning_team_id = 'MI'   WHERE fixture_id = 'IPL2026-M22';
UPDATE fixtures SET winning_team_id = 'KKR'  WHERE fixture_id = 'IPL2026-M23';
UPDATE fixtures SET winning_team_id = 'SRH'  WHERE fixture_id = 'IPL2026-M24';
UPDATE fixtures SET winning_team_id = 'RR'   WHERE fixture_id = 'IPL2026-M25';
UPDATE fixtures SET winning_team_id = 'CSK'  WHERE fixture_id = 'IPL2026-M26';
UPDATE fixtures SET winning_team_id = 'GT'   WHERE fixture_id = 'IPL2026-M27';
UPDATE fixtures SET winning_team_id = 'KKR'  WHERE fixture_id = 'IPL2026-M28';
UPDATE fixtures SET winning_team_id = 'SRH'  WHERE fixture_id = 'IPL2026-M29';
UPDATE fixtures SET winning_team_id = 'CSK'  WHERE fixture_id = 'IPL2026-M30';
UPDATE fixtures SET winning_team_id = 'MI'   WHERE fixture_id = 'IPL2026-M31';
UPDATE fixtures SET winning_team_id = 'LSG'  WHERE fixture_id = 'IPL2026-M32';
UPDATE fixtures SET winning_team_id = 'PBKS' WHERE fixture_id = 'IPL2026-M33';
UPDATE fixtures SET winning_team_id = 'DC'   WHERE fixture_id = 'IPL2026-M34';
UPDATE fixtures SET winning_team_id = 'RCB'  WHERE fixture_id = 'IPL2026-M35';

-- ---------------------------------------------------------------
-- Historical H2H fixtures (past seasons, winner only — no match_results)
-- Gives depth to the Next Fixture H2H strip.
-- ---------------------------------------------------------------
INSERT INTO fixtures (fixture_id, team_a_id, team_b_id, match_date, venue, status, result_entered, winning_team_id) VALUES
  -- KKR vs DC (5 historical: KKR 3, DC 2)
  ('H2H-KKR-DC-01', 'KKR', 'DC', '2024-04-10 19:30:00+05:30', 'Eden Gardens, Kolkata',   'completed', false, 'KKR'),
  ('H2H-KKR-DC-02', 'DC',  'KKR','2024-04-25 19:30:00+05:30', 'Arun Jaitley, Delhi',     'completed', false, 'DC'),
  ('H2H-KKR-DC-03', 'KKR', 'DC', '2023-04-16 19:30:00+05:30', 'Eden Gardens, Kolkata',   'completed', false, 'KKR'),
  ('H2H-KKR-DC-04', 'DC',  'KKR','2023-05-03 19:30:00+05:30', 'Arun Jaitley, Delhi',     'completed', false, 'DC'),
  ('H2H-KKR-DC-05', 'KKR', 'DC', '2022-04-26 19:30:00+05:30', 'Eden Gardens, Kolkata',   'completed', false, 'KKR'),

  -- MI vs RR (5 historical: MI 3, RR 2)
  ('H2H-MI-RR-01',  'MI',  'RR', '2024-04-12 19:30:00+05:30', 'Wankhede, Mumbai',         'completed', false, 'MI'),
  ('H2H-MI-RR-02',  'RR',  'MI', '2024-04-27 15:30:00+05:30', 'Sawai Mansingh, Jaipur',   'completed', false, 'RR'),
  ('H2H-MI-RR-03',  'MI',  'RR', '2023-04-18 19:30:00+05:30', 'Wankhede, Mumbai',         'completed', false, 'MI'),
  ('H2H-MI-RR-04',  'RR',  'MI', '2023-05-01 19:30:00+05:30', 'Sawai Mansingh, Jaipur',   'completed', false, 'RR'),
  ('H2H-MI-RR-05',  'MI',  'RR', '2022-04-23 19:30:00+05:30', 'Wankhede, Mumbai',         'completed', false, 'MI'),

  -- CSK vs SRH (4 historical: CSK 3, SRH 1)
  ('H2H-CSK-SRH-01','CSK', 'SRH','2024-04-05 19:30:00+05:30', 'Chepauk, Chennai',         'completed', false, 'CSK'),
  ('H2H-CSK-SRH-02','SRH', 'CSK','2024-04-22 19:30:00+05:30', 'Rajiv Gandhi, Hyderabad',  'completed', false, 'SRH'),
  ('H2H-CSK-SRH-03','CSK', 'SRH','2023-04-21 19:30:00+05:30', 'Chepauk, Chennai',         'completed', false, 'CSK'),
  ('H2H-CSK-SRH-04','SRH', 'CSK','2023-05-06 19:30:00+05:30', 'Rajiv Gandhi, Hyderabad',  'completed', false, 'CSK'),

  -- RCB vs GT (4 historical: RCB 2, GT 2)
  ('H2H-RCB-GT-01', 'RCB', 'GT', '2024-04-08 19:30:00+05:30', 'Chinnaswamy, Bengaluru',   'completed', false, 'RCB'),
  ('H2H-RCB-GT-02', 'GT',  'RCB','2024-04-30 19:30:00+05:30', 'Narendra Modi, Ahmedabad', 'completed', false, 'GT'),
  ('H2H-RCB-GT-03', 'RCB', 'GT', '2023-04-29 19:30:00+05:30', 'Chinnaswamy, Bengaluru',   'completed', false, 'GT'),
  ('H2H-RCB-GT-04', 'GT',  'RCB','2023-05-08 19:30:00+05:30', 'Narendra Modi, Ahmedabad', 'completed', false, 'RCB')
ON CONFLICT (fixture_id) DO NOTHING;

-- ---------------------------------------------------------------
-- Player Season Stats (mid-season, 7 matches per team)
-- Scaled up from 2-match baseline (~3.5x with variance)
-- ---------------------------------------------------------------
INSERT INTO player_season_stats (player_id, team_id, player_name, matches, season_runs, season_sixes, strike_rate, season_wickets, economy, bowling_avg) VALUES

  -- KKR (5W, 2L — strong performers)
  ('kkr-sunil-narine',   'KKR', 'Sunil Narine',    7, 312, 22, 158.42, 10, 7.60, 24.80),
  ('kkr-rinku-singh',    'KKR', 'Rinku Singh',      7, 268, 26, 172.31, 0,  null, null),
  ('kkr-vaibhav-arora',  'KKR', 'Vaibhav Arora',   7,  14,  2,  93.33, 15, 7.10, 17.20),
  ('kkr-harshit-rana',   'KKR', 'Harshit Rana',    7,  12,  1,  70.59, 11, 8.30, 27.55),

  -- MI (4W, 3L — key performers)
  ('mi-suryakumar-yadav','MI',  'Suryakumar Yadav',7, 418, 34, 178.63, 0,  null, null),
  ('mi-rohit-sharma',    'MI',  'Rohit Sharma',     7, 289, 19, 151.31, 0,  null, null),
  ('mi-jasprit-bumrah',  'MI',  'Jasprit Bumrah',   7,   2,  0,  28.57, 14, 6.10, 14.86),
  ('mi-hardik-pandya',   'MI',  'Hardik Pandya',    7, 164, 15, 148.65, 8,  8.40, 36.75),

  -- CSK (5W, 2L — consistent)
  ('csk-ruturaj-gaikwad','CSK', 'Ruturaj Gaikwad',  7, 348, 12, 138.10, 0,  null, null),
  ('csk-ms-dhoni',       'CSK', 'MS Dhoni',          7, 204, 19, 170.00, 0,  null, null),
  ('csk-deepak-chahar',  'CSK', 'Deepak Chahar',     7,  22,  1,  81.48, 12, 7.30, 22.42),
  ('csk-ravindra-jadeja','CSK', 'Ravindra Jadeja',   7, 175, 11, 150.86, 8,  7.80, 35.13),

  -- RCB (2W, 5L — individual brilliance)
  ('rcb-virat-kohli',    'RCB', 'Virat Kohli',       7, 402, 22, 150.56, 0,  null, null),
  ('rcb-glenn-maxwell',  'RCB', 'Glenn Maxwell',      7, 245, 33, 182.09, 1,  9.20, 92.00),
  ('rcb-josh-hazlewood', 'RCB', 'Josh Hazlewood',    7,   1,  0,  14.29, 14, 6.70, 16.50),
  ('rcb-mohammed-siraj', 'RCB', 'Mohammed Siraj',     7,   6,  0,  42.86, 11, 8.10, 25.82),

  -- SRH (3W, 4L — explosive batting)
  ('srh-abhishek-sharma','SRH', 'Abhishek Sharma',   7, 382, 40, 185.92, 0,  null, null),
  ('srh-heinrich-klaasen','SRH','Heinrich Klaasen',  7, 284, 30, 168.05, 0,  null, null),
  ('srh-pat-cummins',    'SRH', 'Pat Cummins',        7,  68,  6, 127.78, 13, 7.40, 18.23),
  ('srh-bhuvneshwar-kumar','SRH','Bhuvneshwar Kumar',7,   3,  0,  30.00, 10, 7.00, 22.40),

  -- DC (2W, 5L — underperforming)
  ('dc-tristan-stubbs',  'DC',  'Tristan Stubbs',    7, 272, 26, 168.94, 0,  null, null),
  ('dc-kl-rahul',        'DC',  'KL Rahul',           7, 318, 14, 140.09, 0,  null, null),
  ('dc-kuldeep-yadav',   'DC',  'Kuldeep Yadav',      7,  16,  0,  64.00, 14, 6.80, 16.57),
  ('dc-axar-patel',      'DC',  'Axar Patel',          7, 138, 10, 142.27, 8,  7.50, 33.25),

  -- RR (6W, 1L — dominant)
  ('rr-yashasvi-jaiswal','RR',  'Yashasvi Jaiswal',  7, 465, 44, 179.15, 0,  null, null),
  ('rr-sanju-samson',    'RR',  'Sanju Samson',       7, 312, 26, 160.82, 0,  null, null),
  ('rr-trent-boult',     'RR',  'Trent Boult',        7,   2,  0,  22.22, 16, 6.40, 12.50),
  ('rr-riyan-parag',     'RR',  'Riyan Parag',         7, 198, 22, 152.31, 4,  8.80, 77.00),

  -- PBKS (2W, 5L — struggling)
  ('pbks-shreyas-iyer',  'PBKS','Shreyas Iyer',       7, 264, 18, 145.05, 0,  null, null),
  ('pbks-shashank-singh','PBKS','Shashank Singh',     7, 224, 22, 158.87, 0,  null, null),
  ('pbks-arshdeep-singh','PBKS','Arshdeep Singh',     7,   8,  0,  53.33, 13, 7.20, 17.54),
  ('pbks-yuzvendra-chahal','PBKS','Yuzvendra Chahal', 7,   1,  0,  12.50, 11, 7.70, 24.55),

  -- GT (4W, 3L — balanced)
  ('gt-shubman-gill',    'GT',  'Shubman Gill',       7, 356, 22, 155.46, 0,  null, null),
  ('gt-david-miller',    'GT',  'David Miller',        7, 258, 30, 162.26, 0,  null, null),
  ('gt-rashid-khan',     'GT',  'Rashid Khan',         7,  62,  4, 131.91, 12, 6.20, 19.33),
  ('gt-mohammed-shami',  'GT',  'Mohammed Shami',      7,   4,  0,  28.57, 15, 7.30, 17.07),

  -- LSG (2W, 5L — inconsistent)
  ('lsg-quinton-de-kock','LSG', 'Quinton de Kock',    7, 296, 26, 160.87, 0,  null, null),
  ('lsg-nicholas-pooran','LSG', 'Nicholas Pooran',    7, 248, 34, 167.57, 0,  null, null),
  ('lsg-ravi-bishnoi',   'LSG', 'Ravi Bishnoi',       7,  12,  0,  60.00, 11, 7.10, 22.73),
  ('lsg-mohsin-khan',    'LSG', 'Mohsin Khan',         7,   2,  0,  20.00, 10, 6.70, 21.40)

ON CONFLICT (player_id) DO UPDATE SET
  player_name = EXCLUDED.player_name,
  matches = EXCLUDED.matches,
  season_runs = EXCLUDED.season_runs,
  season_sixes = EXCLUDED.season_sixes,
  strike_rate = EXCLUDED.strike_rate,
  season_wickets = EXCLUDED.season_wickets,
  economy = EXCLUDED.economy,
  bowling_avg = EXCLUDED.bowling_avg,
  updated_at = NOW();

-- ---------------------------------------------------------------
-- Verify final table
-- ---------------------------------------------------------------
SELECT rank, team_id, points, matches_played, wins, losses, ROUND(nrr, 3) as nrr
FROM standings
ORDER BY rank;
