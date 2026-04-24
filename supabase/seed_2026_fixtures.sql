-- =============================================================
-- IPL 2026 Official Fixtures Seed
-- Source: BCCI official schedule (via Wikipedia / IPLt20.com)
-- All 70 league-stage matches, all status='scheduled'
-- No match results included — enter via admin UI after each game
-- H2H history: managed separately in 003_h2h_history.sql migration
-- =============================================================

-- Teams (idempotent)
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

-- Standings — all zeros for a fresh season start
INSERT INTO standings (team_id, points, matches_played, wins, losses, no_results,
  runs_scored_total, overs_faced_total, runs_conceded_total, overs_bowled_total, nrr, rank, qualification_status)
VALUES
  ('CSK',  0, 0, 0, 0, 0, 0, 0, 0, 0, 0,  1, null),
  ('MI',   0, 0, 0, 0, 0, 0, 0, 0, 0, 0,  2, null),
  ('RCB',  0, 0, 0, 0, 0, 0, 0, 0, 0, 0,  3, null),
  ('KKR',  0, 0, 0, 0, 0, 0, 0, 0, 0, 0,  4, null),
  ('SRH',  0, 0, 0, 0, 0, 0, 0, 0, 0, 0,  5, null),
  ('DC',   0, 0, 0, 0, 0, 0, 0, 0, 0, 0,  6, null),
  ('RR',   0, 0, 0, 0, 0, 0, 0, 0, 0, 0,  7, null),
  ('PBKS', 0, 0, 0, 0, 0, 0, 0, 0, 0, 0,  8, null),
  ('GT',   0, 0, 0, 0, 0, 0, 0, 0, 0, 0,  9, null),
  ('LSG',  0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 10, null)
ON CONFLICT (team_id) DO NOTHING;

-- ---------------------------------------------------------------
-- 70 Official IPL 2026 League Stage Fixtures
-- Each team plays 14 matches (double round-robin)
-- Dates: 28 March – 24 May 2026
-- Times: 19:30 IST (evening) or 15:30 IST (afternoon double-headers)
-- ---------------------------------------------------------------
INSERT INTO fixtures (fixture_id, team_a_id, team_b_id, match_date, venue, status, result_entered) VALUES

  -- === MARCH ===
  ('IPL2026-M01', 'RCB',  'SRH',  '2026-03-28 19:30:00+05:30', 'M. Chinnaswamy Stadium, Bengaluru',              'scheduled', false),
  ('IPL2026-M02', 'MI',   'KKR',  '2026-03-29 19:30:00+05:30', 'Wankhede Stadium, Mumbai',                       'scheduled', false),
  ('IPL2026-M03', 'RR',   'CSK',  '2026-03-30 19:30:00+05:30', 'ACA Cricket Stadium, Guwahati',                  'scheduled', false),
  ('IPL2026-M04', 'PBKS', 'GT',   '2026-03-31 19:30:00+05:30', 'PCA Stadium, Mullanpur',                         'scheduled', false),

  -- === APRIL (Week 1) ===
  ('IPL2026-M05', 'LSG',  'DC',   '2026-04-01 19:30:00+05:30', 'Ekana Cricket Stadium, Lucknow',                 'scheduled', false),
  ('IPL2026-M06', 'KKR',  'SRH',  '2026-04-02 19:30:00+05:30', 'Eden Gardens, Kolkata',                          'scheduled', false),
  ('IPL2026-M07', 'CSK',  'PBKS', '2026-04-03 19:30:00+05:30', 'MA Chidambaram Stadium, Chennai',                'scheduled', false),
  ('IPL2026-M08', 'DC',   'MI',   '2026-04-04 15:30:00+05:30', 'Arun Jaitley Stadium, Delhi',                    'scheduled', false),
  ('IPL2026-M09', 'GT',   'RR',   '2026-04-04 19:30:00+05:30', 'Narendra Modi Stadium, Ahmedabad',               'scheduled', false),
  ('IPL2026-M10', 'SRH',  'LSG',  '2026-04-05 15:30:00+05:30', 'Rajiv Gandhi International Stadium, Hyderabad',  'scheduled', false),
  ('IPL2026-M11', 'RCB',  'CSK',  '2026-04-05 19:30:00+05:30', 'M. Chinnaswamy Stadium, Bengaluru',              'scheduled', false),
  ('IPL2026-M12', 'KKR',  'PBKS', '2026-04-06 19:30:00+05:30', 'Eden Gardens, Kolkata',                          'scheduled', false),
  ('IPL2026-M13', 'RR',   'MI',   '2026-04-07 19:30:00+05:30', 'ACA Cricket Stadium, Guwahati',                  'scheduled', false),
  ('IPL2026-M14', 'DC',   'GT',   '2026-04-08 19:30:00+05:30', 'Arun Jaitley Stadium, Delhi',                    'scheduled', false),
  ('IPL2026-M15', 'KKR',  'LSG',  '2026-04-09 19:30:00+05:30', 'Eden Gardens, Kolkata',                          'scheduled', false),

  -- === APRIL (Week 2) ===
  ('IPL2026-M16', 'RR',   'RCB',  '2026-04-10 19:30:00+05:30', 'ACA Cricket Stadium, Guwahati',                  'scheduled', false),
  ('IPL2026-M17', 'PBKS', 'SRH',  '2026-04-11 15:30:00+05:30', 'PCA Stadium, Mullanpur',                         'scheduled', false),
  ('IPL2026-M18', 'CSK',  'DC',   '2026-04-11 19:30:00+05:30', 'MA Chidambaram Stadium, Chennai',                'scheduled', false),
  ('IPL2026-M19', 'LSG',  'GT',   '2026-04-12 15:30:00+05:30', 'Ekana Cricket Stadium, Lucknow',                 'scheduled', false),
  ('IPL2026-M20', 'MI',   'RCB',  '2026-04-12 19:30:00+05:30', 'Wankhede Stadium, Mumbai',                       'scheduled', false),
  ('IPL2026-M21', 'SRH',  'RR',   '2026-04-13 19:30:00+05:30', 'Rajiv Gandhi International Stadium, Hyderabad',  'scheduled', false),
  ('IPL2026-M22', 'CSK',  'KKR',  '2026-04-14 19:30:00+05:30', 'MA Chidambaram Stadium, Chennai',                'scheduled', false),
  ('IPL2026-M23', 'RCB',  'LSG',  '2026-04-15 19:30:00+05:30', 'M. Chinnaswamy Stadium, Bengaluru',              'scheduled', false),
  ('IPL2026-M24', 'MI',   'PBKS', '2026-04-16 19:30:00+05:30', 'Wankhede Stadium, Mumbai',                       'scheduled', false),
  ('IPL2026-M25', 'GT',   'KKR',  '2026-04-17 19:30:00+05:30', 'Narendra Modi Stadium, Ahmedabad',               'scheduled', false),
  ('IPL2026-M26', 'RCB',  'DC',   '2026-04-18 15:30:00+05:30', 'M. Chinnaswamy Stadium, Bengaluru',              'scheduled', false),
  ('IPL2026-M27', 'SRH',  'CSK',  '2026-04-18 19:30:00+05:30', 'Rajiv Gandhi International Stadium, Hyderabad',  'scheduled', false),
  ('IPL2026-M28', 'KKR',  'RR',   '2026-04-19 15:30:00+05:30', 'Eden Gardens, Kolkata',                          'scheduled', false),
  ('IPL2026-M29', 'PBKS', 'LSG',  '2026-04-19 19:30:00+05:30', 'PCA Stadium, Mullanpur',                         'scheduled', false),
  ('IPL2026-M30', 'GT',   'MI',   '2026-04-20 19:30:00+05:30', 'Narendra Modi Stadium, Ahmedabad',               'scheduled', false),

  -- === APRIL (Week 3) ===
  ('IPL2026-M31', 'SRH',  'DC',   '2026-04-21 19:30:00+05:30', 'Rajiv Gandhi International Stadium, Hyderabad',  'scheduled', false),
  ('IPL2026-M32', 'LSG',  'RR',   '2026-04-22 19:30:00+05:30', 'Ekana Cricket Stadium, Lucknow',                 'scheduled', false),
  ('IPL2026-M33', 'MI',   'CSK',  '2026-04-23 19:30:00+05:30', 'Wankhede Stadium, Mumbai',                       'scheduled', false),
  ('IPL2026-M34', 'RCB',  'GT',   '2026-04-24 19:30:00+05:30', 'M. Chinnaswamy Stadium, Bengaluru',              'scheduled', false),
  ('IPL2026-M35', 'DC',   'PBKS', '2026-04-25 15:30:00+05:30', 'Arun Jaitley Stadium, Delhi',                    'scheduled', false),
  ('IPL2026-M36', 'RR',   'SRH',  '2026-04-25 19:30:00+05:30', 'Sawai Mansingh Stadium, Jaipur',                 'scheduled', false),
  ('IPL2026-M37', 'GT',   'CSK',  '2026-04-26 15:30:00+05:30', 'Narendra Modi Stadium, Ahmedabad',               'scheduled', false),
  ('IPL2026-M38', 'LSG',  'KKR',  '2026-04-26 19:30:00+05:30', 'Ekana Cricket Stadium, Lucknow',                 'scheduled', false),
  ('IPL2026-M39', 'DC',   'RCB',  '2026-04-27 19:30:00+05:30', 'Arun Jaitley Stadium, Delhi',                    'scheduled', false),
  ('IPL2026-M40', 'PBKS', 'RR',   '2026-04-28 19:30:00+05:30', 'PCA Stadium, Mullanpur',                         'scheduled', false),
  ('IPL2026-M41', 'MI',   'SRH',  '2026-04-29 19:30:00+05:30', 'Wankhede Stadium, Mumbai',                       'scheduled', false),
  ('IPL2026-M42', 'GT',   'RCB',  '2026-04-30 19:30:00+05:30', 'Narendra Modi Stadium, Ahmedabad',               'scheduled', false),

  -- === MAY (Week 1) ===
  ('IPL2026-M43', 'RR',   'DC',   '2026-05-01 19:30:00+05:30', 'Sawai Mansingh Stadium, Jaipur',                 'scheduled', false),
  ('IPL2026-M44', 'CSK',  'MI',   '2026-05-02 19:30:00+05:30', 'MA Chidambaram Stadium, Chennai',                'scheduled', false),
  ('IPL2026-M45', 'SRH',  'KKR',  '2026-05-03 15:30:00+05:30', 'Rajiv Gandhi International Stadium, Hyderabad',  'scheduled', false),
  ('IPL2026-M46', 'GT',   'PBKS', '2026-05-03 19:30:00+05:30', 'Narendra Modi Stadium, Ahmedabad',               'scheduled', false),
  ('IPL2026-M47', 'MI',   'LSG',  '2026-05-04 19:30:00+05:30', 'Wankhede Stadium, Mumbai',                       'scheduled', false),
  ('IPL2026-M48', 'DC',   'CSK',  '2026-05-05 19:30:00+05:30', 'Arun Jaitley Stadium, Delhi',                    'scheduled', false),
  ('IPL2026-M49', 'SRH',  'PBKS', '2026-05-06 15:30:00+05:30', 'Rajiv Gandhi International Stadium, Hyderabad',  'scheduled', false),
  ('IPL2026-M50', 'LSG',  'RCB',  '2026-05-07 19:30:00+05:30', 'Ekana Cricket Stadium, Lucknow',                 'scheduled', false),
  ('IPL2026-M51', 'DC',   'KKR',  '2026-05-08 19:30:00+05:30', 'Arun Jaitley Stadium, Delhi',                    'scheduled', false),
  ('IPL2026-M52', 'RR',   'GT',   '2026-05-09 19:30:00+05:30', 'Sawai Mansingh Stadium, Jaipur',                 'scheduled', false),
  ('IPL2026-M53', 'CSK',  'LSG',  '2026-05-10 15:30:00+05:30', 'MA Chidambaram Stadium, Chennai',                'scheduled', false),
  ('IPL2026-M54', 'RCB',  'MI',   '2026-05-10 19:30:00+05:30', 'Nava Raipur Cricket Stadium, Raipur',            'scheduled', false),

  -- === MAY (Week 2) ===
  ('IPL2026-M55', 'PBKS', 'DC',   '2026-05-11 19:30:00+05:30', 'HPCA Cricket Stadium, Dharamshala',              'scheduled', false),
  ('IPL2026-M56', 'GT',   'SRH',  '2026-05-12 19:30:00+05:30', 'Narendra Modi Stadium, Ahmedabad',               'scheduled', false),
  ('IPL2026-M57', 'RCB',  'KKR',  '2026-05-13 19:30:00+05:30', 'Nava Raipur Cricket Stadium, Raipur',            'scheduled', false),
  ('IPL2026-M58', 'PBKS', 'MI',   '2026-05-14 19:30:00+05:30', 'HPCA Cricket Stadium, Dharamshala',              'scheduled', false),
  ('IPL2026-M59', 'LSG',  'CSK',  '2026-05-15 19:30:00+05:30', 'Ekana Cricket Stadium, Lucknow',                 'scheduled', false),
  ('IPL2026-M60', 'KKR',  'GT',   '2026-05-16 19:30:00+05:30', 'Eden Gardens, Kolkata',                          'scheduled', false),
  ('IPL2026-M61', 'PBKS', 'RCB',  '2026-05-17 15:30:00+05:30', 'HPCA Cricket Stadium, Dharamshala',              'scheduled', false),
  ('IPL2026-M62', 'DC',   'RR',   '2026-05-17 19:30:00+05:30', 'Arun Jaitley Stadium, Delhi',                    'scheduled', false),
  ('IPL2026-M63', 'CSK',  'SRH',  '2026-05-18 19:30:00+05:30', 'MA Chidambaram Stadium, Chennai',                'scheduled', false),
  ('IPL2026-M64', 'RR',   'LSG',  '2026-05-19 19:30:00+05:30', 'Sawai Mansingh Stadium, Jaipur',                 'scheduled', false),
  ('IPL2026-M65', 'KKR',  'MI',   '2026-05-20 19:30:00+05:30', 'Eden Gardens, Kolkata',                          'scheduled', false),
  ('IPL2026-M66', 'CSK',  'GT',   '2026-05-21 19:30:00+05:30', 'MA Chidambaram Stadium, Chennai',                'scheduled', false),
  ('IPL2026-M67', 'SRH',  'RCB',  '2026-05-22 15:30:00+05:30', 'Rajiv Gandhi International Stadium, Hyderabad',  'scheduled', false),
  ('IPL2026-M68', 'LSG',  'PBKS', '2026-05-23 19:30:00+05:30', 'Ekana Cricket Stadium, Lucknow',                 'scheduled', false),
  ('IPL2026-M69', 'MI',   'RR',   '2026-05-24 15:30:00+05:30', 'Wankhede Stadium, Mumbai',                       'scheduled', false),
  ('IPL2026-M70', 'KKR',  'DC',   '2026-05-24 19:30:00+05:30', 'Eden Gardens, Kolkata',                          'scheduled', false)

ON CONFLICT (fixture_id) DO NOTHING;
