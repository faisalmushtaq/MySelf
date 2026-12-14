import type { ResponseScale, ScaleOption } from "@myself/schema";
import { opt, opts } from "./util.js";

/**
 * Shared response scales for the YBM library.
 * Every migrated option carries its legacy Qualtrics recode (`legacyCode`);
 * canonical codes are clean and ordinal. The crosswalk is generated from
 * these pairs — codes are never silently recoded (docs/07 §2).
 * All code maps are taken verbatim from the QSF (docs/10 §3).
 */

export const yesNo: ResponseScale = {
  key: "scale.yes_no",
  version: "1.0.0",
  name: "Yes / No",
  direction: "unordered",
  options: [opt(1, "Yes", 1), opt(2, "No", 2)],
};

export const yesNoUnsure: ResponseScale = {
  key: "scale.yes_no_unsure",
  version: "1.0.0",
  name: "Yes / No / Unsure",
  direction: "unordered",
  options: [opt(1, "Yes", 1), opt(2, "No", 2), opt(3, "Unsure", 3, "dont_know")],
};

export const yesNoSometimes: ResponseScale = {
  key: "scale.yes_no_sometimes",
  version: "1.0.0",
  name: "Yes / No / Sometimes",
  direction: "unordered",
  options: [opt(1, "Yes", 1), opt(2, "No", 2), opt(3, "Sometimes", 3)],
};

export const gender4: ResponseScale = {
  key: "scale.gender_4",
  version: "1.0.0",
  name: "Gender (4 options)",
  direction: "unordered",
  options: [
    opt(1, "Male", 1),
    opt(2, "Female", 2),
    opt(3, "Non-binary / third gender", 3),
    opt(4, "Prefer not to say", 4, "decline"),
  ],
};

/**
 * UK-census-style 20-option ethnicity list, codes identical to Qualtrics.
 *
 * 2.0.0 (D-53): listed most common first in West Yorkshire, so most people find
 * theirs at the top. Order from usual residents of Bradford, Calderdale,
 * Kirklees, Leeds and Wakefield in the 2021 Census (ONS table TS021, Open
 * Government Licence), share of 2,351,579 in brackets. Codes are exactly those
 * of 1.0.0 — only the order on screen changed — so answers compare across
 * releases. "Prefer not to say" stays last.
 */
const ethnicityLabels: Record<number, string> = {
  1: "Indian",
  2: "Pakistani",
  3: "Bangladeshi",
  4: "Chinese",
  5: "Any other Asian background",
  6: "Caribbean",
  7: "African",
  8: "Any other Black, Black British, or Caribbean background",
  9: "White and Black Caribbean",
  10: "White and Black African",
  11: "White and Asian",
  12: "Any other Mixed or multiple ethnic backgrounds",
  13: "English, Welsh, Scottish, Northern Irish or British",
  14: "Irish",
  15: "Gypsy or Irish Traveller",
  16: "Roma",
  17: "Any other White background",
  18: "Any other ethnic group",
  19: "Arab",
};
const ethnicityByWestYorkshire2021 = [
  13, // White: English, Welsh, Scottish, Northern Irish or British (72.0%)
  2, // Pakistani (10.7%)
  17, // Other White (3.7%)
  1, // Indian (2.7%)
  7, // African (2.0%)
  18, // Any other ethnic group (1.2%)
  5, // Other Asian (1.2%)
  9, // White and Black Caribbean (1.0%)
  11, // White and Asian (0.9%)
  3, // Bangladeshi (0.9%)
  6, // Caribbean (0.7%)
  14, // Irish (0.6%)
  12, // Other Mixed (0.5%)
  4, // Chinese (0.5%)
  19, // Arab (0.5%)
  8, // Other Black (0.4%)
  10, // White and Black African (0.3%)
  16, // Roma (0.2%)
  15, // Gypsy or Irish Traveller (0.1%)
];

export const ethnicityUk20: ResponseScale = {
  key: "scale.ethnicity_uk20",
  version: "2.0.0",
  name: "Ethnic origin (UK, 20 options; most common in West Yorkshire first)",
  direction: "unordered",
  options: [
    ...ethnicityByWestYorkshire2021.map((code) => opt(code, ethnicityLabels[code]!, code)),
    opt(20, "Prefer not to say", 20, "decline"),
  ],
};

/** Whether English was the first language spoken (D-53). */
export const firstLanguageEnglish: ResponseScale = {
  key: "scale.first_language_english",
  version: "1.0.0",
  name: "English as first language (yes / no / alongside another)",
  direction: "unordered",
  options: [
    opt(1, "Yes"),
    opt(2, "No"),
    opt(3, "I learned English and another language at the same time"),
  ],
};

/**
 * Languages other than English (D-53), most common first in West Yorkshire:
 * the languages the 2021 Census names individually (table TS024, main
 * language, usual residents of Bradford, Calderdale, Kirklees, Leeds and
 * Wakefield, ONS, Open Government Licence), in order of how many people there
 * gave each as their main language. Anything else is "Another language",
 * named in a box.
 */
export const LANGUAGES: { code: number; label: string; key: string }[] = [
  { code: 1, label: "Urdu", key: "urdu" }, // 29,077
  { code: 2, label: "Punjabi", key: "punjabi" }, // 27,309
  { code: 3, label: "Polish", key: "polish" }, // 26,929
  { code: 4, label: "Arabic", key: "arabic" }, // 9,443
  // Mandarin and Cantonese separately (D-58): not mutually intelligible as
  // spoken languages, so one "Chinese" option could not say which is meant.
  // Together 6,633 in West Yorkshire; kept side by side where "Chinese" was.
  // NEW CODES, 16 and 17: code 5 was "Chinese (Mandarin or Cantonese)" in
  // the fielded 10.0.0, and a code never changes meaning once answers carry
  // it. 5 is retired, not reused.
  { code: 16, label: "Mandarin Chinese", key: "mandarin" },
  { code: 17, label: "Cantonese Chinese", key: "cantonese" },
  { code: 6, label: "Gujarati", key: "gujarati" }, // 5,998
  { code: 7, label: "Bengali (including Sylheti)", key: "bengali" }, // 5,488
  { code: 8, label: "Portuguese", key: "portuguese" }, // 4,610
  { code: 9, label: "Spanish", key: "spanish" }, // 3,799
  { code: 10, label: "Russian", key: "russian" }, // 2,865
  { code: 11, label: "French", key: "french" }, // 2,273
  { code: 12, label: "Tamil", key: "tamil" }, // 1,254
  { code: 13, label: "British Sign Language", key: "bsl" }, // 1,106
  { code: 14, label: "Turkish", key: "turkish" }, // 739
];
/** "Another language", as fielded in 10.0.0. */
export const ANOTHER_LANGUAGE_CODE = 15;
/** Fielded in 10.0.0 as "Chinese (Mandarin or Cantonese)"; retired when Mandarin and Cantonese were split (D-58). */
export const RETIRED_LANGUAGE_CODES = [5];

export const otherLanguages: ResponseScale = {
  key: "scale.other_languages",
  version: "1.0.0",
  name: "Languages other than English (most common in West Yorkshire first; select all)",
  direction: "unordered",
  options: [
    ...LANGUAGES.map((l) => opt(l.code, l.label)),
    opt(ANOTHER_LANGUAGE_CODE, "Another language", undefined, "other_specify"),
  ],
};

/**
 * How well a language is understood, or spoken (D-53, D-58). Worded after the
 * Census question on English ("very well / well / not well / not at all"),
 * with "only a few words" before "not at all". ONE scale for both questions,
 * so understanding and speaking are directly comparable: someone who
 * understands Urdu very well and speaks only a few words (receptive, not
 * expressive, bilingualism) is 1 on one and 4 on the other.
 */
export const languageAbility5: ResponseScale = {
  key: "scale.language_ability_5",
  version: "1.0.0",
  name: "How well a language is understood or spoken (very well to not at all)",
  direction: "descending",
  options: [opt(1, "Very well"), opt(2, "Well"), opt(3, "Not very well"), opt(4, "Only a few words"), opt(5, "Not at all")],
  scoringNote:
    "1 = very well … 5 = not at all. The same scale for understanding and speaking, so speak_<language> − understand_<language> > 0 marks a language understood better than it is spoken.",
};

/**
 * Sleep Quality Scale (Snyder et al., 2018): 0-10, with the published
 * groupings drawn beneath the numbers (D-53). The number is the answer and
 * the score; the band is shown, never stored.
 */
export const sqs11: ResponseScale = {
  key: "scale.sqs_0_10",
  version: "1.0.0",
  name: "Sleep Quality Scale, 0 (Terrible) to 10 (Excellent)",
  direction: "ascending",
  options: Array.from({ length: 11 }, (_, n) => ({
    code: n,
    label: String(n),
    value: n,
    kind: "substantive" as const,
    textEntry: false,
  })),
  bands: [
    { label: "Terrible", from: 0, to: 0 },
    { label: "Poor", from: 1, to: 3 },
    { label: "Fair", from: 4, to: 6 },
    { label: "Good", from: 7, to: 9 },
    { label: "Excellent", from: 10, to: 10 },
  ],
  scoringNote: "Score = the number chosen, 0-10. Bands (Snyder et al., 2018): 0 terrible, 1-3 poor, 4-6 fair, 7-9 good, 10 excellent.",
};

/**
 * How family manage social media (D-53). The study's own options, not a
 * published measure; asked only of those who said their family does.
 */
export const smFamilyControlHow: ResponseScale = {
  key: "scale.sm_family_control_how",
  version: "1.0.0",
  name: "How family manage social media use (select all)",
  direction: "unordered",
  options: [
    opt(1, "They set time limits or times when I can't use it"),
    opt(2, "They use parental controls or a monitoring app"),
    opt(3, "They decide which apps or sites I can use"),
    opt(4, "They check my messages, posts or who I follow"),
    opt(5, "They know my passwords or can get into my accounts"),
    opt(6, "They take my phone or device away at certain times"),
    opt(7, "They have to agree before I get a new app or account"),
    opt(8, "Something else", undefined, "other_specify"),
  ],
};

/**
 * How often AI chatbots are used (D-59). The study's own wording, with the
 * steps of the social-media frequency questions so the two sit side by side.
 */
export const aiUseFrequency: ResponseScale = {
  key: "scale.ai_use_frequency",
  version: "1.0.0",
  name: "How often AI chatbots are used (never to several times a day)",
  direction: "ascending",
  options: [
    opt(1, "Never"),
    // Published as "Less than once a week"; a code never changes meaning, so a
    // label for exactly once a week would need a new code (D-62).
    opt(2, "Less than once a week"),
    opt(3, "A few times a week"),
    opt(4, "Once a day"),
    opt(5, "Several times a day"),
  ],
  scoringNote: "1 = never … 5 = several times a day.",
};

/**
 * What AI chatbots are used for (D-59; select all). Emotional support (6) and
 * company (7) are separate from advice (5) and from everything practical, so
 * that use as a confidant or companion can be told apart.
 */
export const aiUsePurpose: ResponseScale = {
  key: "scale.ai_use_purpose",
  version: "1.0.0",
  name: "What AI chatbots are used for (select all)",
  direction: "unordered",
  options: [
    opt(1, "Schoolwork or homework"),
    opt(2, "Looking things up or answering questions"),
    opt(3, "Creative things, like stories, pictures or music"),
    opt(4, "Just for fun or to pass the time"),
    opt(5, "Advice about problems or decisions"),
    opt(6, "Talking about my feelings or when I'm upset"),
    opt(7, "Chatting to it as a friend or for company"),
    opt(8, "Something else", undefined, "other_specify"),
  ],
};

/** How using AI chatbots usually leaves someone feeling (D-59). */
export const aiUseFeeling: ResponseScale = {
  key: "scale.ai_use_feeling",
  version: "1.0.0",
  name: "How using AI chatbots usually feels afterwards",
  direction: "unordered",
  options: [opt(1, "Better"), opt(2, "About the same"), opt(3, "Worse"), opt(4, "It depends")],
};

/**
 * Hair type (1a-4c). Each option carries an illustration key so participants
 * choose by looking at the curl pattern rather than decoding a code; the
 * label stays authoritative and is shown with every tile.
 */
const hairLabels = ["1a", "1b", "1c", "2a", "2b", "2c", "3a", "3b", "3c", "4a", "4b", "4c"] as const;
const hairDescriptions: Record<string, string> = {
  "1a": "Straight, fine",
  "1b": "Straight, medium",
  "1c": "Straight, coarse",
  "2a": "Loose waves",
  "2b": "Defined waves",
  "2c": "Strong waves",
  "3a": "Loose curls",
  "3b": "Springy curls",
  "3c": "Tight curls",
  "4a": "Soft coils",
  "4b": "Zig-zag coils",
  "4c": "Tight coils",
};

/** A hairstyle option with its picture (D-99): the participant chooses by looking. */
const pictured = (code: number, token: string, label: string, description?: string) => ({
  ...opt(code, label),
  ...(description ? { description } : {}),
  illustration: `hairstyle:${token}`,
});

/**
 * How the hair is worn on the day (D-98, pictures D-99; select all). Braids,
 * cornrows, locs, a weave, extensions and the like change how the EEG cap
 * sits and how well the electrodes reach the scalp, which hair type alone
 * does not record. Each style is its own picture tile, drawn from behind, so
 * a participant chooses by looking: thick and thin cornrows are separate, as
 * are a weave, extensions and a wig, since each affects the cap differently.
 */
export const hairstyleWorn: ResponseScale = {
  key: "scale.hairstyle_worn",
  version: "1.1.0",
  name: "How the hair is worn today, in pictures (select all)",
  direction: "unordered",
  // Shown least hair to most, in families: short; worn down or out; tied up;
  // braided flat to the head; hanging braids, twists and locs; added hair.
  // Codes are in the order options were added, not the order shown (D-108).
  options: [
    pictured(11, "short", "Very short or shaved"),
    pictured(1, "loose", "Loose or down", "Worn down: straight, wavy or curly"),
    pictured(14, "afro", "Afro", "Worn out, with volume"),
    pictured(15, "half_up", "Half up, half down", "Some tied up, the rest down"),
    pictured(2, "tied", "Ponytail", "Or a low bun"),
    pictured(16, "top_knot", "High bun or top knot", "Tied on top of the head"),
    pictured(17, "puffs", "Puffs or two buns", "On top or at the sides"),
    pictured(18, "plaits", "One or two plaits", "Including pigtails and French plaits"),
    pictured(19, "bantu_knots", "Bantu knots", "Small coiled knots over the head"),
    pictured(3, "cornrows_thick", "Thick cornrows", "A few wide rows braided flat to the head"),
    pictured(4, "cornrows_thin", "Thin cornrows", "Many narrow rows braided flat to the head"),
    pictured(13, "cornrows_twists", "Cornrows into twists", "Flat rows at the front, twists or braids at the back"),
    pictured(5, "braids", "Box braids", "Many braids that hang down, including knotless"),
    pictured(6, "twists", "Twists", "Two-strand or Senegalese twists"),
    pictured(7, "locs", "Locs", "Dreadlocks or faux locs"),
    pictured(8, "weave", "A weave", "Hair sewn or woven in"),
    pictured(9, "extensions", "Extensions", "Clip-in, glued or taped hair"),
    pictured(10, "wig", "A wig", "Including a lace or half wig"),
    opt(12, "Something else"),
  ],
  scoringNote:
    "Select all. From 1.1.0 (D-108) three options are narrower than in 1.0.0: 1 was 'Loose or out', including an afro (now 14); 2 was 'Tied up', a ponytail, bun or puff (now also 16, 17); 5 was 'Braids', including plaits (now also 18). 13 implies cornrows and twists.",
};

export const hairType12: ResponseScale = {
  key: "scale.hair_type_12",
  version: "2.0.0",
  name: "Hair type (1a-4c classification; described in plain words)",
  direction: "unordered",
  scoringNote:
    "Codes 1-12 run 1a, 1b, 1c, 2a … 4c in order. The classification code is kept in codeLabel for the codebook; participants see the picture and the description only.",
  options: hairLabels.map((label, i) => ({
    code: i + 1,
    legacyCode: i + 1,
    // The participant reads a description, not a classification code.
    label: hairDescriptions[label] ?? label,
    codeLabel: label,
    kind: "substantive" as const,
    textEntry: false,
    illustration: `hair:${label}`,
  })),
};

/** Calendar months, for the birth-month step of the secret code (D-23). */
export const month12: ResponseScale = {
  key: "scale.month_12",
  version: "1.0.0",
  name: "Calendar month",
  direction: "ascending",
  options: [
    "January", "February", "March", "April", "May", "June",
    "July", "August", "September", "October", "November", "December",
  ].map((label, i) => ({
    code: i + 1,
    label,
    // The month number, so the choice can be checked against a date of birth.
    value: i + 1,
    kind: "substantive" as const,
    textEntry: false,
  })),
};

/**
 * KSS canonical labels (D-08; A-8 typo corrected, point 4 "Rather alert").
 *
 * The digits are gone from what participants read (D-29). "1 - Extremely
 * alert" asks someone to hold a number and a phrase at once when the phrase
 * alone is the thing being measured; the number was a paper-form artefact for
 * counting by hand. Codes 1-9 are unchanged and the digit is kept in
 * `codeLabel` for the codebook, so scoring and the crosswalk see exactly what
 * they saw before.
 */
const kssLabels = [
  "Extremely alert",
  "Very alert",
  "Alert",
  "Rather alert",
  "Neither alert nor sleepy",
  "Some signs of sleepiness",
  "Sleepy, but no effort to keep awake",
  "Sleepy, some effort to keep awake",
  "Very sleepy, great effort to keep awake, fighting sleep",
];

export const kss9Canonical: ResponseScale = {
  key: "scale.kss_9pt",
  version: "2.0.0",
  name: "KSS 9-point sleepiness scale (canonical labels, words only)",
  direction: "ascending",
  options: kssLabels.map((label, i) => ({
    ...opt(i + 1, label, i + 1),
    codeLabel: String(i + 1),
  })),
  scoringNote:
    "Single-item state measure; score = selected code (1-9). The scale point is in codeLabel; participants see the verbal anchor only (D-29).",
};

/** Exact administered YBM labels preserved (A-8). */
export const kss9AsAdministered: ResponseScale = {
  ...kss9Canonical,
  key: "scale.kss_9pt_ybm",
  name: "KSS 9-point scale as administered in YBM 2026 (words only)",
  options: kss9Canonical.options.map((o) => {
    if (o.code === 4) return { ...o, label: "Fairly alert" };
    if (o.code === 7) return { ...o, label: "Sleepy, but not no effort to keep awake" };
    return o;
  }),
};

/** EHI-SF canonical anchors (Veale 2014) — right-anchored; VERIFY before publish. */
export const ehiSf5Canonical: ResponseScale = {
  key: "scale.ehi_sf_5pt",
  version: "1.0.0",
  name: "EHI-SF 5-point hand-preference scale (canonical, Veale 2014 anchors)",
  direction: "ascending",
  options: opts(["Always right", "Usually right", "Both equally", "Usually left", "Always left"]),
  scoringNote:
    "Veale (2014) laterality quotient scoring. Anchor wording confirmed by the researcher 2026-08-02 (D-32); the midpoint 'Both equally' is shown on every screen size.",
};

/** Administered YBM anchors (left-anchored, 5-point) — A-19. */
export const ehiSf5AsAdministered: ResponseScale = {
  key: "scale.ehi_sf_5pt_ybm",
  version: "1.0.0",
  name: "EHI 5-point scale as administered in YBM 2026",
  direction: "ascending",
  options: opts([
    "Left hand strongly preferred",
    "Left hand preferred",
    "Indifferent",
    "Right hand preferred",
    "Right hand strongly preferred",
  ]),
};

/** PHQ-4 frequency anchors, coded 0–3 as published (Kroenke et al., 2009). */
export const phq4pt: ResponseScale = {
  key: "scale.phq_4pt",
  version: "1.0.0",
  name: "PHQ frequency scale (Not at all … Nearly every day, coded 0-3)",
  direction: "ascending",
  options: opts(["Not at all", "Several days", "More than half the days", "Nearly every day"], 0),
};

export const swemwbs5: ResponseScale = {
  key: "scale.swemwbs_5pt",
  version: "1.0.0",
  name: "SWEMWBS 5-point frequency scale",
  direction: "ascending",
  options: opts(["None of the time", "Rarely", "Some of the time", "Often", "All of the time"]),
};

/** SDQ canonical coding 0-2 with canonical anchor labels; legacy 1-3 (A-6/A-16). */
export const sdq3Canonical: ResponseScale = {
  key: "scale.sdq_3pt",
  version: "1.0.0",
  name: "SDQ 3-point scale (canonical: Not True / Somewhat True / Certainly True, coded 0-2)",
  direction: "ascending",
  options: [opt(0, "Not True", 1), opt(1, "Somewhat True", 2), opt(2, "Certainly True", 3)],
  scoringNote: "Canonical SDQ item coding 0-2; Qualtrics administered 1-3 (crosswalk pair).",
};

/** As administered: "Clearly true" anchor preserved (A-6), legacy codes shown as stored. */
export const sdq3AsAdministered: ResponseScale = {
  key: "scale.sdq_3pt_ybm",
  version: "1.0.0",
  name: "SDQ 3-point scale as administered in YBM 2026 ('Clearly true')",
  direction: "ascending",
  options: [opt(0, "Not True", 1), opt(1, "Somewhat True", 2), opt(2, "Clearly true", 3)],
};

/** RCADS canonical coding 0-3; legacy 1-4 (A-16). */
export const rcads4: ResponseScale = {
  key: "scale.rcads_4pt",
  version: "1.0.0",
  name: "RCADS 4-point frequency scale (canonical coding 0-3)",
  direction: "ascending",
  options: [opt(0, "Never", 1), opt(1, "Sometimes", 2), opt(2, "Often", 3), opt(3, "Always", 4)],
  scoringNote: "Canonical RCADS coding 0-3 required by published T-score norms; Qualtrics stored 1-4.",
};

export const stai4: ResponseScale = {
  key: "scale.stai_4pt",
  version: "1.0.0",
  name: "STAI 4-point state-intensity scale",
  direction: "ascending",
  options: opts(["Not at all", "Somewhat", "Moderately", "Very much"]),
};

export const bisbas4: ResponseScale = {
  key: "scale.bisbas_4pt",
  version: "1.0.0",
  name: "BIS/BAS 4-point true-false scale",
  direction: "descending",
  options: opts(["Very true for me", "Somewhat true for me", "Somewhat false for me", "Very false for me"]),
  scoringNote: "1 = very true; most items reverse-scored per Carver & White (1994) so higher = more of trait.",
};

// --- Born in Bradford: Age of Wonder 2024/25, generative AI (D-105) -----------
// Codes and labels as the Age of Wonder questionnaire (items 433-442), so answers
// can be set beside Bradford's (Yap et al., 2026, Wellcome Open Research 11:525).

/** How often, for one purpose: 1 = daily … 5 = never (Age of Wonder 433-440). */
export const aowAiFrequency5: ResponseScale = {
  key: "scale.aow_ai_frequency_5",
  version: "1.0.0",
  name: "Age of Wonder: how often generative AI is used for a purpose, daily to never",
  direction: "descending",
  options: opts(["Daily", "Once or twice per week", "Once or twice per month", "Once or twice per year", "Never"]),
  scoringNote: "1 = daily … 5 = never, as Age of Wonder codes it.",
};

/** Trust in generative AI: 1 = entirely … 5 = not at all (Age of Wonder 441). */
export const aowAiTrust5: ResponseScale = {
  key: "scale.aow_ai_trust_5",
  version: "1.0.0",
  name: "Age of Wonder: how much generative AI is trusted, entirely to not at all",
  direction: "descending",
  options: opts(["Entirely", "Somewhat", "Undecided", "Not really", "Not at all"]),
  scoringNote: "1 = entirely … 5 = not at all, as Age of Wonder codes it; 3 = undecided is its middle point.",
};

/** How often AI answers are checked: 1 = almost always … 5 = never (Age of Wonder 442). */
export const aowAiVerify5: ResponseScale = {
  key: "scale.aow_ai_verify_5",
  version: "1.0.0",
  name: "Age of Wonder: how often generative AI answers are verified, almost always to never",
  direction: "descending",
  options: opts(["Almost always", "Sometimes", "Every once in a while", "Rarely", "Never"]),
  scoringNote: "1 = almost always … 5 = never, as Age of Wonder codes it.",
};

/** ASRS-5 frequency answers (D-104), as the form: Never (0) … Very often (4). */
export const asrsFrequency5: ResponseScale = {
  key: "scale.asrs_frequency_5",
  version: "1.0.0",
  name: "ASRS-5 frequency, never to very often (0-4)",
  direction: "ascending",
  options: opts(["Never", "Rarely", "Sometimes", "Often", "Very often"], 0),
  scoringNote: "0 = never, 1 = rarely, 2 = sometimes, 3 = often, 4 = very often, as on the ASRS-5 form.",
};

/** DAFI frequency answers (D-110), as the DIORA sheet: never (0) … at least every day (4). */
export const dafiFrequency5: ResponseScale = {
  key: "scale.dafi_frequency_5",
  version: "1.0.0",
  name: "DAFI frequency in the last two weeks, never to at least every day (0-4)",
  direction: "ascending",
  options: opts(["Never", "Just once or twice", "A few times a week", "Most days", "At least every day"], 0),
  scoringNote:
    "0 = never, 1 = just once or twice, 2 = a few times a week, 3 = most days, 4 = at least every day, as the DAFI user guide codes it. The sheet's labels are lower case, and its first section spells the last 'at least everyday'; shown here with a capital and as 'every day', as its second section has it.",
};

/**
 * Whether a participant has a condition (D-104; ADHD, or another
 * neurodevelopmental condition), as the break study's team wrote it: a formal
 * diagnosis, self-identified, or on the way to an assessment are kept apart.
 */
export const conditionStatus5: ResponseScale = {
  key: "scale.condition_status_5",
  version: "1.0.0",
  name: "Has the condition: diagnosed, self-identified, awaiting assessment, no, prefer not to say",
  direction: "unordered",
  options: [
    opt(1, "Yes, formally diagnosed"),
    opt(2, "Yes, self-identified (no formal diagnosis)"),
    opt(3, "Currently seeking or awaiting assessment"),
    opt(4, "No"),
    opt(5, "Prefer not to say", undefined, "decline"),
  ],
  scoringNote: "1 = formally diagnosed, 2 = self-identified, 3 = seeking or awaiting assessment, 4 = no, 5 = prefer not to say (declined).",
};

/** Yes / No / Prefer not to say (D-104), for health questions a participant may decline. */
export const yesNoDecline: ResponseScale = {
  key: "scale.yes_no_decline",
  version: "1.0.0",
  name: "Yes / No / Prefer not to say",
  direction: "unordered",
  options: [opt(1, "Yes"), opt(2, "No"), opt(3, "Prefer not to say", undefined, "decline")],
};

/**
 * Grit-S response options (D-103), in the published order, worded exactly as
 * Duckworth's Short Grit Scale sheet. 1 = very much like me … 5 = not like me
 * at all; the scoring turns these into Duckworth's points (score.grit_s).
 */
export const grit5: ResponseScale = {
  key: "scale.grit_5pt",
  version: "1.0.0",
  name: "Grit-S 5-point 'like me' scale (very much like me first)",
  direction: "descending",
  options: opts(["Very much like me", "Mostly like me", "Somewhat like me", "Not much like me", "Not like me at all"]),
  scoringNote:
    "1 = very much like me … 5 = not like me at all. Duckworth's points: items 2, 4, 7, 8 score 6 minus the code (very much like me = 5); items 1, 3, 5, 6 score the code (very much like me = 1).",
};

export const doomscroll7: ResponseScale = {
  key: "scale.doomscroll_7pt",
  version: "1.0.0",
  name: "Doomscrolling 7-point agreement scale (disagree-first)",
  direction: "ascending",
  options: opts([
    "Strongly disagree",
    "Disagree",
    "Somewhat disagree",
    "Neutral",
    "Somewhat agree",
    "Agree",
    "Strongly agree",
  ]),
};

/** Agree-first 5-point (Screen control / Social media impact) — direction descending agreement. */
export const agree5Desc: ResponseScale = {
  key: "scale.agree_5pt_desc",
  version: "1.0.0",
  name: "5-point agreement scale, agree-first (1 = Strongly agree)",
  direction: "descending",
  options: opts([
    "Strongly agree",
    "Somewhat agree",
    "Neither agree nor disagree",
    "Somewhat disagree",
    "Strongly disagree",
  ]),
};

/** SM_lostrack: agree-first with Don't know; legacy 1,4,5,6,7,8 (A-15). */
export const agree5LostTrack: ResponseScale = {
  key: "scale.agree_5pt_dk",
  version: "1.0.0",
  name: "5-point agreement, agree-first, with Don't know",
  direction: "descending",
  options: [
    opt(1, "Strongly agree", 1),
    opt(2, "Agree", 4),
    opt(3, "Neither agree nor disagree", 5),
    opt(4, "Disagree", 6),
    opt(5, "Strongly disagree", 7),
    opt(6, "Don’t know", 8, "dont_know"),
  ],
};

/** Anticipated abstention effect (D-01 corrected item); legacy 1,4,5,6,7. */
export const abstainEffect5: ResponseScale = {
  key: "scale.abstain_effect_5pt",
  version: "1.0.0",
  name: "Anticipated effect scale (Very negatively - Very positively)",
  direction: "ascending",
  options: [
    opt(1, "Very negatively", 1),
    opt(2, "Somewhat negatively", 4),
    opt(3, "No effect", 5),
    opt(4, "Somewhat positively", 6),
    opt(5, "Very positively", 7),
  ],
};

/** Social-media platforms; legacy codes skip 7 (A-15). Canonical 1-11 in display order. */
export const smPlatforms: ResponseScale = {
  key: "scale.sm_platforms",
  version: "1.0.0",
  name: "Social-media platforms (11, as administered)",
  direction: "unordered",
  options: [
    opt(1, "Facebook", 1),
    opt(2, "Snapchat", 2),
    opt(3, "Instagram", 3),
    opt(4, "TikTok", 4),
    opt(5, "YouTube", 5),
    opt(6, "X (Twitter)", 6),
    opt(7, "Discord", 8),
    opt(8, "Twitch", 9),
    opt(9, "Reddit", 10),
    opt(10, "Kick", 11),
    opt(11, "Threads", 12),
  ],
};

/**
 * Per-sitting time bands.
 *
 * The administered labels overlapped at every boundary — "1–15 minutes" and
 * "15–30 minutes" both claimed 15, "30–60 minutes" and "1–2 hours" both
 * claimed an hour — so a participant at a boundary had no way to know which
 * box was theirs, and two people with identical use could land in different
 * bands (A-36, resolved in D-27). Bands are now disjoint and exhaustive.
 * Codes and legacy codes are untouched: only the labels are clearer.
 *
 * "0 minutes" is also gone. This question is only asked about platforms the
 * participant has already said they use, so zero was a contradiction; the
 * option now says what it was presumably there to capture.
 */
export const smSittingTime6: ResponseScale = {
  key: "scale.sm_sitting_time_6pt",
  version: "2.0.0",
  name: "Time per sitting on a platform (6 bands, disjoint)",
  direction: "ascending",
  scoringNote:
    "Bands are disjoint and exhaustive (D-27). Code 1 is 'have it but barely use it' rather than a literal zero — it was administered as '0 minutes' on a question only asked of users of the platform.",
  options: [
    opt(1, "I have it but barely use it", 1),
    opt(2, "Up to 15 minutes", 2),
    opt(3, "16 to 30 minutes", 3),
    opt(4, "31 to 60 minutes", 4),
    opt(5, "More than 1 hour, up to 2 hours", 5),
    opt(6, "More than 2 hours", 6),
  ],
};

export const smFunctions11: ResponseScale = {
  key: "scale.sm_functions_11",
  version: "1.0.0",
  name: "Reasons for using social media (11 options)",
  direction: "unordered",
  options: [
    opt(1, "Stay in touch with friends or family", 1),
    opt(2, "Entertainment", 4),
    opt(3, "When I am bored", 5),
    opt(4, "Keep up with news or current events", 6),
    opt(5, "Follow influencers or celebrities", 7),
    opt(6, "Find information or learn new things", 8),
    opt(7, "Share my own content or express myself", 9),
    opt(8, "Feel connected to online communities", 10),
    opt(9, "School or studying", 11),
    opt(10, "Shopping or discovering products", 12),
    opt(11, "Keep up with trends or viral content", 13),
  ],
};

export const activePassive: ResponseScale = {
  key: "scale.sm_active_passive",
  version: "1.0.0",
  name: "Active vs passive social-media use",
  direction: "unordered",
  options: [
    opt(1, "Mostly active: I often post, comment, message, or share content", 1),
    opt(2, "Mostly passive: I mostly look, scroll, or watch without posting much", 4),
    opt(3, "Both equally", 5),
  ],
};

export const accountPrivacy: ResponseScale = {
  key: "scale.sm_account_privacy",
  version: "1.0.0",
  name: "Account privacy",
  direction: "unordered",
  options: [opt(1, "Public", 1), opt(2, "Private", 2), opt(3, "Unsure", 3, "dont_know")],
};

/** Night-time checks; legacy 1,4,5,6. */
export const nightChecks4: ResponseScale = {
  key: "scale.sm_night_checks_4pt",
  version: "1.0.0",
  name: "Night-time social-media checks",
  direction: "ascending",
  options: [opt(1, "Never", 1), opt(2, "1 or 2 times", 4), opt(3, "3 to 5 times", 5), opt(4, "More than 5 times", 6)],
};

/** Morning check latency; legacy 1,4,5,6,7 (first label "<5 minutes" — A-14 resolved). */
export const morningLatency5: ResponseScale = {
  key: "scale.sm_morning_latency_5pt",
  version: "1.0.0",
  name: "Time to first social-media check after waking",
  direction: "ascending",
  options: [
    opt(1, "Less than 5 minutes", 1),
    opt(2, "5 to 10 minutes", 4),
    opt(3, "11 to 30 minutes", 5),
    opt(4, "31 to 60 minutes", 6),
    opt(5, "More than 60 minutes", 7),
  ],
};

/**
 * Daily social-media time. The administered bands shared every boundary
 * ("30 minutes–1 hour" and "1–2 hours" both claimed an hour), so each upper
 * bound is now explicitly exclusive (A-36 / D-27). Legacy codes 1, 4-11 are
 * preserved exactly — this is a labelling fix, not a recoding.
 */
export const smDailyTime9: ResponseScale = {
  key: "scale.sm_daily_time_9pt",
  version: "2.0.0",
  name: "Daily social-media time (9 bands, disjoint)",
  direction: "ascending",
  scoringNote: "Bands are disjoint and exhaustive (D-27); code and legacyCode pairs are unchanged from 1.0.0.",
  options: [
    opt(1, "Less than 30 minutes", 1),
    opt(2, "30 minutes to just under 1 hour", 4),
    opt(3, "1 hour to just under 2 hours", 5),
    opt(4, "2 hours to just under 3 hours", 6),
    opt(5, "3 hours to just under 4 hours", 7),
    opt(6, "4 hours to just under 5 hours", 8),
    opt(7, "5 hours to just under 6 hours", 9),
    opt(8, "6 hours to just under 7 hours", 10),
    opt(9, "7 hours or more", 11),
  ],
};

/** Weekly gaming hours; legacy 1,4-8; band gap 5-6 preserved (A-9, C3). */
export const gamingHours6: ResponseScale = {
  key: "scale.gaming_hours_6pt",
  version: "2.0.0",
  name: "Weekly gaming hours (6 bands, contiguous)",
  direction: "ascending",
  scoringNote:
    "The administered bands left 5-6 hours in no band at all (A-9): 'Less than 5' then '6-10'. Someone playing five and a half hours had nowhere to put themselves. Bands are now contiguous (D-27); codes and legacy codes are unchanged.",
  options: [
    opt(1, "I do not play video games", 1),
    opt(2, "Less than 5 hours", 4),
    opt(3, "5 to 10 hours", 5),
    opt(4, "11 to 15 hours", 6),
    opt(5, "16 to 20 hours", 7),
    opt(6, "More than 20 hours", 8),
  ],
};

/**
 * Per-game weekly hours (no zero band by design — a listed game is played).
 * Same gap closed as the weekly total above (A-9 / D-27).
 */
export const gameHours5: ResponseScale = {
  key: "scale.game_hours_5pt",
  version: "2.0.0",
  name: "Per-game weekly hours (5 bands, contiguous)",
  direction: "ascending",
  scoringNote: "Bands are contiguous (D-27); codes are unchanged from 1.0.0.",
  options: opts(["Less than 5 hours", "5 to 10 hours", "11 to 15 hours", "16 to 20 hours", "More than 20 hours"]),
};

/**
 * Age-of-adoption scales. Canonical: ordinal 1 = "Younger than 5" through
 * 22 = "25", plus 99 = not sure. Option "5" added per D-04 (A-43) — it has NO
 * legacy code (legacy data cannot contain it). Legacy maps differ between the
 * two questions (QSF: scrambled codes), hence two scale instances.
 */
const ageLabels = [
  "Younger than 5",
  "5",
  "6",
  "7",
  "8",
  "9",
  "10",
  "11",
  "12",
  "13",
  "14",
  "15",
  "16",
  "17",
  "18",
  "19",
  "20",
  "21",
  "22",
  "23",
  "24",
  "25",
] as const;

const smartphoneLegacy: (number | undefined)[] = [
  4, undefined, 5, 27, 28, 11, 29, 12, 13, 14, 15, 16, 17, 18, 19, 20, 21, 22, 23, 24, 25, 26,
];
const smLegacy: (number | undefined)[] = [
  13, undefined, 14, 15, 16, 17, 18, 19, 20, 21, 22, 23, 24, 25, 26, 27, 28, 29, 30, 31, 32, 33,
];

/**
 * The age each option denotes, so an option older than the participant can be
 * withheld (D-25). "Younger than 5" denotes 4 — the oldest age it covers, so
 * it survives the filter for anyone it could apply to. The "not sure" escape
 * denotes nothing and is never filtered.
 */
const ageValue = (label: string): number => (label === "Younger than 5" ? 4 : Number(label));

const ageOptions = (legacy: (number | undefined)[]): ScaleOption[] =>
  ageLabels.map((label, i) => ({ ...opt(i + 1, label, legacy[i]), value: ageValue(label) }));

export const ageAdoptionSmartphone: ResponseScale = {
  key: "scale.age_adoption_smartphone",
  version: "2.0.0",
  name: "Age of first smartphone (canonical ordinal; legacy Qualtrics codes preserved)",
  direction: "ascending",
  scoringNote:
    "Each option carries the age it denotes in `value`; presentation may withhold ages above the participant's own (D-25). Codes and legacy codes are unaffected by that filtering.",
  options: [
    ...ageOptions(smartphoneLegacy),
    opt(99, "I’m not sure / I can’t remember", 10, "dont_know"),
  ],
};

export const ageAdoptionSocialMedia: ResponseScale = {
  key: "scale.age_adoption_sm",
  version: "2.0.0",
  name: "Age of first social-media use (canonical ordinal; legacy Qualtrics codes preserved)",
  direction: "ascending",
  scoringNote:
    "Each option carries the age it denotes in `value`; presentation may withhold ages above the participant's own (D-25). Codes and legacy codes are unaffected by that filtering.",
  options: [
    ...ageOptions(smLegacy),
    opt(99, "I’m not sure / I can’t remember", 9, "dont_know"),
  ],
};

export const sleepImportance11: ResponseScale = {
  key: "scale.sleep_importance_11",
  version: "1.0.0",
  name: "Sleep priorities (choose up to three)",
  direction: "unordered",
  options: [
    ...opts(
      [
        "Being able to fall asleep easily",
        "Staying asleep through the night",
        "Waking up feeling rested",
        "Getting enough hours of sleep",
        "Having a regular bedtime or routine",
        "Feeling relaxed before bed",
        "Not being disturbed by noise or other people",
        "Not using my phone or screens too late",
        "Having enough time to myself in the evening",
        "Not worrying about school, friends or family",
      ],
      1,
    ),
    opt(11, "Other", 11, "other_specify", true),
  ],
};

export const sleepKnow12: ResponseScale = {
  key: "scale.sleep_know_12",
  version: "1.0.0",
  name: "What participants want to know about their sleep (choose up to three)",
  direction: "unordered",
  options: [
    ...opts(
      [
        "How much sleep I get",
        "How good my sleep quality is",
        "How long it takes me to fall asleep",
        "How often I wake up during the night",
        "Whether I get enough deep sleep",
        "How my sleep affects my mood",
        "How my sleep affects my concentration or learning",
        "How phone or screen use affects my sleep",
        "How stress or worries affect my sleep",
        "What I could do to sleep better",
      ],
      1,
    ),
    opt(11, "Other", 11, "other_specify", true),
    opt(12, "Not sure", 12, "dont_know"),
  ],
};

// --- Views on AI chatbots (D-72, study-written) -------------------------------

/** Good or bad for young people, 1 = very bad … 5 = very good; 6 = not sure. */
export const aiGoodBad: ResponseScale = {
  key: "scale.ai_good_bad",
  version: "1.0.0",
  name: "Whether AI chatbots are good or bad for young people",
  direction: "ascending",
  options: [
    opt(1, "Very bad"),
    opt(2, "Quite bad"),
    opt(3, "Neither good nor bad"),
    opt(4, "Quite good"),
    opt(5, "Very good"),
    opt(6, "I'm not sure", undefined, "dont_know"),
  ],
  scoringNote: "1-5 ascending; 6 = not sure (missing for analysis).",
};

/** Trust in what AI chatbots say, 1 = not at all … 4 = completely; 5 = never used one. */
export const aiTrust: ResponseScale = {
  key: "scale.ai_trust",
  version: "1.0.0",
  name: "How much what AI chatbots say is trusted",
  direction: "ascending",
  options: [
    opt(1, "Not at all"),
    opt(2, "A little"),
    opt(3, "Quite a lot"),
    opt(4, "Completely"),
    opt(5, "I've never used one", undefined, "not_applicable"),
  ],
  scoringNote: "1-4 ascending; 5 = never used one (not applicable).",
};

// --- Social-media patterns and attention (D-67, study-written) ---------------

/** Times of day; 1-6 in the order a day runs. */
export const smTimesOfDay: ResponseScale = {
  key: "scale.sm_times_of_day",
  version: "1.0.0",
  name: "Times of day social media is used",
  direction: "unordered",
  options: opts([
    "Before school or work",
    "During the school or work day",
    "Straight after school or work",
    "In the evening",
    "Late at night, after 10pm",
    "When I wake up in the night",
  ]),
};

export const smSessionPattern: ResponseScale = {
  key: "scale.sm_session_pattern",
  version: "1.0.0",
  name: "How social-media use is spread across a day",
  direction: "unordered",
  options: opts([
    "A few longer sessions",
    "Lots of short checks spread through the day",
    "A mix of both",
    "It changes a lot from day to day",
  ]),
};

/** Estimated pickups a day; 6 = no idea (not ordinal). */
export const phonePickupsEstimate: ResponseScale = {
  key: "scale.phone_pickups_estimate",
  version: "1.0.0",
  name: "Estimated phone pickups or glances a day",
  direction: "ascending",
  options: [
    opt(1, "Fewer than 10"),
    opt(2, "10 to 30"),
    opt(3, "31 to 60"),
    opt(4, "61 to 100"),
    opt(5, "More than 100"),
    opt(6, "I have no idea", undefined, "dont_know"),
  ],
  scoringNote: "1-5 ascending bands; 6 = I have no idea (missing for analysis).",
};

export const phonePickupsAvailable: ResponseScale = {
  key: "scale.phone_pickups_available",
  version: "1.0.0",
  name: "Whether the phone's own pickup count could be read",
  direction: "unordered",
  options: [
    opt(1, "Yes, I can see it"),
    opt(2, "I can't find it"),
    opt(3, "My phone doesn't show this"),
    opt(4, "I don't have my phone with me"),
  ],
};

export const neverAlways4: ResponseScale = {
  key: "scale.never_always_4pt",
  version: "1.0.0",
  name: "Never / Sometimes / Often / Always (coded 1-4)",
  direction: "ascending",
  options: opts(["Never", "Sometimes", "Often", "Always"]),
};

// --- AI chatbots, benchmarked (D-88) ------------------------------------------
// Pew Research Center 2025 teen survey answer options, word for word, coded in
// Pew's order (Teens & Technology, Sept 25-Oct 9 2025; topline published
// 24 February 2026). The study-written lists that sit with them follow.

/** Pew TCHATAWARE / TAIHEARD: 1 = a lot … 3 = nothing at all. */
export const pewHeard: ResponseScale = {
  key: "scale.pew_heard",
  version: "1.0.0",
  name: "How much heard (Pew: A lot / A little / Nothing at all)",
  direction: "descending",
  options: [opt(1, "A lot"), opt(2, "A little"), opt(3, "Nothing at all")],
  scoringNote: "Pew Research Center wording and order. 1 = a lot … 3 = nothing at all.",
};

/** Pew TCHATUSE: 1 = yes, 2 = no. */
export const pewYesIDo: ResponseScale = {
  key: "scale.pew_yes_i_do",
  version: "1.0.0",
  name: "Yes, I do / No, I do not (Pew)",
  direction: "unordered",
  options: [opt(1, "Yes, I do"), opt(2, "No, I do not")],
};

/** Pew TCHATFREQ: 1 = almost constantly … 5 = less often. */
export const pewChatFrequency: ResponseScale = {
  key: "scale.pew_chat_frequency",
  version: "1.0.0",
  name: "How often an AI chatbot is used (Pew: almost constantly to less often)",
  direction: "descending",
  options: [
    opt(1, "Almost constantly"),
    opt(2, "Several times a day"),
    opt(3, "About once a day"),
    opt(4, "Several times a week"),
    opt(5, "Less often"),
  ],
  scoringNote: "Pew Research Center wording and order. 1 = almost constantly … 5 = less often. Daily or more = 1-3.",
};

/** Pew TCHATSPEC rows: 1 = yes, 2 = no. */
export const pewUseThis: ResponseScale = {
  key: "scale.pew_use_this",
  version: "1.0.0",
  name: "Yes, I use this / No, I do not use this (Pew)",
  direction: "unordered",
  options: [opt(1, "Yes, I use this"), opt(2, "No, I do not use this")],
};

/** Pew TCHATWHY and TCHATSCH1 rows: 1 = yes, 2 = no. */
export const pewYesIHave: ResponseScale = {
  key: "scale.pew_yes_i_have",
  version: "1.0.0",
  name: "Yes, I have / No, I have not (Pew)",
  direction: "unordered",
  options: [opt(1, "Yes, I have"), opt(2, "No, I have not")],
};

/** Pew TCHATFREQ2: 1 = all or almost all … 4 = a little. */
export const pewSchoolworkShare: ResponseScale = {
  key: "scale.pew_schoolwork_share",
  version: "1.0.0",
  name: "How much schoolwork is done with AI chatbots' help (Pew)",
  direction: "descending",
  options: [opt(1, "All or almost all"), opt(2, "Most"), opt(3, "Some"), opt(4, "A little")],
  scoringNote: "Pew Research Center wording and order. 1 = all or almost all … 4 = a little.",
};

/** Pew TCHATHELPFUL: 1 = extremely … 5 = not at all helpful. */
export const pewHelpful: ResponseScale = {
  key: "scale.pew_helpful",
  version: "1.0.0",
  name: "How helpful AI chatbots have been for schoolwork (Pew)",
  direction: "descending",
  options: [
    opt(1, "Extremely helpful"),
    opt(2, "Very helpful"),
    opt(3, "Somewhat helpful"),
    opt(4, "Not too helpful"),
    opt(5, "Not at all helpful"),
  ],
  scoringNote: "Pew Research Center wording. Pew rotates the order 1-5 or 5-1; here it is always shown 1-5.",
};

/** Pew TCHATSCH2: 1 = extremely often … 5 = never; 6 = not sure. */
export const pewCheatOften: ResponseScale = {
  key: "scale.pew_cheat_often",
  version: "1.0.0",
  name: "How often students at school use AI chatbots to cheat (Pew)",
  direction: "descending",
  options: [
    opt(1, "Extremely often"),
    opt(2, "Very often"),
    opt(3, "Somewhat often"),
    opt(4, "Rarely"),
    opt(5, "Never"),
    opt(6, "Not sure", undefined, "dont_know"),
  ],
  scoringNote: "Pew Research Center wording. 6 = not sure (missing for analysis). Pew rotates 1-5 or 5-1, anchoring 6; here always 1-5.",
};

/** Pew TAIIMP / TAIIMPSELF: 1 = very positive … 5 = very negative; 6 = not sure. */
export const pewImpact: ResponseScale = {
  key: "scale.pew_impact",
  version: "1.0.0",
  name: "Impact of AI over the next 20 years (Pew)",
  direction: "descending",
  options: [
    opt(1, "Very positive"),
    opt(2, "Somewhat positive"),
    opt(3, "Equally positive and negative"),
    opt(4, "Somewhat negative"),
    opt(5, "Very negative"),
    opt(6, "Not sure", undefined, "dont_know"),
  ],
  scoringNote: "Pew Research Center wording. 6 = not sure (missing for analysis). Pew rotates 1-5 or 5-1, anchoring 6; here always 1-5.",
};

/** Why talk to a chatbot about feelings rather than a person (study-written, D-88; select all). */
export const aiWhyNotPerson: ResponseScale = {
  key: "scale.ai_why_not_person",
  version: "1.0.0",
  name: "Why talk to an AI chatbot about feelings rather than a person (select all)",
  direction: "unordered",
  options: [
    opt(1, "It's there any time, day or night"),
    opt(2, "It doesn't judge me"),
    opt(3, "It keeps things private and won't tell anyone"),
    opt(4, "It's quicker or easier than talking to a person"),
    opt(5, "None of these", undefined, "not_applicable"),
  ],
};

/**
 * What worries young people about AI (study-written, D-88; select all). The
 * first seven follow the reasons US teens gave Pew for AI's negative impact
 * (TIMPOE_N, coded open answers), so the two can be set side by side.
 */
export const aiWorries: ResponseScale = {
  key: "scale.ai_worries",
  version: "1.0.0",
  name: "What worries young people about AI (select all)",
  direction: "unordered",
  options: [
    opt(1, "People relying on it too much and not thinking for themselves"),
    opt(2, "People losing their jobs"),
    opt(3, "False information, or not being able to tell what's real"),
    opt(4, "It being misused, or being dangerous"),
    opt(5, "Less contact with real people"),
    opt(6, "Its effect on the environment"),
    opt(7, "Cheating at school"),
    opt(8, "Privacy, or what happens to my information"),
    opt(9, "Something else"),
    opt(10, "Nothing worries me about AI", undefined, "not_applicable"),
  ],
};

/** Confidence telling AI-made content from real (study-written, D-88): 1 = very … 4 = not at all. */
export const aiSpotConfidence: ResponseScale = {
  key: "scale.ai_spot_confidence",
  version: "1.0.0",
  name: "Confidence telling whether something was made by AI",
  direction: "descending",
  options: [opt(1, "Very confident"), opt(2, "Fairly confident"), opt(3, "Not very confident"), opt(4, "Not at all confident")],
};

/** Whether adults have talked to them about using AI (study-written, D-88). */
export const aiTalkedWith: ResponseScale = {
  key: "scale.ai_talked_with",
  version: "1.0.0",
  name: "Whether parents or carers and teachers have talked about using AI safely",
  direction: "unordered",
  options: [
    opt(1, "Yes, both my parents or carers and my teachers"),
    opt(2, "Yes, only my teachers"),
    opt(3, "Yes, only my parents or carers"),
    opt(4, "No"),
  ],
};

// --- Online shopping (D-89, study-written) --------------------------------------

/** How often shopping apps or websites are used, 1 = never … 6 = every day. */
export const shoppingFrequency: ResponseScale = {
  key: "scale.shopping_frequency",
  version: "1.0.0",
  name: "How often shopping apps or websites are used (never to every day)",
  direction: "ascending",
  options: [
    opt(1, "Never"),
    opt(2, "Less than once a month"),
    opt(3, "About once a month"),
    opt(4, "About once a week"),
    opt(5, "Several times a week"),
    opt(6, "Every day"),
  ],
  scoringNote: "1 = never … 6 = every day.",
};

/** What is done on shopping apps or websites (select all). */
export const shoppingActivity: ResponseScale = {
  key: "scale.shopping_activity",
  version: "1.0.0",
  name: "What is done on shopping apps or websites (select all)",
  direction: "unordered",
  options: [opt(1, "Look at things without buying"), opt(2, "Buy things"), opt(3, "Sell things")],
};

// --- Hearing (D-91) ----------------------------------------------------------------

/** Self-rated hearing (NHANES AUQ054 form): 1 = excellent … 6 = deaf. */
export const hearingCondition: ResponseScale = {
  key: "scale.hearing_condition",
  version: "1.0.0",
  name: "Self-rated hearing without aids (excellent to deaf)",
  direction: "descending",
  options: [
    opt(1, "Excellent"),
    opt(2, "Good"),
    opt(3, "A little trouble"),
    opt(4, "Moderate trouble"),
    opt(5, "A lot of trouble"),
    opt(6, "Deaf"),
  ],
  scoringNote: "1 = excellent … 6 = deaf, in NHANES AUQ054's order (NHANES labels 4 'Moderate hearing trouble').",
};

/** Difficulty following conversation in background noise: 1-2 yes, 3 no, 4 do not know. */
export const hearingNoise: ResponseScale = {
  key: "scale.hearing_noise",
  version: "1.0.0",
  name: "Difficulty following conversation in background noise",
  direction: "descending",
  options: [opt(1, "Yes, all or most of the time"), opt(2, "Yes, sometimes"), opt(3, "No"), opt(4, "Do not know", undefined, "dont_know")],
  scoringNote: "1-2 = yes (UK Biobank 2257's 'Yes', split by how often), 3 = no, 4 = do not know (missing for analysis).",
};

// --- The under-16 social media ban (D-92) -------------------------------------------

/** Support for the ban: 1 = strongly oppose … 5 = strongly support; 6 = don't know. */
export const supportOppose5: ResponseScale = {
  key: "scale.support_oppose_5_dk",
  version: "1.0.0",
  name: "Support or oppose, 5 points, with I don't know",
  direction: "ascending",
  options: [
    opt(1, "Strongly oppose"),
    opt(2, "Oppose"),
    opt(3, "Neither support nor oppose"),
    opt(4, "Support"),
    opt(5, "Strongly support"),
    opt(6, "I don't know", undefined, "dont_know"),
  ],
  scoringNote: "1 = strongly oppose … 5 = strongly support; 6 = I don't know (missing for analysis).",
};

/** Expected effect of the ban: 1 = a very bad effect … 5 = a very good effect; 6 = don't know. */
export const banEffect5: ResponseScale = {
  key: "scale.ban_effect_5_dk",
  version: "1.0.0",
  name: "Expected effect of the ban, very bad to very good, with I don't know",
  direction: "ascending",
  options: [
    opt(1, "A very bad effect"),
    opt(2, "A fairly bad effect"),
    opt(3, "No real effect"),
    opt(4, "A fairly good effect"),
    opt(5, "A very good effect"),
    opt(6, "I don't know", undefined, "dont_know"),
  ],
  scoringNote: "1 = very bad … 3 = no real effect … 5 = very good; 6 = I don't know (missing for analysis).",
};

/**
 * What should happen for under-16s (D-102): the pupil's own view of the rules,
 * from none to a full ban. Unordered: limits by time (2) and by app (3) are
 * different kinds of rule, not steps between 1 and 4.
 */
export const banShouldHappen: ResponseScale = {
  key: "scale.ban_should_happen",
  version: "1.0.0",
  name: "What should happen for under-16s on social media",
  direction: "unordered",
  options: [
    opt(1, "They should be able to use social media with no new rules"),
    opt(2, "They should be able to use social media, but only for a set time each day"),
    opt(3, "They should be able to use some social media apps but not others"),
    opt(4, "They should not be able to use social media at all"),
    opt(5, "Something else"),
    opt(6, "I don't know", undefined, "dont_know"),
  ],
  scoringNote: "1 = no new rules, 2 = a daily time limit, 3 = some apps only, 4 = no social media at all, 5 = something else (described in under16_ban_should_happen_other), 6 = I don't know (missing for analysis).",
};

/** How many people their age would get round the ban (D-102): 1 = none … 5 = almost all; 6 = don't know. */
export const banGetRound5: ResponseScale = {
  key: "scale.ban_get_round_5_dk",
  version: "1.0.0",
  name: "How many would get round the ban, none to almost all, with I don't know",
  direction: "ascending",
  options: [
    opt(1, "None"),
    opt(2, "A few"),
    opt(3, "About half"),
    opt(4, "Most"),
    opt(5, "Almost all"),
    opt(6, "I don't know", undefined, "dont_know"),
  ],
  scoringNote: "1 = none … 3 = about half … 5 = almost all; 6 = I don't know (missing for analysis).",
};

/**
 * Which AI chatbots are used (D-93; select all): Pew's TCHATSPEC list in
 * Pew's order, then Snapchat's My AI and "Something else".
 */
export const aiChatbotsUsed: ResponseScale = {
  key: "scale.ai_chatbots_used",
  version: "1.0.0",
  name: "AI chatbots used (select all)",
  direction: "unordered",
  options: [
    opt(1, "ChatGPT"),
    opt(2, "Claude"),
    opt(3, "Gemini"),
    opt(4, "Copilot"),
    opt(5, "Meta AI"),
    opt(6, "Character.ai"),
    opt(7, "Snapchat's My AI"),
    opt(8, "Something else", undefined, "other_specify"),
  ],
};

/**
 * What AI chatbots are used for (D-94; select all): Pew's TCHATWHY rows in
 * Pew's order, with "Something else".
 */
export const aiChatbotUses: ResponseScale = {
  key: "scale.ai_chatbot_uses",
  version: "1.0.0",
  name: "What AI chatbots are used for (select all)",
  direction: "unordered",
  options: [
    opt(1, "Search for information"),
    opt(2, "Get news"),
    opt(3, "Get help with schoolwork"),
    opt(4, "For fun or entertainment"),
    opt(5, "Create or edit images or videos"),
    opt(6, "Get emotional support or advice"),
    opt(7, "Summarise an article, book or video"),
    opt(8, "Casual conversation"),
    opt(9, "Something else", undefined, "other_specify"),
  ],
};

/** A 16+ pupil's own decision on record linkage (D-95): 1 = yes, 2 = no. */
export const linkageChoice: ResponseScale = {
  key: "scale.linkage_choice",
  version: "1.0.0",
  name: "Records linked: yes or no",
  direction: "unordered",
  options: [opt(1, "Yes, link my records"), opt(2, "No, don't link my records")],
};

export const allScales: ResponseScale[] = [
  yesNo,
  yesNoUnsure,
  yesNoSometimes,
  gender4,
  ethnicityUk20,
  firstLanguageEnglish,
  otherLanguages,
  languageAbility5,
  aiUseFrequency,
  aiUsePurpose,
  aiUseFeeling,
  sqs11,
  smFamilyControlHow,
  hairType12,
  hairstyleWorn,
  month12,
  kss9Canonical,
  kss9AsAdministered,
  ehiSf5Canonical,
  ehiSf5AsAdministered,
  swemwbs5,
  phq4pt,
  sdq3Canonical,
  sdq3AsAdministered,
  rcads4,
  stai4,
  bisbas4,
  doomscroll7,
  grit5,
  asrsFrequency5,
  dafiFrequency5,
  aowAiFrequency5,
  aowAiTrust5,
  aowAiVerify5,
  conditionStatus5,
  yesNoDecline,
  agree5Desc,
  agree5LostTrack,
  abstainEffect5,
  smPlatforms,
  smSittingTime6,
  smFunctions11,
  activePassive,
  accountPrivacy,
  nightChecks4,
  morningLatency5,
  smDailyTime9,
  gamingHours6,
  gameHours5,
  ageAdoptionSmartphone,
  ageAdoptionSocialMedia,
  sleepImportance11,
  sleepKnow12,
  smTimesOfDay,
  smSessionPattern,
  phonePickupsEstimate,
  phonePickupsAvailable,
  neverAlways4,
  aiGoodBad,
  aiTrust,
  pewHeard,
  pewYesIDo,
  pewChatFrequency,
  pewUseThis,
  pewYesIHave,
  pewSchoolworkShare,
  pewHelpful,
  pewCheatOften,
  pewImpact,
  aiWhyNotPerson,
  aiWorries,
  aiSpotConfidence,
  aiTalkedWith,
  shoppingFrequency,
  shoppingActivity,
  hearingCondition,
  hearingNoise,
  supportOppose5,
  banEffect5,
  banShouldHappen,
  banGetRound5,
  aiChatbotsUsed,
  aiChatbotUses,
  linkageChoice,
];
