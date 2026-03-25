-- Seed IPL 2026 Teams
INSERT INTO teams (team_id, name, short_name, color_hex) VALUES
  ('CSK', 'Chennai Super Kings', 'CSK', '#FCBE07'),
  ('MI', 'Mumbai Indians', 'MI', '#005DA0'),
  ('RCB', 'Royal Challengers Bengaluru', 'RCB', '#E52520'),
  ('KKR', 'Kolkata Knight Riders', 'KKR', '#3A225D'),
  ('SRH', 'Sunrisers Hyderabad', 'SRH', '#FF8221'),
  ('DC', 'Delhi Capitals', 'DC', '#282968'),
  ('RR', 'Rajasthan Royals', 'RR', '#224D9C'),
  ('PBKS', 'Punjab Kings', 'PBKS', '#AA4545'),
  ('GT', 'Gujarat Titans', 'GT', '#1B2133'),
  ('LSG', 'Lucknow Super Giants', 'LSG', '#A9E8FD')
ON CONFLICT (team_id) DO NOTHING;

-- Seed initial standings (all zeros for fresh season)
INSERT INTO standings (team_id, points, matches_played, wins, losses, no_results,
  runs_scored_total, overs_faced_total, runs_conceded_total, overs_bowled_total, nrr, rank, qualification_status)
VALUES
  ('CSK', 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, null),
  ('MI', 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 2, null),
  ('RCB', 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 3, null),
  ('KKR', 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 4, null),
  ('SRH', 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 5, null),
  ('DC', 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 6, null),
  ('RR', 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 7, null),
  ('PBKS', 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 8, null),
  ('GT', 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 9, null),
  ('LSG', 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 10, null)
ON CONFLICT (team_id) DO NOTHING;

-- Seed sample fixtures for IPL 2026 (first 10 matches)
INSERT INTO fixtures (fixture_id, team_a_id, team_b_id, match_date, venue, status) VALUES
  ('IPL2025-M01', 'CSK', 'RCB', '2026-03-22 19:30:00+05:30', 'Chepauk, Chennai', 'scheduled'),
  ('IPL2025-M02', 'MI', 'KKR', '2026-03-23 15:30:00+05:30', 'Wankhede, Mumbai', 'scheduled'),
  ('IPL2025-M03', 'SRH', 'RR', '2026-03-23 19:30:00+05:30', 'Rajiv Gandhi, Hyderabad', 'scheduled'),
  ('IPL2025-M04', 'DC', 'LSG', '2026-03-24 19:30:00+05:30', 'Arun Jaitley, Delhi', 'scheduled'),
  ('IPL2025-M05', 'GT', 'PBKS', '2026-03-25 19:30:00+05:30', 'Narendra Modi, Ahmedabad', 'scheduled'),
  ('IPL2025-M06', 'KKR', 'SRH', '2026-03-26 19:30:00+05:30', 'Eden Gardens, Kolkata', 'scheduled'),
  ('IPL2025-M07', 'CSK', 'MI', '2026-03-27 19:30:00+05:30', 'Chepauk, Chennai', 'scheduled'),
  ('IPL2025-M08', 'RCB', 'DC', '2026-03-28 19:30:00+05:30', 'Chinnaswamy, Bengaluru', 'scheduled'),
  ('IPL2025-M09', 'RR', 'GT', '2026-03-29 15:30:00+05:30', 'Sawai Mansingh, Jaipur', 'scheduled'),
  ('IPL2025-M10', 'PBKS', 'LSG', '2026-03-29 19:30:00+05:30', 'Mullanpur, Chandigarh', 'scheduled')
ON CONFLICT (fixture_id) DO NOTHING;
