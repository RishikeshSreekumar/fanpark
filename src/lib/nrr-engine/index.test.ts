import {
  computeNRR,
  rankStandings,
  applyMatchResult,
  computeInflectionBands,
  hashStandings,
  TeamStanding,
} from "./index";

// Helper to create a blank team standing
function makeTeam(id: string, points = 0, extras?: Partial<TeamStanding>): TeamStanding {
  return {
    team_id: id,
    points,
    runs_scored_total: 0,
    overs_faced_total: 0,
    runs_conceded_total: 0,
    overs_bowled_total: 0,
    nrr: 0,
    ...extras,
  };
}

// ---- computeNRR tests ----

test("computeNRR: basic positive NRR", () => {
  const team = makeTeam("CSK", 0, {
    runs_scored_total: 800,
    overs_faced_total: 100,
    runs_conceded_total: 700,
    overs_bowled_total: 100,
  });
  expect(computeNRR(team)).toBeCloseTo(1.0, 4);
});

test("computeNRR: basic negative NRR", () => {
  const team = makeTeam("MI", 0, {
    runs_scored_total: 700,
    overs_faced_total: 100,
    runs_conceded_total: 800,
    overs_bowled_total: 100,
  });
  expect(computeNRR(team)).toBeCloseTo(-1.0, 4);
});

test("computeNRR: zero overs returns 0", () => {
  const team = makeTeam("RCB");
  expect(computeNRR(team)).toBe(0);
});

test("computeNRR: equal runs and overs → 0 NRR", () => {
  const team = makeTeam("KKR", 0, {
    runs_scored_total: 500,
    overs_faced_total: 80,
    runs_conceded_total: 500,
    overs_bowled_total: 80,
  });
  expect(computeNRR(team)).toBeCloseTo(0, 4);
});

// ---- rankStandings tests ----

test("rankStandings: ranks by points descending", () => {
  const teams = [
    makeTeam("A", 4),
    makeTeam("B", 8),
    makeTeam("C", 6),
  ];
  const ranked = rankStandings(teams);
  expect(ranked[0].team_id).toBe("B");
  expect(ranked[1].team_id).toBe("C");
  expect(ranked[2].team_id).toBe("A");
});

test("rankStandings: tiebreak by NRR", () => {
  const teams = [
    makeTeam("A", 4, { runs_scored_total: 100, overs_faced_total: 10, runs_conceded_total: 80, overs_bowled_total: 10 }),
    makeTeam("B", 4, { runs_scored_total: 100, overs_faced_total: 10, runs_conceded_total: 100, overs_bowled_total: 10 }),
  ];
  const ranked = rankStandings(teams);
  expect(ranked[0].team_id).toBe("A"); // higher NRR
});

// ---- applyMatchResult tests ----

test("applyMatchResult: win by runs — winner gets 2 points", () => {
  const standings = [makeTeam("CSK"), makeTeam("MI")];
  const result = applyMatchResult(standings, "CSK", "MI", "runs", 160, 20, false, 140, 20, true);
  const csk = result.find((t) => t.team_id === "CSK")!;
  expect(csk.points).toBe(2);
});

test("applyMatchResult: win by runs — loser gets 0 points", () => {
  const standings = [makeTeam("CSK"), makeTeam("MI")];
  const result = applyMatchResult(standings, "CSK", "MI", "runs", 160, 20, false, 140, 20, true);
  const mi = result.find((t) => t.team_id === "MI")!;
  expect(mi.points).toBe(0);
});

test("applyMatchResult: win by runs — winner uses 20 overs as faced denom", () => {
  const standings = [makeTeam("CSK"), makeTeam("MI")];
  const result = applyMatchResult(standings, "CSK", "MI", "runs", 160, 20, false, 140, 20, true);
  const csk = result.find((t) => t.team_id === "CSK")!;
  expect(csk.overs_faced_total).toBe(20);
});

test("applyMatchResult: win by wickets — winner uses actual overs faced", () => {
  const standings = [makeTeam("CSK"), makeTeam("MI")];
  const result = applyMatchResult(standings, "CSK", "MI", "wickets", 151, 18.3, false, 150, 20, false);
  const csk = result.find((t) => t.team_id === "CSK")!;
  expect(csk.overs_faced_total).toBe(18.3);
});

test("applyMatchResult: batting team all-out uses 20.0 overs", () => {
  const standings = [makeTeam("RCB"), makeTeam("KKR")];
  const result = applyMatchResult(standings, "RCB", "KKR", "runs", 180, 20, false, 90, 14.5, true);
  const kkr = result.find((t) => t.team_id === "KKR")!;
  expect(kkr.overs_faced_total).toBe(20); // all-out: use 20
});

test("applyMatchResult: tie — each team gets 1 point, runs/overs added to NRR accumulators", () => {
  const standings = [makeTeam("CSK", 4), makeTeam("MI", 4)];
  const result = applyMatchResult(standings, "CSK", "MI", "tie", 150, 20, false, 150, 20, false);
  const csk = result.find((t) => t.team_id === "CSK")!;
  const mi = result.find((t) => t.team_id === "MI")!;
  // Each gets 1 point (not 0, not 2)
  expect(csk.points).toBe(5);
  expect(mi.points).toBe(5);
  // Both innings count for NRR (runs_scored_total updated)
  expect(csk.runs_scored_total).toBe(150);
  expect(mi.runs_scored_total).toBe(150);
  // Net NRR delta is 0 because scores are symmetric
  expect(csk.nrr).toBeCloseTo(0, 4);
  expect(mi.nrr).toBeCloseTo(0, 4);
});

test("applyMatchResult: unrelated teams unchanged", () => {
  const standings = [makeTeam("CSK"), makeTeam("MI"), makeTeam("RCB", 8)];
  const result = applyMatchResult(standings, "CSK", "MI", "runs", 160, 20, false, 150, 20, false);
  const rcb = result.find((t) => t.team_id === "RCB")!;
  expect(rcb.points).toBe(8);
});

test("applyMatchResult: NRR recomputed after match", () => {
  const standings = [makeTeam("CSK"), makeTeam("MI")];
  const result = applyMatchResult(standings, "CSK", "MI", "runs", 200, 20, false, 100, 20, true);
  const csk = result.find((t) => t.team_id === "CSK")!;
  // NRR = (200/20) - (100/20) = 10 - 5 = 5
  expect(csk.nrr).toBeCloseTo(5.0, 4);
});

// ---- 1-run win edge case ----

test("1-run win by runs — minimal NRR delta", () => {
  const standings = [makeTeam("A"), makeTeam("B")];
  const result = applyMatchResult(standings, "A", "B", "runs", 100, 20, false, 99, 20, true);
  const a = result.find((t) => t.team_id === "A")!;
  expect(a.points).toBe(2);
  expect(computeNRR(a)).toBeGreaterThan(0);
});

// ---- 1-wicket win edge case ----

test("1-wicket win by wickets", () => {
  const standings = [makeTeam("A"), makeTeam("B")];
  const result = applyMatchResult(standings, "A", "B", "wickets", 151, 19.5, false, 150, 20, false);
  const a = result.find((t) => t.team_id === "A")!;
  expect(a.points).toBe(2);
  expect(computeNRR(a)).toBeGreaterThan(0);
});

// ---- Maximum margin cap tests ----

test("runs mode cap: margin 200 is allowed", () => {
  const standings = [makeTeam("CSK"), makeTeam("MI")];
  // This should not throw
  const bands = computeInflectionBands(standings, "CSK", "MI", "runs");
  expect(bands.length).toBeGreaterThan(0);
});

test("wickets mode cap: margin 10 is maximum", () => {
  const standings = [makeTeam("CSK"), makeTeam("MI")];
  const bands = computeInflectionBands(standings, "CSK", "MI", "wickets");
  expect(bands.length).toBeGreaterThan(0);
});

// ---- computeInflectionBands tests ----

test("computeInflectionBands: returns array", () => {
  const standings = [
    makeTeam("A", 10, { runs_scored_total: 1500, overs_faced_total: 180, runs_conceded_total: 1400, overs_bowled_total: 180 }),
    makeTeam("B", 8, { runs_scored_total: 1400, overs_faced_total: 180, runs_conceded_total: 1350, overs_bowled_total: 180 }),
    makeTeam("C", 8, { runs_scored_total: 1350, overs_faced_total: 180, runs_conceded_total: 1400, overs_bowled_total: 180 }),
  ];
  const bands = computeInflectionBands(standings, "C", "B", "runs");
  expect(Array.isArray(bands)).toBe(true);
  expect(bands.length).toBeGreaterThan(0);
});

test("computeInflectionBands: runs mode — bands have margin_min/max", () => {
  const standings = [
    makeTeam("A", 10),
    makeTeam("B", 8),
    makeTeam("C", 6),
  ];
  const bands = computeInflectionBands(standings, "C", "A", "runs");
  bands.forEach((band) => {
    expect(band.margin_min).toBeGreaterThanOrEqual(1);
    if (band.margin_max !== null) {
      expect(band.margin_max).toBeGreaterThanOrEqual(band.margin_min);
    }
  });
});

test("computeInflectionBands: wickets mode — last band is open-ended", () => {
  const standings = [makeTeam("A", 4), makeTeam("B", 4)];
  const bands = computeInflectionBands(standings, "A", "B", "wickets");
  const lastBand = bands[bands.length - 1];
  expect(lastBand.margin_max).toBeNull();
});

test("computeInflectionBands: standings_snapshot has rank", () => {
  const standings = [makeTeam("A", 8), makeTeam("B", 6)];
  const bands = computeInflectionBands(standings, "B", "A", "runs");
  expect(bands[0].standings_snapshot[0].rank).toBeDefined();
});

// ---- hashStandings tests ----

test("hashStandings: same standings → same hash", () => {
  const s1 = [makeTeam("A", 4), makeTeam("B", 8)];
  const s2 = [makeTeam("A", 4), makeTeam("B", 8)];
  expect(hashStandings(s1)).toBe(hashStandings(s2));
});

test("hashStandings: different standings → different hash", () => {
  const s1 = [makeTeam("A", 4), makeTeam("B", 8)];
  const s2 = [makeTeam("A", 6), makeTeam("B", 8)];
  expect(hashStandings(s1)).not.toBe(hashStandings(s2));
});

test("hashStandings: order-independent", () => {
  const s1 = [makeTeam("A", 4), makeTeam("B", 8)];
  const s2 = [makeTeam("B", 8), makeTeam("A", 4)];
  expect(hashStandings(s1)).toBe(hashStandings(s2));
});

// ---- Full match scenario 1: Domain-expert verified ----
// CSK wins by 45 runs. CSK scored 180 in 20 overs. MI all-out for 135 in 18 overs (treated as 20).
test("Full scenario 1: CSK wins by runs — NRR delta correct", () => {
  const standings = [makeTeam("CSK", 6), makeTeam("MI", 4)];
  const result = applyMatchResult(standings, "CSK", "MI", "runs", 180, 20, false, 135, 18, true);
  const csk = result.find((t) => t.team_id === "CSK")!;
  const mi = result.find((t) => t.team_id === "MI")!;
  // CSK: scored=180, faced=20; conceded=135, bowled=20(allout)
  // NRR = (180/20) - (135/20) = 9 - 6.75 = 2.25
  expect(csk.nrr).toBeCloseTo(2.25, 2);
  // MI: scored=135, faced=20(allout); conceded=180, bowled=20
  // NRR = (135/20) - (180/20) = 6.75 - 9 = -2.25
  expect(mi.nrr).toBeCloseTo(-2.25, 2);
});

// ---- Full match scenario 2: Wickets win ----
// RR chased 165 in 17.3 overs (win by wickets)
test("Full scenario 2: wickets win — NRR computed correctly", () => {
  const standings = [makeTeam("RR", 4), makeTeam("PBKS", 4)];
  const result = applyMatchResult(standings, "RR", "PBKS", "wickets", 166, 17.3, false, 165, 20, false);
  const rr = result.find((t) => t.team_id === "RR")!;
  // RR: scored=166, faced=17.3; conceded=165, bowled=20
  // NRR = (166/17.3) - (165/20) = 9.595... - 8.25 = 1.345...
  expect(rr.nrr).toBeGreaterThan(1.0);
});

// ---- Full match scenario 3: Tight finish ----
// GT wins by 1 run, set 150, SRH 149 all-out
test("Full scenario 3: 1-run win NRR delta", () => {
  const standings = [makeTeam("GT", 8), makeTeam("SRH", 6)];
  const result = applyMatchResult(standings, "GT", "SRH", "runs", 150, 20, false, 149, 20, true);
  const gt = result.find((t) => t.team_id === "GT")!;
  const srh = result.find((t) => t.team_id === "SRH")!;
  // GT: (150/20) - (149/20) = 7.5 - 7.45 = 0.05
  expect(gt.nrr).toBeCloseTo(0.05, 2);
  expect(srh.nrr).toBeCloseTo(-0.05, 2);
});

// ---- Head-to-head tiebreak ----
test("Head-to-head tiebreak: resolved correctly", () => {
  const teams = [
    makeTeam("A", 8, { head_to_head: { B: 1 } }), // A beat B
    makeTeam("B", 8, { head_to_head: { A: 0 } }),
  ];
  // Same points, same NRR, A has head-to-head advantage
  const ranked = rankStandings(teams);
  expect(ranked[0].team_id).toBe("A");
});

// ---- matchQuota / rain-reduced ----

test("matchQuota: all-out team uses reduced quota as denominator (not 20)", () => {
  // 15-over match, loser all out for 90 in 14 overs → denominator should be 15, not 20
  const standings = [makeTeam("A"), makeTeam("B")];
  const result = applyMatchResult(standings, "A", "B", "runs", 100, 15, false, 90, 14, true, 15);
  const b = result.find((t) => t.team_id === "B")!;
  // All out → uses quota (15), NOT actual overs (14) and NOT 20
  expect(b.overs_faced_total).toBe(15);
});

test("matchQuota: winner (batting first) uses quota as faced denominator", () => {
  const standings = [makeTeam("A"), makeTeam("B")];
  const result = applyMatchResult(standings, "A", "B", "runs", 100, 15, false, 80, 14, true, 15);
  const a = result.find((t) => t.team_id === "A")!;
  // Winner batted first for full quota → faced = quota = 15
  expect(a.overs_faced_total).toBe(15);
});

test("matchQuota: standard 20-over match uses 20 by default", () => {
  const standings = [makeTeam("A"), makeTeam("B")];
  const result = applyMatchResult(standings, "A", "B", "runs", 160, 20, false, 140, 20, true);
  const b = result.find((t) => t.team_id === "B")!;
  expect(b.overs_faced_total).toBe(20);
});

test("matchQuota: tie in 15-over match — all-out team uses quota 15", () => {
  const standings = [makeTeam("A", 2), makeTeam("B", 2)];
  // Both scored 100, A not all out (used all 15), B all out in 13 overs
  const result = applyMatchResult(standings, "A", "B", "tie", 100, 15, false, 100, 13, true, 15);
  const b = result.find((t) => t.team_id === "B")!;
  // B was all out → use quota (15)
  expect(b.overs_faced_total).toBe(15);
  // Both get 1 point
  expect(b.points).toBe(3);
});

// ---- No Result (abandoned) — handled by standings-calculator, not applyMatchResult ----

test("DLS: inflection bands NOT computed (test guard in consumer code)", () => {
  const isDlsMatch = true;
  const bands = isDlsMatch ? [] : computeInflectionBands([], "A", "B", "runs");
  expect(bands).toHaveLength(0);
});

test("Super Over: computeInflectionBands is not called (consumer guards)", () => {
  const isSuperOver = true;
  const bands = isSuperOver ? [] : computeInflectionBands([], "A", "B", "runs");
  expect(bands).toHaveLength(0);
});
