import type { z } from "zod";
import type { scoringDefinition } from "@myself/schema";

/**
 * YBM scoring definitions. All consume CANONICAL codes (the crosswalk handles
 * legacy 1-based codings upstream). `verified: false` marks rules transcribed
 * from standard published practice that must still be checked against the
 * licensed scoring documentation before instrument approval — the platform
 * never presents unverified scoring as authoritative.
 */

export type ScoringInput = z.input<typeof scoringDefinition>;

const q = (ns: number[]): string[] => ns.map((n) => `q${n}`);

/** The SDQ's scoring, the same for the 11–17 and the 18+ self-report: canonical
 * 0-2 codes; 5 reverse items; subscale sums with standard >=3-of-5 proration;
 * total difficulties = sum of the 4 problem subscales. */
const sdqSteps: ScoringInput["steps"] = [
  { op: "reverse", items: q([7, 11, 14, 21, 25]), maxPlusMin: 2 },
  { op: "sum", items: q([3, 8, 13, 16, 24]), output: "emotional", minValid: 3, prorate: true },
  { op: "sum", items: q([5, 7, 12, 18, 22]), output: "conduct", minValid: 3, prorate: true },
  { op: "sum", items: q([2, 10, 15, 21, 25]), output: "hyperactivity", minValid: 3, prorate: true },
  { op: "sum", items: q([6, 11, 14, 19, 23]), output: "peer", minValid: 3, prorate: true },
  { op: "sum", items: q([1, 4, 9, 17, 20]), output: "prosocial", minValid: 3, prorate: true },
  { op: "sum", items: ["emotional", "conduct", "hyperactivity", "peer"], output: "total_difficulties", minValid: 4 },
];

/** SDQ self-report 11–17. 1.0.1 (D-51): names instrument version 2.0; the
 * scoring itself is unchanged. */
export const scoreSdq25S: ScoringInput = {
  key: "score.sdq25_s",
  version: "1.0.1",
  instrument: "sdq25_s",
  instrumentVersion: "2.0",
  steps: sdqSteps,
  provenance:
    "Standard youthinmind SDQ scoring (0-2 coding, reverse items 7/11/14/21/25, subscale proration >=3 items, total difficulties excludes prosocial). Verify against the youthinmind scoring sheet before approval.",
  verified: false,
};

/** SDQ self-report 18+ (D-51): scored as the 11–17. No bands — youthinmind has
 * not validated the 4–17 cut-points for it. */
export const scoreSdq25S18: ScoringInput = {
  key: "score.sdq25_s18",
  version: "1.0.0",
  instrument: "sdq25_s18",
  instrumentVersion: "1.0",
  steps: sdqSteps,
  provenance:
    "youthinmind, 'Scoring the Strengths & Difficulties Questionnaire for age 4-17 or 18+' (20 June 2016): the scoring instructions are 'identical for the similarly-worded 18+ SDQ'; the 4–17 cut-points 'have not been validated for use with the 18+ SDQ', so none are applied.",
  verified: false,
};

/** RCADS-25: canonical 0-3 codes; plain subscale + total sums (T-score norms
 * are a later, versioned addition once the official tables are filed).
 *
 * 2.0.0 (D-50) uses the published key: depression is items 1, 4, 8, 10, 13, 15,
 * 16, 19, 21 and 24 — the full RCADS's ten major-depression items. 1.0.0 counted
 * item 18 ("I think about death", a generalised-anxiety item in the RCADS-47)
 * as depression and item 24 ("I feel restless", a major-depression item) as
 * anxiety, so its subscales were each one item off in r1.0.0–r7.2.0; the total
 * was right. MAJOR, because the subscales do not pool across the change. */
export const scoreRcads25: ScoringInput = {
  key: "score.rcads25",
  version: "2.0.0",
  instrument: "rcads25",
  instrumentVersion: "1.0",
  steps: [
    { op: "sum", items: q([1, 4, 8, 10, 13, 15, 16, 19, 21, 24]), output: "depression", minValid: 10 },
    { op: "sum", items: q([2, 3, 5, 6, 7, 9, 11, 12, 14, 17, 18, 20, 22, 23, 25]), output: "anxiety", minValid: 15 },
    { op: "sum", items: ["depression", "anxiety"], output: "total", minValid: 2 },
  ],
  provenance:
    "Ebesutani et al. (2012) RCADS-25 raw-score structure. Item-to-subscale allocation and official missing-data/T-score rules to be verified against rcads.ucla.edu materials before approval.",
  verified: false,
};

/** SWEMWBS: raw sum 7-35. The published raw->metric conversion table must be
 * transcribed from the licensed Warwick scoring documentation — deliberately
 * NOT reproduced from memory here (no invented constants).
 *
 * 1.0.1 (D-49) names the items by their keys. 1.0.0 summed `q1`…`q7`, which the
 * instrument has never had — its items are keyed by meaning — so every raw total
 * in releases r1.0.0–r7.1.0 is blank. The rule itself is unchanged. */
export const scoreSwemwbs: ScoringInput = {
  key: "score.swemwbs",
  version: "1.0.1",
  instrument: "swemwbs",
  instrumentVersion: "1.0",
  steps: [
    {
      op: "sum",
      // In questionnaire order: items 1–7 of the published scale.
      items: ["optimistic", "useful", "relaxed", "problems", "thinking", "close", "mind"],
      output: "raw_total",
      minValid: 7,
    },
  ],
  provenance:
    "SWEMWBS raw total (all 7 items required, per standard guidance). The metric-conversion lookup step is intentionally absent until the licensed conversion table is filed and transcribed (then added as version 1.1.0).",
  verified: false,
};

/** STAI-5 state: plain sum of the 5 items (all anxiety-present phrasing).
 *
 * 1.0.1 (D-49) names the items by their keys; 1.0.0 summed `q1`…`q5`, which the
 * instrument has never had, so every total in releases r1.0.0–r7.1.0 is blank. */
export const scoreStai5: ScoringInput = {
  key: "score.stai5",
  version: "1.0.1",
  instrument: "stai5_s",
  instrumentVersion: "1.0",
  steps: [{ op: "sum", items: ["upset", "frightened", "nervous", "jittery", "confused"], output: "state_anxiety", minValid: 5 }],
  provenance: "Zsido et al. (2020) STAI-5: sum of five 1-4 items. Verify no reverse-scored items against the publication before approval.",
  verified: false,
};

/** BIS/BAS 12-item YBM subset: subscale sums in the administered coding
 * (1 = very true .. 4 = very false). Direction handling per Carver & White is
 * deliberately deferred to verification — the administered subset's scoring
 * convention (whether to reverse so higher = more of trait) must be fixed
 * against the source study before approval. */
export const scoreBisbas12: ScoringInput = {
  key: "score.bisbas12_ybm",
  version: "1.0.0",
  instrument: "bisbas12_ybm",
  instrumentVersion: "1.0",
  steps: [
    { op: "sum", items: ["bis1", "bis2", "bis3", "bis4"], output: "bis_raw", minValid: 4 },
    { op: "sum", items: ["rr1", "rr2", "rr3", "rr4"], output: "bas_reward_raw", minValid: 4 },
    { op: "sum", items: ["dr1", "dr2", "dr3", "dr4"], output: "bas_drive_raw", minValid: 4 },
  ],
  provenance:
    "Raw sums in administered coding (1=very true .. 4=very false); outputs suffixed _raw to signal direction is NOT yet normalised. Carver & White (1994) reverse-scoring convention for this subset to be verified before approval (A-22).",
  verified: false,
};

/** EHI-SF: item recode to -100..100 (canonical right-first anchors), mean LQ,
 * Veale (2014) classification bands pending verification. */
export const scoreEhiSf: ScoringInput = {
  key: "score.ehi_sf",
  version: "1.0.0",
  instrument: "ehi_sf",
  instrumentVersion: "1.0",
  steps: [
    {
      op: "recode",
      items: ["writing", "throwing", "toothbrush", "spoon"],
      map: { "1": 100, "2": 50, "3": 0, "4": -50, "5": -100 },
    },
    { op: "mean", items: ["writing", "throwing", "toothbrush", "spoon"], output: "lq", minValid: 4 },
    {
      // Veale (2014) reports left-handed ≤ -60, right-handed ≥ +60, mixed in
      // between. These labels are read back to the participant inside the
      // sentence "your answers suggest you're ___", so they are written to
      // complete it plainly (D-34).
      op: "classify",
      input: "lq",
      bands: [
        { label: "very left-handed", min: -100, max: -90 },
        { label: "left-handed", min: -89.999, max: -60 },
        { label: "mostly left-handed", min: -59.999, max: -20 },
        { label: "equally comfortable with either hand", min: -19.999, max: 19.999 },
        { label: "mostly right-handed", min: 20, max: 59.999 },
        { label: "right-handed", min: 60, max: 89.999 },
        { label: "very right-handed", min: 90, max: 100 },
      ],
      output: "lq_band",
    },
  ],
  provenance:
    "EHI-SF laterality quotient as the mean of items scored 100..-100 (canonical right-first anchors; positive = right-handed). Band labels follow Veale (2014) cutoffs (left ≤ -60, right ≥ +60) with the mixed range split for participant-facing wording only — the cutoffs themselves are unchanged and lq is the analysed variable (D-33).",
  verified: false,
};

/** PHQ-4 (Kroenke et al., 2009): total 0–12, GAD-2 (items 1–2) and PHQ-2
 * (items 3–4) 0–6 each; a subscale of 3 or more is the published screening
 * cut-point. */
export const scorePhq4: ScoringInput = {
  key: "score.phq4",
  version: "1.0.0",
  instrument: "phq4",
  instrumentVersion: "1.0",
  steps: [
    { op: "sum", items: ["nervous", "worrying", "interest", "down"], output: "phq4_total", minValid: 4 },
    { op: "sum", items: ["nervous", "worrying"], output: "gad2", minValid: 2 },
    { op: "sum", items: ["interest", "down"], output: "phq2", minValid: 2 },
    {
      op: "classify",
      input: "phq4_total",
      bands: [
        { label: "normal", min: 0, max: 2 },
        { label: "mild", min: 3, max: 5 },
        { label: "moderate", min: 6, max: 8 },
        { label: "severe", min: 9, max: 12 },
      ],
      output: "phq4_band",
    },
  ],
  provenance: "Kroenke et al. (2009): total 0–12 banded normal 0–2, mild 3–5, moderate 6–8, severe 9–12; GAD-2 and PHQ-2 each ≥3 suggests a positive screen.",
  verified: false,
};

/** Grit-S (D-103), as Duckworth's sheet scores it. Codes run 1 = very much
 * like me … 5 = not like me at all. Items 2, 4, 7 and 8 score 5 for "very much
 * like me", so their codes are reversed (6 − code); items 1, 3, 5 and 6 score
 * the code as it is. Grit is the mean of all eight, 1 (not at all gritty) to 5
 * (extremely gritty). The two subscale means are Duckworth & Quinn's (2009)
 * factors. */
export const scoreGritS: ScoringInput = {
  key: "score.grit_s",
  version: "1.0.0",
  instrument: "grit_s",
  instrumentVersion: "1.0",
  steps: [
    { op: "reverse", items: q([2, 4, 7, 8]), maxPlusMin: 6 },
    { op: "mean", items: q([1, 2, 3, 4, 5, 6, 7, 8]), output: "grit", minValid: 8 },
    { op: "mean", items: q([1, 3, 5, 6]), output: "consistency_of_interest", minValid: 4 },
    { op: "mean", items: q([2, 4, 7, 8]), output: "perseverance_of_effort", minValid: 4 },
  ],
  provenance:
    "Duckworth's Short Grit Scale sheet: items 2, 4, 7, 8 score 5 (very much like me) to 1 (not like me at all); items 1, 3, 5, 6 score 1 to 5; 'Add up all the points and divide by 8', 1 = not at all gritty to 5 = extremely gritty. Subscales (consistency of interest 1, 3, 5, 6; perseverance of effort 2, 4, 7, 8) from Duckworth & Quinn (2009).",
  verified: false,
};

/** ASRS-5 (D-104): PROVISIONAL, NOT the published score. Ustun et al. (2017)
 * built the scale with "optimal integer weights" (RiskSLIM), so the screening
 * score weights each answer by question; those weights and the cut-point are
 * still to be taken from the paper or the Harvard/NYU scoring sheet. Until
 * then, only the plain 0-24 total of the six answers. */
export const scoreAsrs5: ScoringInput = {
  key: "score.asrs5",
  version: "1.0.0",
  instrument: "asrs5",
  instrumentVersion: "1.0",
  steps: [{ op: "sum", items: q([1, 2, 3, 4, 5, 6]), output: "total", minValid: 6 }],
  provenance: "Provisional plain total (0-24), not the published weighted score: Ustun et al. (2017) use item-specific integer weights (RiskSLIM). Replace with the published weights and cut-point before use.",
  verified: false,
};

/** DAFI (D-110): every subscale is the mean of its items, coded 0-4, as the
 * DIORA user guide says ("added up and divided by the number of items"). The
 * guide does not say what to do with a missing answer, so a subscale needs all
 * of its items. */
export const scoreDafiActivity: ScoringInput = {
  key: "score.dafi_activity",
  version: "1.0.0",
  instrument: "dafi_activity",
  instrumentVersion: "1.0",
  steps: [
    { op: "mean", items: q([3, 4, 8, 12, 13, 19, 20]), output: "risky_content", minValid: 7 },
    { op: "mean", items: q([9, 11, 17, 18]), output: "risky_interactions", minValid: 4 },
    { op: "mean", items: q([1, 10, 14]), output: "leisure_activities", minValid: 3 },
    { op: "mean", items: q([2, 5, 7]), output: "social_engagement", minValid: 3 },
    { op: "mean", items: q([6, 15, 16]), output: "social_comparisons", minValid: 3 },
  ],
  provenance:
    "DAFI user guide (DIORA, November 2024), 'My online activity': five subscales, each the sum of its items (0 = never … 4 = at least every day) divided by the number of items. Risky content 3, 4, 8, 12, 13, 19, 20; risky interactions 9, 11, 17, 18; leisure activities 1, 10, 14; social engagement 2, 5, 7; social comparisons 6, 15, 16. No rule for missing answers is given, so all items are required.",
  verified: false,
};

export const scoreDafiFeelings: ScoringInput = {
  key: "score.dafi_feelings",
  version: "1.0.0",
  instrument: "dafi_feelings",
  instrumentVersion: "1.0",
  steps: [
    { op: "mean", items: q([1, 2, 3, 6, 8, 9, 13, 15, 17, 19, 21, 23]), output: "positive_reactions", minValid: 12 },
    { op: "mean", items: q([5, 7, 10, 11, 12, 16, 20]), output: "negative_self_reactions", minValid: 7 },
    { op: "mean", items: q([4, 14, 18, 22, 24]), output: "negative_stress_reactions", minValid: 5 },
  ],
  provenance:
    "DAFI user guide (DIORA, November 2024), 'How it made me feel': three subscales, each the mean of its items coded 0-4. Positive 1, 2, 3, 6, 8, 9, 13, 15, 17, 19, 21, 23; negative self 5, 7, 10, 11, 12, 16, 20; negative stress 4, 14, 18, 22, 24. The guide's bullet list says '5 items' for stress but lists only 4, 14, 18, 24, and says the section has 20 items (it has 24); its table puts Upset (22) in stress, which makes five, so the table is followed. To confirm with DIORA.",
  verified: false,
};

export const allScoring: ScoringInput[] = [
  scoreSdq25S,
  scoreSdq25S18,
  scoreRcads25,
  scoreSwemwbs,
  scoreStai5,
  scoreBisbas12,
  scoreEhiSf,
  scorePhq4,
  scoreGritS,
  scoreAsrs5,
  scoreDafiActivity,
  scoreDafiFeelings,
];
