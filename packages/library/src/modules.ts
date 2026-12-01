import type { z } from "zod";
import { attachProvenance } from "./provenance.js";
import type { itemDefinition, moduleDefinition } from "@myself/schema";
import { ANOTHER_LANGUAGE_CODE, LANGUAGES } from "./scales.js";

/**
 * Bespoke YBM modules encoded from the QSF with decisions applied:
 * D-01 (abstain-effect wording restored), D-02 (Twitch condition), D-03
 * (gaming logic inverted), D-04 (age "5" added — in scales), D-06 (forced
 * consent preserved), D-07 (bespoke typos fixed), D-09 (identity fields
 * collected in-flow, routed to the identity schema).
 */

export type ModuleInput = z.input<typeof moduleDefinition>;
type ItemInput = z.input<typeof itemDefinition>;

const single = (
  key: string,
  variable: string,
  legacyVariable: string,
  text: string,
  scale: string,
  extra?: Partial<ItemInput>,
): ItemInput =>
  ({
    responseType: "single_choice",
    key,
    revision: 1,
    variable,
    // Items with no Qualtrics ancestor carry no legacy tag at all, rather than
    // an empty one that would look like a crosswalk entry.
    ...(legacyVariable ? { legacyVariable } : {}),
    stem: { text },
    scale,
    scaleVersion: "1.0.0",
    ...extra,
  }) as ItemInput;

const moduleBase = {
  version: "1.0" as const,
  kind: "module" as const,
  study: "ybm" as const,
  licence: { status: "open", modifiable: "yes", verified: true } as const,
  owner: "ybm",
};

const est = (a: number, b: number) =>
  [
    { ageBand: "11-13" as const, medianSeconds: a, provenance: "estimated-heuristic" as const },
    { ageBand: "14-16" as const, medianSeconds: b, provenance: "estimated-heuristic" as const },
  ];

// ---------------------------------------------------------------------------

// The title is a title, not the first line of a wall of text. The body keeps
// the approved wording verbatim; only its arrangement on screen changes.
// The "Citizen Neuroscience" subtitle was dropped at the team's request (D-58).
const introTitle = "Yorkshire Brain Map School Workshop";

const introText = `Thank you for taking part in this workshop.

In this study, we'll use a special tool called electroencephalography (EEG) to collect information about your brain. We'll put sensors on your head, and they'll record your brain activity. You'll also help collect brain data from another person. This new way helps us gather brain data quickly with help from people who aren't experts. The EEG headset should not feel uncomfortable, so if it does at any point, just let a member of the research team know. EEG is safe, pain free, and non-invasive.

In addition to EEG, we'll also ask questions about your life and how you feel. We made a list of questions that ask about things like who you are, how you feel, and how happy you are. We care about keeping your answers private. We'll ask for your name, date of birth and home address. We use them to keep your answers together if you take part again, to find your answers if you ask us to remove them, and — through a secure service called Connected Yorkshire — to link your answers with your health and education records (we explain this on the consent screen). Your name, date of birth and address are kept apart from your answers. Only the research team and Connected Yorkshire ever see them; researchers looking at the data only ever see a code.

Joining this study is your choice, and you can leave at any time with no problems. If you want to leave, please let a member of the research team or a teacher know.

Our study has permission from the School of Psychology Ethics Committee (Ethics Reference: PSCETHS-1449, Date of Approval: 5/6/25).

The questions take most people about 20 minutes. There's no rush: careful answers matter more than fast ones. Thank you for joining our study! If you have questions or worries, please ask a member of the research team.`;

/**
 * Data handling, in the participant's own terms, available from the first
 * screen without being imposed on anyone who does not want it (D-24). This is
 * a plain-language restatement of the approved information sheet, not new
 * permissions — every claim here is one the protocol already makes.
 */
const privacyText = `WHAT WE COLLECT
Your answers to these questions, the EEG recording from the session, and some details about how you used the app — such as how long you spent on each question. We also collect your name, date of birth and home address, so the research team can identify your session, keep your answers together if you take part again, and link your answers with your health and education records (see below).

WHERE IT IS KEPT
Everything is saved on this iPad first, encrypted, so it works even with no internet. It is later transferred to secure University of Leeds storage. Your name, date of birth and address are stored apart from your answers, so they are not held together.

WHO CAN SEE IT
The research team. Connected Yorkshire receives your name, date of birth and address, securely, only to link your records. When we publish or share the data, your name and address are never attached — only a study number and your answers.

YOUR ADDRESS
We ask for the address you live at most of the time. With your name and date of birth, it helps us keep your answers together if you take part more than once. It is never published. The only place it is sent is Connected Yorkshire, securely, to link your records.

LINKING WITH OTHER RECORDS
Taking part includes this. Connected Yorkshire uses your name, date of birth and address to join your answers to your health and education records, then takes them off and replaces them with a code before any researcher sees the data. You can ask us to stop at any time.

CHANGING YOUR MIND
You can stop at any time, and you don't have to give a reason. If you want your answers taken out afterwards, email the research team within 48 hours of finishing (by the date shown on the consent screen) and tell them your name and date of birth.

QUESTIONS
Email the research team at brainpop@leeds.ac.uk. Ethics reference PSCETHS-1449.`;

/**
 * Linkage with Connected Yorkshire (D-53; a condition of taking part from
 * D-58). Shown above the consent statements so the statement about linkage is
 * read with its explanation: what is linked, how it avoids identifying anyone,
 * how long it lasts, how to stop. To be checked against the approved
 * documents (PSCETHS-1449) before fielding.
 */
const linkageText = `Connected Yorkshire is a secure research service that brings together information from the NHS, schools and councils in Yorkshire, so researchers can study what helps young people's health and learning.

Taking part in this study includes this: we will send your name, date of birth and address to Connected Yorkshire. They use them only to find your health records (like GP and hospital visits) and education records (like attendance and exam results) and join them to your answers.

Before any researcher sees the joined-up information, your name, date of birth and address are taken off and replaced with a code. Researchers only ever see the code, so they cannot tell who you are.

The link continues for as long as the research goes on, unless you ask us to stop. You can stop it at any time by emailing brainpop@leeds.ac.uk — you don't have to give a reason.`;


export const ybmIntroConsent: ModuleInput = {
  ...moduleBase,
  instrument: "ybm_intro_consent",
  name: "YBM introduction and consent",
  construct: "Study information and informed consent",
  forms: [
    {
      language: "en-GB",
      label: "YBM introduction + consent",
      items: [
        {
          responseType: "info",
          key: "intro",
          revision: 1,
          variable: "study_intro",
          legacyVariable: "Introduction",
          stem: { text: introTitle },
          lede: { text: introText },
          moreInfo: { label: "How we look after your information", body: { text: privacyText } },
        },
        {
          responseType: "checkbox_set",
          key: "consent",
          revision: 1,
          variable: "consent",
          legacyVariable: "Consent",
          required: "hard", // D-06: all statements required, no in-app decline path
          // "click" was a desktop-Qualtrics word; this is a tablet. Interaction
          // verbs must describe the interaction that exists (D-29).
          // The screen moves on by itself once every statement is ticked (D-53),
          // and says so first: a change of screen on input must be announced
          // beforehand (WCAG 3.2.2).
          stem: {
            text: "Please tap each statement to show you understand and agree to it, and that you consent to take part. We'll move on once they're all ticked.",
          },
          lede: { text: linkageText },
          autoAdvance: true,
          statements: [
            {
              key: "dissemination",
              text: {
                text: "I understand that anonymised results from this study may be disseminated through conference presentations, publication in peer-reviewed journals, compiled as part of a report, used in future projects, included on institutional websites, presented in electronic theses and may be made available on online data repositories.",
              },
            },
            {
              key: "no_identification",
              text: {
                text: "I understand that my name, date of birth and address will be kept separately from my answers, used only to link my answers with my health and education records as described above, and that I will not be identified or identifiable in the report or reports that result from the research.",
              },
            },
            {
              key: "withdrawal_window",
              text: {
                text: "I understand that if I want my answers removed, I can email the research team (brainpop@leeds.ac.uk) within 48 hours of finishing (by {withdrawal_date}), and my answers will be taken out of the study and not used.",
                pipes: { withdrawal_date: { kind: "date_offset", offsetDays: 2 } },
              },
            },
            {
              key: "free_withdrawal",
              text: {
                text: "I understand that I am free to withdraw at any time without giving any reason and without there being any negative consequences.",
              },
            },
            {
              key: "information_read",
              text: {
                text: "I have read and understood the information about the study shown at the start of this survey and have been offered the opportunity to ask the research team questions via email (brainpop@leeds.ac.uk).",
              },
            },
            // Linkage is a condition of taking part (D-58), so it is one of the
            // statements every participant ticks, said in full.
            {
              key: "record_linkage",
              text: {
                text: "I understand and agree that my name, date of birth and address will be shared securely with Connected Yorkshire so that my answers can be linked with my health records (such as GP and hospital visits) and education records (such as attendance and exam results), and that researchers will only see the linked information with my name, date of birth and address removed.",
              },
            },
            { key: "agree", text: { text: "I agree to take part in this study." } },
          ],
        },
        // Placed after consent and before the first question: the last thing
        // read before answering starts (D-30). Deliberately short — a wall of
        // exhortation is skipped, and the point is one idea.
        {
          responseType: "info",
          key: "why_it_matters",
          revision: 1,
          variable: "why_accurate",
          required: "optional",
          stem: { text: "Why your answers matter" },
          // Answered, in effect, by taking it in: the button says so (D-53).
          advanceLabel: "I understand",
          lede: {
            // Hannah's rewording (2026-10-18). Her last line said every question
            // can be left blank; a few are required, so that line stays accurate.
            text: "There are no right or wrong answers – we are interested in your personal experiences.\n\nWhat you tell us is used for research on how sleep, screens and feelings fit together for people your age, and what we can do to help. That only works if the answers are really yours, including ones which may be less flattering.\n\nA rushed or made-up answer causes the overall research picture to be slightly less true, affecting everyone the research is meant to help.\n\nSo take your time. A few questions near the start, like your name and date of birth, are needed to take part. After that, if you'd rather not answer something, you can leave it blank or choose \"Prefer not to say\".",
          },
          researcherNote:
            "Brief statement of why accurate responding matters, shown once after consent (D-30). Not a consent statement and carries no agreement — informational only.",
        },
      ],
    },
  ],
  timeEstimates: est(120, 90),
  changelog:
    "1.0: encoded from QSF. Legacy consent choice codes were 2-7. Withdrawal date piped as session start + 2 days. " +
    "2.0 (D-23): one consent statement said the study information was 'presented above' — on a paper form it was, but here it is a previous screen, so the statement was literally untrue at the moment of signing. Changed to 'shown at the start of this survey'. Meaning unchanged; ETHICS COMMITTEE MUST BE NOTIFIED before this release is administered. " +
    "D-53: the consent screen moves on once every statement is ticked, and says so; the contact address is the study's (brainpop@leeds.ac.uk), not a team member's; an optional question asks for consent to pseudonymised linkage through Connected Yorkshire; the why-it-matters screen is answered 'I understand'.",
  researcherNotes:
    "The intro's 'about 10 minutes' estimate is superseded by computed per-release estimates (A-38). " +
    "OUTSTANDING: the consent wording change in 2.0 is a factual correction, not a substantive one, but approved consent text was altered — confirm with PSCETHS-1449 before fielding.",
};

// ---------------------------------------------------------------------------

export const ybmIdentity: ModuleInput = {
  ...moduleBase,
  instrument: "ybm_identity",
  name: "YBM participant identifiers",
  construct: "Identity and linkage fields (identity-schema routed, D-09)",
  forms: [
    {
      language: "en-GB",
      label: "YBM identifier collection (as administered; D-09)",
      items: [
        {
          responseType: "text_short",
          key: "first_name",
          identifying: true,
          revision: 1,
          variable: "first_name",
          legacyVariable: "first_name",
          required: "hard",
          stem: { text: "What's your first name?" },
          lede: { text: "Please use your full first name as it is on your school or doctor's records, not a nickname." },
          maxChars: 100,
          researcherNote: "Direct identifier — identity-schema routed, excluded from default exports (D-09).",
        },
        {
          responseType: "text_short",
          key: "last_name",
          identifying: true,
          revision: 1,
          variable: "last_name",
          legacyVariable: "last_name",
          required: "hard",
          stem: { text: "What's your last name (surname)?" },
          maxChars: 100,
          researcherNote: "Direct identifier — identity-schema routed (D-09).",
        },
        {
          responseType: "date",
          key: "dob",
          identifying: true,
          revision: 1,
          variable: "dob",
          legacyVariable: "DoB ",
          required: "hard",
          // No format hint: the native picker decides the order shown, so
          // promising "dd/mm/yyyy" is a claim the app does not control (D-30).
          stem: { text: "What's your date of birth?" },
          minYear: 1990,
          maxYear: 2026,
          // Plausibility only — a mistyped year is caught, an unusual but real
          // date is not blocked (D-19).
          minAgeYears: 4,
          maxAgeYears: 100,
          researcherNote:
            "Direct identifier — identity-schema routed (D-09). Legacy tag carries a trailing space. " +
            "Asked immediately after the name (D-25). With the name it gives the participant ID (D-52); the age derived from it chooses the SDQ form (D-51) and limits the age-of-first-device options later.",
        },
        // The home address replaces the secret code (D-52): one screen instead of
        // five, and the research team derives the ID rather than asking a child
        // to construct one. From D-80 it opens on a single search box: children
        // in the field mostly did not know their postcode, so they start typing
        // their address and choose their street from West Yorkshire's list, and
        // the postcode is asked for after, only from those who know it.
        {
          responseType: "form_fields",
          key: "home_address",
          identifying: true,
          revision: 2,
          variable: "home_address",
          required: "soft",
          stem: { text: "What's your home address?" },
          lede: {
            text: "The address you live at most of the time. If you split your time equally between two homes, just pick one. Start typing your house number and street, then choose your street from the list. Fill in what you know — it's fine to leave out anything you're not sure of.",
          },
          fields: [
            { key: "house", label: "House number or name", maxChars: 60 },
            { key: "street", label: "Street", maxChars: 100 },
            {
              key: "postcode",
              label: "Postcode, if you know it",
              maxChars: 10,
              pattern: "^[A-Za-z]{1,2}[0-9][A-Za-z0-9]?\\s*[0-9][A-Za-z]{2}$",
              patternHint: "A postcode looks like LS6 2AA",
            },
          ],
          // All of Yorkshire and the Humber (D-83): pupils at a Leeds school can live in Harrogate, York or Hull.
          postcodeCheck: { field: "postcode", asset: "postcodes_yorkshire_humber", areaName: "Yorkshire" },
          // The street search leads (D-80), so nobody needs their postcode first (D-53).
          streetCheck: {
            field: "street",
            asset: "streets_yorkshire_humber",
            areaKey: "area",
            districtKey: "postcode_district",
            searchFirst: true,
            // Online, whole addresses in the region from the study's address finder, with their UPRN (D-81, D-83).
            addressFinder: { uprnKey: "uprn" },
          },
          researcherNote:
            "Direct identifier — identity-schema routed (D-09, D-52). Stored as given, as {postcode, house, street}. The postcode is checked on the device against the release's West Yorkshire list; one not in the list is questioned once and then kept. The participant ID is derived from name and date of birth, not from the address. " +
            "From r9.0.0 (D-53) the street typed is matched against West Yorkshire's named roads, and a match chosen adds {area, postcode_district}. " +
            "Revision 2 (D-80): the screen opens on one search box ('Start typing your address'); a house number typed before the street is stored as house, the street chosen as street, and the postcode, now last and optional, only when the participant knows it. Same keys as revision 1. " +
            "D-81: when the iPad is online the search also offers whole addresses from the study's address finder (Ideal Postcodes, West Yorkshire only); choosing one fills in every field and adds {uprn}. Offline, or if the finder is unavailable, the street search answers as above. " +
            "D-83: the postcode check, street list and address finder cover Yorkshire and the Humber (fifteen councils), not only West Yorkshire; a postcode outside the region is still questioned once, then kept.",
        },
      ],
    },
  ],
  timeEstimates: est(150, 120),
  changelog:
    "1.0: encoded from QSF; collection preserved per D-09, storage separated at the data layer. " +
    "2.0 (D-23): the validation ID moved to the opening screen, where it is entered once before anything else, " +
    "so the in-flow val_id item is removed. The ps_id form was split into four single-purpose screens preceded " +
    "by an explanation of what the code is for; birth month is now chosen from a list. Legacy ps_id is derived " +
    "from ps_mother_initials + ps_house_digit + ps_birth_month + ps_postcode_letters at export, and val_id from " +
    "the session's participant code — the crosswalk records both derivations rather than recoding silently." +
    " D-52: the secret code (its introduction and four components) is replaced by the home address, one form_fields " +
    "screen with the postcode checked against the release's West Yorkshire list; the participant ID is derived from " +
    "first name, last name and date of birth at ingest. " +
    "D-53: someone who doesn't know their postcode can say so and find their street in a list of West Yorkshire's named roads. " +
    "D-80: the address screen opens on one search box instead, so children start typing their address and choose their street; the postcode comes last and is optional. " +
    "D-81: online, whole West Yorkshire addresses are offered too, from the study's address finder, with their UPRN.",
  researcherNotes:
    "Legacy crosswalk (r1.0.0–r7.3.0): ps_id = initials + house digit + zero-padded month number + postcode letters (e.g. JA101CD); " +
    "val_id = the participant code captured at the opening screen. Both are derived, never re-asked. From r8.0.0 (D-52) " +
    "there is no ps_id: the participant ID is P + ten base-32 characters of a hash of name and date of birth.",
};

// ---------------------------------------------------------------------------

/**
 * Languages (D-53, D-58): English as a first language, any other languages, and
 * for each one ticked, how well it is understood and how well it is spoken —
 * each pair shown only if that language was, so a child with three languages
 * is asked about all three and the data has two columns per language.
 */
const demographicsRef = (item: string) => ({ instrument: "ybm_demographics", item, revision: 1 });
const languageItems: ItemInput[] = [
  single(
    "first_language_english",
    "first_language_english",
    "",
    "Was English the first language you learned to speak?",
    "scale.first_language_english",
    { required: "hard" },
  ),
  single(
    "speaks_other_language",
    "speaks_other_language",
    "",
    "Do you speak or understand any language other than English?",
    "scale.yes_no",
    {
      required: "hard",
      lede: { text: "Count any language you use at home, with family or friends, or have learned at school." },
    },
  ),
  {
    responseType: "multi_choice",
    key: "other_languages",
    revision: 1,
    variable: "other_languages",
    displayIf: { op: "selected", target: { item: demographicsRef("speaks_other_language") }, code: 1 },
    stem: { text: "Which other languages do you speak or understand?" },
    lede: { text: "Choose all that apply." },
    scale: "scale.other_languages",
    scaleVersion: "1.0.0",
    minSelections: 1,
    researcherNote:
      "Options in West Yorkshire 2021 Census main-language order (TS024), most common first; 15 = another language, named in other_language_named.",
  },
  {
    responseType: "text_short",
    key: "other_language_named",
    revision: 1,
    variable: "other_language_named",
    displayIf: { op: "selected", target: { item: demographicsRef("other_languages") }, code: ANOTHER_LANGUAGE_CODE },
    stem: { text: "Which other language?" },
    lede: { text: "If there is more than one, name the one you use most." },
    maxChars: 60,
  },
  // Two questions per language, side by side (D-58): understanding and
  // speaking, on the same scale. Many children here understand a family
  // language (Urdu, Punjabi) far better than they speak it, and one "how well"
  // question cannot tell receptive from expressive use.
  ...LANGUAGES.flatMap((l): ItemInput[] => {
    const shown = { op: "selected", target: { item: demographicsRef("other_languages") }, code: l.code } as const;
    const signed = l.key === "bsl";
    return [
      single(
        `understand_${l.key}`,
        `understand_${l.key}`,
        "",
        signed ? `How well do you understand ${l.label} when someone signs it?` : `How well do you understand ${l.label} when someone speaks it?`,
        "scale.language_ability_5",
        { displayIf: shown },
      ),
      single(
        `speak_${l.key}`,
        `speak_${l.key}`,
        "",
        signed ? `How well can you sign in ${l.label}?` : `How well can you speak ${l.label}?`,
        "scale.language_ability_5",
        {
          displayIf: shown,
          lede: { text: signed ? "Think about having a conversation in it yourself." : "Think about having a conversation in it, not just understanding it." },
        },
      ),
    ];
  }),
  ...(["understand", "speak"] as const).map((what) => {
    const language = {
      kind: "item_text_entry",
      item: demographicsRef("other_language_named"),
      fallback: "the other language you speak",
    } as const;
    return single(
      `${what}_other_language`,
      `${what}_other_language`,
      "",
      what === "understand" ? "How well do you understand {language} when someone speaks it?" : "How well can you speak {language}?",
      "scale.language_ability_5",
      {
        displayIf: { op: "selected", target: { item: demographicsRef("other_languages") }, code: ANOTHER_LANGUAGE_CODE },
        stem: {
          text: what === "understand" ? "How well do you understand {language} when someone speaks it?" : "How well can you speak {language}?",
          pipes: { language },
        },
        ...(what === "speak" ? { lede: { text: "Think about having a conversation in it, not just understanding it." } } : {}),
      },
    );
  }),
];

export const ybmDemographics: ModuleInput = {
  ...moduleBase,
  instrument: "ybm_demographics",
  name: "YBM demographics",
  construct: "Ethnicity, languages, gender, mental-health medication",
  forms: [
    {
      language: "en-GB",
      label: "YBM demographics (typos fixed per D-07)",
      items: [
        single(
          "ethnicity",
          "ethnicity",
          "Ethnicity",
          "What best describes your ethnic origin?",
          "scale.ethnicity_uk20",
          {
            // 2.0.0 lists the options most common in West Yorkshire first (D-53).
            scaleVersion: "2.0.0",
            required: "hard",
            lede: {
              text: "Ethnic origin refers to your cultural background or where your family comes from, including your ancestors, country of origin, and cultural traditions you identify with.",
            },
            researcherNote:
              "'Ethic origin' typo fixed per D-07. Presented as a full tappable list rather than a menu (D-23): the census categories are long enough to need reading, and a menu hides them behind an extra tap. From r9.0.0 the options are in West Yorkshire 2021 Census order, most common first (D-53); codes unchanged.",
          },
        ),
        ...languageItems,
        single("gender", "gender", "Gender", "What is your gender?", "scale.gender_4", { required: "hard" }),
        single(
          "medication",
          "mh_medication",
          "Medication",
          "Are you currently taking any prescribed medication for a mental health or psychiatric condition?",
          "scale.yes_no",
          {
            // Special-category health data: a participant may always decline
            // ("Prefer not to say") rather than having to answer (QC 2026-10-17).
            required: "soft",
            allowDecline: true,
            lede: {
              text: "For example, antidepressants. We only use this to describe who took part — it never affects whether you can take part, and it is not shared with anyone else.",
            },
            researcherNote: "Special-category health data (A-30). Mid-sentence 'It' fixed per D-07. Question and reassurance split into stem and lede (D-29).",
          },
        ),
      ],
    },
  ],
  timeEstimates: est(90, 70),
  changelog:
    "1.0: encoded from QSF; full 20-option ethnicity list recovered (docs/10 §3). " +
    "D-53: ethnicity options shown most common in West Yorkshire first (scale 2.0.0, codes unchanged); " +
    "questions on English as a first language, other languages spoken, and how well each is understood.",
};

// ---------------------------------------------------------------------------

export const ybmEegPractical: ModuleInput = {
  ...moduleBase,
  instrument: "ybm_eeg_practical",
  name: "YBM EEG practicalities",
  construct: "Hair type (EEG cap fitting)",
  forms: [
    {
      language: "en-GB",
      label: "Hair type",
      items: [
        single(
          "hair_type",
          "hair_type",
          "Hair_type",
          "Which of these is most like your own hair?",
          "scale.hair_type_12",
          {
            presentation: "grid",
            required: "hard",
            lede: { text: "Pick the one closest to yours — it helps us fit the EEG cap. Choose just one." },
            researcherNote:
              "Rendered as a tappable illustrated grid: each option draws its own curl pattern (MySelf-authored artwork, no third-party chart dependency). Replaces the Qualtrics chart image + dropdown. " +
              "The 1a-4c classification codes are no longer shown (D-23) — participants match a picture and a description; the code is kept in the scale's codeLabel for the codebook.",
          },
        ),
      ],
    },
  ],
  timeEstimates: est(45, 35),
  changelog: "1.0: encoded from QSF.",
};

// ---------------------------------------------------------------------------

/**
 * Hairstyle on the day (D-98): asked straight after hair type. Hair type is the
 * hair's own texture; this is how it is worn, since braids, cornrows, locs and
 * extensions also change how the EEG cap fits and the recording's quality.
 * From D-99 each style is a picture tile (thick and thin cornrows, a weave,
 * extensions and a wig each their own), under a new variable, since the
 * options changed before any answers were collected.
 */
export const ybmHairstyle: ModuleInput = {
  ...moduleBase,
  instrument: "ybm_hairstyle",
  name: "YBM hairstyle on the day (EEG cap fitting)",
  construct: "How the hair is worn on the day of the EEG (for cap fitting and recording quality)",
  forms: [
    {
      language: "en-GB",
      label: "Hairstyle (D-98, D-99)",
      items: [
        {
          responseType: "multi_choice",
          key: "hairstyle_today",
          revision: 1,
          variable: "hairstyle_today",
          stem: { text: "How is your hair today?" },
          lede: { text: "This also helps us fit the EEG cap. Tap every picture that matches." },
          scale: "scale.hairstyle_worn",
          scaleVersion: "1.1.0",
          minSelections: 1,
          researcherNote:
            "Study-written (D-98, pictures D-99), at the request of the EEG team: thick or thin cornrows, braids, twists, locs, a weave, extensions or a wig affect cap fit and signal quality. Asked of everyone, after hair_type.",
        },
      ],
    },
  ],
  timeEstimates: est(15, 10),
  changelog: "1.0 (D-98): how the hair is worn on the day. D-99: each style a picture; variable hairstyle_today. D-107: cornrows into twists (13). D-108: six more styles (14-19), shown in families.",
};

// ---------------------------------------------------------------------------

export const ybmSleepPriorities: ModuleInput = {
  ...moduleBase,
  instrument: "ybm_sleep_priorities",
  name: "YBM sleep priorities",
  construct: "Sleep priorities and interests (bespoke; not part of the KSS)",
  // NOT in the ybm_nd2026_standard composition from r6.0.0 (D-31, researcher
  // direction). Kept encoded and versioned so returning it is a composition
  // edit, not a re-encoding.
  forms: [
    {
      language: "en-GB",
      label: "Sleep priorities (2 items)",
      items: [
        {
          responseType: "multi_choice",
          key: "importance",
          revision: 1,
          variable: "sleep_importance",
          legacyVariable: "Sleep_Importance",
          required: "hard",
          stem: { text: "What feels most important to you for getting a good night's sleep? You can choose up to three." },
          scale: "scale.sleep_importance_11",
          scaleVersion: "1.0.0",
          minSelections: 1,
          maxSelections: 3,
        },
        {
          responseType: "multi_choice",
          key: "know_own",
          revision: 1,
          variable: "sleep_know_own",
          legacyVariable: "Sleep_Own",
          stem: { text: "If you could find out more about your own sleep, what would you most like to know? You can choose up to three." },
          scale: "scale.sleep_know_12",
          scaleVersion: "1.0.0",
          minSelections: 1,
          maxSelections: 3,
        },
      ],
    },
  ],
  timeEstimates: est(120, 90),
  changelog: "1.0: encoded from QSF; relocated out of the misnamed 'Karolinska' block (A-35).",
};

// ---------------------------------------------------------------------------

const smUseRef = { instrument: "ybm_smartphone", item: "sm_use", revision: 1 };

export const ybmSmartphone: ModuleInput = {
  ...moduleBase,
  instrument: "ybm_smartphone",
  name: "YBM smartphone and social-media ownership",
  construct: "Ownership and ages of adoption",
  forms: [
    {
      language: "en-GB",
      label: "Smartphone ownership (typo fixed per D-07; age '5' added per D-04)",
      items: [
        single("own", "smartphone_own", "Smartphone_own", "Do you have your own smartphone?", "scale.yes_no"),
        single(
          "age_smartphone",
          "smartphone_age",
          "Age_smartphone",
          "At what age did you get your first smartphone? Please answer in years.",
          "scale.age_adoption_smartphone",
          {
            presentation: "compact",
            // Nobody can have got their first phone at an age they have not
            // reached: ages above the participant's own are not offered (D-25).
            limitOptions: { kind: "at_most_age_now", from: { instrument: "ybm_identity", item: "dob", revision: 1 } },
            displayIf: {
              op: "selected",
              target: { item: { instrument: "ybm_smartphone", item: "own", revision: 1 } },
              code: 1,
            },
          },
        ),
        single("sm_use", "sm_use", "SM_Own", "Do you currently use social media?", "scale.yes_no", {
          lede: {
            text: "We mean apps where you can see or share things other people have posted — even if you mostly just watch.",
          },
        }),
        // "No" is often a misunderstanding rather than an answer: people say it
        // when they only watch, or when they don't think YouTube or WhatsApp
        // count. Ask once more with examples, then take the answer as given —
        // and honour it, because the whole section hangs off it (D-26).
        single(
          "sm_use_confirm",
          "sm_use_confirm",
          "",
          "Just to check — do you use any of these?",
          "scale.yes_no",
          {
            lede: {
              text: "TikTok · Instagram · Snapchat · YouTube · Discord · Reddit · X (Twitter) · Twitch · BeReal · Facebook · Pinterest\n\nWatching or reading without posting still counts. Messaging apps you use to keep up with friends count too.",
            },
            displayIf: {
              op: "selected",
              target: { item: { instrument: "ybm_smartphone", item: "sm_use", revision: 1 } },
              code: 2,
            },
            researcherNote:
              "Confirmation step for a 'No' to sm_use (D-26). Recorded separately from sm_use — the original answer is never overwritten — and the social-media section shows if EITHER says yes. A 'No' here is taken at face value and no app questions follow.",
          },
        ),
        single(
          "age_sm",
          "sm_age",
          "Age_SM",
          "At what age did you start using social media? Please answer in years.",
          "scale.age_adoption_sm",
          {
            presentation: "compact",
            limitOptions: { kind: "at_most_age_now", from: { instrument: "ybm_identity", item: "dob", revision: 1 } },
            // Either route into social media qualifies: someone who said no
            // and then recognised the apps still gets asked when they started.
            displayIf: {
              op: "any",
              args: [
                { op: "selected", target: { item: smUseRef }, code: 1 },
                {
                  op: "selected",
                  target: { item: { instrument: "ybm_smartphone", item: "sm_use_confirm", revision: 1 } },
                  code: 1,
                },
              ],
            },
          },
        ),
      ],
    },
  ],
  timeEstimates: est(100, 80),
  changelog: "1.0: encoded from QSF. 'did you you get' fixed (D-07); age '5' added to both scales (D-04); scrambled legacy codes preserved in scales (A-17).",
};

// ---------------------------------------------------------------------------

const appsOwnedRef = { instrument: "ybm_social_media", item: "apps_owned", revision: 1 };

/** Platform time items, one per platform (stepped presentation of the legacy matrix). */
const platformTime = (
  key: string,
  canonicalCode: number,
  label: string,
  legacyRow: number,
): ItemInput => ({
  responseType: "single_choice",
  key: `time_${key}`,
  revision: 1,
  variable: `sm_time_${key}`,
  legacyVariable: `TimeSpent on each _${legacyRow}`,
  stem: { text: `How much time do you usually spend on ${label} in one go without a break?` },
  scale: "scale.sm_sitting_time_6pt",
  scaleVersion: "1.0.0",
  displayIf: { op: "in_group", target: { item: appsOwnedRef }, group: "have", code: canonicalCode },
});

export const ybmSocialMedia: ModuleInput = {
  ...moduleBase,
  instrument: "ybm_social_media",
  name: "YBM social-media use (adapted from AoW)",
  construct: "Social-media platforms, time, habits and attitudes",
  forms: [
    {
      language: "en-GB",
      label: "Social-media battery (D-01/D-02 fixes applied)",
      items: [
        single("overuse", "sm_overuse", "SM_Overuse", "Do you think you spend too much time on social media?", "scale.yes_no_unsure"),
        {
          responseType: "rank_group",
          key: "apps_owned",
          revision: 1,
          variable: "sm_apps_owned",
          legacyVariable: "DragDrop_SM",
          stem: {
            // Was "Drag and drop the apps into the box…", describing a
            // Qualtrics interaction that does not exist here: the control is
            // two tap steps, and it prints its own step labels (D-29).
            text: "Which of these apps do you use?",
          },
          scale: "scale.sm_platforms",
          scaleVersion: "1.0.0",
          groups: [
            { key: "have", label: "I have these apps on my phone", ranked: true },
            { key: "dont_have", label: "I don't have these apps on my phone" },
          ],
        },
        // Per-row stem rephrasing of the matrix header question (PRESENT disposition);
        // D-02: Twitch row now correctly conditions on Twitch (canonical code 8).
        platformTime("facebook", 1, "Facebook", 1),
        platformTime("instagram", 3, "Instagram", 2),
        platformTime("tiktok", 4, "TikTok", 3),
        platformTime("snapchat", 2, "Snapchat", 4),
        platformTime("youtube", 5, "YouTube", 5),
        platformTime("reddit", 9, "Reddit", 6),
        platformTime("x", 6, "X (Twitter)", 7),
        platformTime("discord", 7, "Discord", 9),
        platformTime("twitch", 8, "Twitch", 10),
        platformTime("kick", 10, "Kick", 11),
        platformTime("threads", 11, "Threads", 12),
        single(
          "account_privacy",
          "sm_account_privacy",
          "Acount_privacy",
          "On the social media site you use the most, is your account public or private?",
          "scale.sm_account_privacy",
          { researcherNote: "Legacy tag typo 'Acount_privacy' preserved as alias (A-31)." },
        ),
        single(
          "active_passive",
          "sm_active_passive",
          "SM_active_passive",
          "On the social media platform you use most often, would you describe yourself as more of an active or passive user?",
          "scale.sm_active_passive",
        ),
        {
          responseType: "multi_choice",
          key: "functions",
          revision: 1,
          variable: "sm_functions",
          legacyVariable: "SM_function",
          stem: { text: "Why do you use social media? Select all that apply." },
          scale: "scale.sm_functions_11",
          scaleVersion: "1.0.0",
        },
        single("night_checks", "sm_night_checks", "SM_night_check", "On a typical night, how many times do you wake up and check social media?", "scale.sm_night_checks_4pt"),
        single("morning_latency", "sm_morning_latency", "SM_morning_check ", "How long after waking do you typically check social media?", "scale.sm_morning_latency_5pt"),
        single("time_school_day", "sm_time_school_day", "SM_weekdays ", "How much time do you spend using social media on a typical school day (Monday-Friday)?", "scale.sm_daily_time_9pt"),
        single("time_nonschool_day", "sm_time_nonschool_day", "SM_weekend/holiday ", "How much time do you spend using social media on a typical non-school day (e.g., weekend or school holiday)?", "scale.sm_daily_time_9pt", { researcherNote: "Legacy tag contains a slash and trailing space (A-31)." }),
        single("lose_track", "sm_lose_track", "SM_lostrack", "I lose track of how much time I spend on social media", "scale.agree_5pt_dk"),
        single(
          "limit_features",
          "sm_limit_features",
          "app_reduce",
          "Do you use any features designed to cut down your social media use or screen time (for example, screen time limits, break reminders or bedtime reminders)?",
          "scale.yes_no_sometimes",
        ),
        single(
          "abstain_effect",
          "sm_abstain_effect",
          "Abstaining_SM ",
          "What effect do you think abstaining from social media would have on you?",
          "scale.abstain_effect_5pt",
          {
            researcherNote:
              "D-01/A-1: administered stem erroneously duplicated app_reduce; intended wording restored as revision 1 of the corrected item. Legacy data flagged unreliable in the crosswalk.",
          },
        ),
        {
          responseType: "numeric",
          key: "abstain_days",
          revision: 1,
          variable: "sm_abstain_days",
          legacyVariable: "Abstaining_days_1",
          stem: {
            text: "How long do you think you could go without social media?",
          },
          lede: {
            text: "We mean platforms like TikTok, Instagram, Facebook, Snapchat, X (Twitter), Reddit, YouTube and Threads — not messaging apps such as WhatsApp.",
          },
          min: 0,
          max: 3650,
          unitLabel: "days",
          // Over three months is possible, but also what a slipped digit looks
          // like: it is read back in months and days and confirmed (D-53).
          confirmAbove: 90,
          researcherNote:
            "Legacy field was free text with no numeric validation (docs/10 §4); numeric control is a PRESENT-disposition modernisation. From r9.0.0 an answer over 90 days is read back in months and days and confirmed before moving on (D-53); nothing up to 3650 is refused.",
        },
        single("family_control", "sm_family_control", "SM_family_control", "Does your family manage or control your social media use?", "scale.yes_no"),
        // How, for those who said they do (D-53). The study's own options.
        {
          responseType: "multi_choice",
          key: "family_control_how",
          revision: 1,
          variable: "sm_family_control_how",
          displayIf: {
            op: "selected",
            target: { item: { instrument: "ybm_social_media", item: "family_control", revision: 1 } },
            code: 1,
          },
          stem: { text: "How does your family manage or control your social media use?" },
          lede: { text: "Choose all that apply." },
          scale: "scale.sm_family_control_how",
          scaleVersion: "1.0.0",
          minSelections: 1,
          researcherNote:
            "Asked only if sm_family_control = Yes (D-53). Study-defined options, not a published measure; 8 = something else, described in sm_family_control_other.",
        },
        {
          responseType: "text_short",
          key: "family_control_other",
          revision: 1,
          variable: "sm_family_control_other",
          displayIf: {
            op: "selected",
            target: { item: { instrument: "ybm_social_media", item: "family_control_how", revision: 1 } },
            code: 8,
          },
          stem: { text: "What else does your family do?" },
          maxChars: 200,
          researcherNote: "Free text, asked only when 'Something else' is chosen in sm_family_control_how (D-53).",
        },
      ],
    },
  ],
  timeEstimates: est(420, 330),
  changelog:
    "1.0: encoded from QSF. TimeSpent matrix stepped into per-platform items with corrected Twitch condition (D-02); abstain-effect wording restored (D-01); platform canonical codes 1-11 with legacy codes skipping 7 preserved in the scale. " +
    "D-53: days without social media over 90 are read back in months and days and confirmed; a 'how' follow-up (and a describe box for 'something else') for those whose family manages their use.",
};

// ---------------------------------------------------------------------------

/**
 * AI chatbots (D-59): how often, what for, and how it leaves them feeling.
 * Asked of everyone, at the end of "Phones and social media", not only of
 * social-media users. Study-written items: there is no short validated
 * measure of adolescents' AI use. Products are named because many young
 * people do not count Snapchat's My AI or Character.AI as "AI".
 */
const aiRef = (item: string) => ({ instrument: "ybm_ai_use", item, revision: 1 });
const usesAi = { op: "not_selected", target: { item: aiRef("frequency") }, code: 1 } as const;

export const ybmAiUse: ModuleInput = {
  ...moduleBase,
  instrument: "ybm_ai_use",
  name: "YBM AI chatbot use",
  construct: "Frequency and purposes of AI chatbot use, and how it feels",
  forms: [
    {
      language: "en-GB",
      label: "AI chatbot use (study-written, D-59)",
      items: [
        single("frequency", "ai_use_frequency", "", "How often do you use AI chatbots or assistants?", "scale.ai_use_frequency", {
          lede: { text: "For example ChatGPT, Snapchat's My AI, Gemini, Copilot or Character.AI." },
          researcherNote: "Study-written (D-59). Same steps as the social-media frequency questions. 1 = never; the follow-ups are asked of 2-5.",
        }),
        {
          responseType: "multi_choice",
          key: "purpose",
          revision: 1,
          variable: "ai_use_purpose",
          displayIf: usesAi,
          stem: { text: "What do you use them for?" },
          lede: { text: "Choose all that apply." },
          scale: "scale.ai_use_purpose",
          scaleVersion: "1.0.0",
          minSelections: 1,
          researcherNote:
            "Asked unless ai_use_frequency = Never (D-59). 6 (feelings) and 7 (friend or company) are kept apart from 5 (advice) to identify use as a confidant or companion; neither is a risk flag by itself. 8 = something else, described in ai_use_purpose_other.",
        },
        {
          responseType: "text_short",
          key: "purpose_other",
          revision: 1,
          variable: "ai_use_purpose_other",
          displayIf: { op: "selected", target: { item: aiRef("purpose") }, code: 8 },
          stem: { text: "What else do you use them for?" },
          maxChars: 200,
          researcherNote: "Free text, asked only when 'Something else' is chosen in ai_use_purpose (D-59).",
        },
        single("feeling", "ai_use_feeling", "", "After using AI chatbots, how do you usually feel?", "scale.ai_use_feeling", {
          displayIf: usesAi,
          researcherNote: "Asked unless ai_use_frequency = Never (D-59).",
        }),
      ],
    },
  ],
  timeEstimates: est(30, 25),
  changelog: "1.0 (D-59): three questions on AI chatbot use, with a describe box for 'something else'.",
};

// ---------------------------------------------------------------------------

/**
 * How young people see AI chatbots (D-72): two study-written questions asked
 * of everyone, after the questions on how they use them (ybm_ai_use). Trust
 * has its own "never used one" answer rather than a condition, so the module
 * stands on its own wherever it is added.
 */
export const ybmAiViews: ModuleInput = {
  ...moduleBase,
  instrument: "ybm_ai_views",
  name: "YBM views on AI chatbots",
  construct: "Trust in AI chatbots and whether they are good or bad for young people",
  forms: [
    {
      language: "en-GB",
      label: "Views on AI chatbots (study-written, D-72)",
      items: [
        single("trust", "ai_trust", "", "How much do you trust what AI chatbots tell you?", "scale.ai_trust", {
          researcherNote: "Study-written (D-72). 5 = never used one; check against ai_use_frequency = Never.",
        }),
        single("good_or_bad", "ai_good_bad", "", "Do you think AI chatbots are good or bad for young people your age?", "scale.ai_good_bad", {
          researcherNote: "Study-written (D-72). Asked of everyone, users or not.",
        }),
      ],
    },
  ],
  timeEstimates: est(20, 15),
  changelog: "1.0 (D-72): two questions on trust in AI chatbots and whether they are good or bad for young people.",
};

// ---------------------------------------------------------------------------

/**
 * AI chatbots, benchmarked (D-88). Pew Research Center's 2025 teen survey
 * questions, word for word wherever they can be, so this study's 13-17 year
 * olds can be set beside Pew's published results for US teens. Pew's grids
 * become one screen per row; every question's provenance record gives its Pew
 * ID, the exact Pew wording, what changed here and Pew's result. Two
 * study-written questions sit with them (whether a chatbot has felt like a
 * friend, and why someone would talk to one about feelings rather than a
 * person); their records say so.
 */
const chatRef = (item: string) => ({ instrument: "ybm_ai_chatbots", item, revision: 1 });
const sel = (item: string, code: number) => ({ op: "selected", target: { item: chatRef(item) }, code }) as const;
/** Pew asks the rest only of those who have heard a lot or a little about chatbots. */
const heardOfChatbots = { op: "not_selected", target: { item: chatRef("heard") }, code: 3 } as const;
const usesChatbots = sel("use", 1);
const usesRef = { instrument: "ybm_ai_uses", item: "purposes", revision: 1 };
const usesForSchool = { op: "selected", target: { item: usesRef }, code: 3 } as const;
const yesNoRow = (key: string, text: string, scale: string, displayIf: unknown, note: string) =>
  single(key, `ai_${key}`, "", text, scale, { displayIf, autoAdvance: true, researcherNote: note } as Partial<ItemInput>);

export const ybmAiChatbots: ModuleInput = {
  ...moduleBase,
  instrument: "ybm_ai_chatbots",
  name: "YBM AI chatbots (Pew Research Center 2025 teen items)",
  construct: "Awareness, frequency, tools and purposes of AI chatbot use, including for schoolwork and emotional support",
  forms: [
    {
      language: "en-GB",
      label: "AI chatbots (Pew Research Center 2025 teen survey items, D-88)",
      items: [
        single("heard", "ai_heard", "", "How much have you heard about artificial intelligence (AI) chatbots like ChatGPT, Copilot or Character.ai?", "scale.pew_heard", {
          researcherNote: "Pew TCHATAWARE, verbatim (D-88). Asked of everyone.",
        }),
        single("use", "ai_use", "", "Do you ever use an artificial intelligence (AI) chatbot like ChatGPT, Copilot or Character.ai?", "scale.pew_yes_i_do", {
          displayIf: heardOfChatbots,
          researcherNote: "Pew TCHATUSE, verbatim (D-88). Asked if ai_heard = a lot or a little, as Pew does.",
        }),
        single("frequency", "ai_freq", "", "About how often do you use an artificial intelligence (AI) chatbot like ChatGPT, Copilot or Character.ai?", "scale.pew_chat_frequency", {
          displayIf: usesChatbots,
          researcherNote: "Pew TCHATFREQ, verbatim (D-88). Asked if ai_use = yes.",
        }),
        single("felt_friend", "ai_felt_friend", "", "Has an AI chatbot ever felt like a friend or someone to talk to?", "scale.yes_no", {
          displayIf: usesChatbots,
          autoAdvance: true,
          researcherNote: "Study-written (D-88), worded to match Ofcom's reported category ('as a friend or someone to talk to'). Asked if ai_use = yes. Not a risk flag.",
        }),
        {
          responseType: "multi_choice",
          key: "why_not_person",
          revision: 1,
          variable: "ai_why_not_person",
          displayIf: { op: "any", args: [{ op: "selected", target: { item: usesRef }, code: 6 }, { op: "selected", target: { item: chatRef("felt_friend") }, code: 1 }] },
          stem: { text: "Why might you talk to an AI chatbot about how you feel, rather than a person like a parent, teacher or friend?" },
          lede: { text: "Choose all that apply." },
          scale: "scale.ai_why_not_person",
          scaleVersion: "1.0.0",
          minSelections: 1,
          researcherNote: "Study-written (D-88). Asked if ai_uses includes emotional support or advice (6), or ai_felt_friend = yes (D-94). 5 = none of these.",
        },
        single("school_share", "ai_school_share", "", "How much of your schoolwork would you say you do with the help of artificial intelligence (AI) chatbots?", "scale.pew_schoolwork_share", {
          displayIf: usesForSchool,
          researcherNote: "Pew TCHATFREQ2, verbatim (D-88). Asked if ai_uses includes schoolwork (3), as Pew asks those who use chatbots for schoolwork (D-94).",
        }),
        single("school_helpful", "ai_school_helpful", "", "Overall, how helpful have artificial intelligence (AI) chatbots been for completing your schoolwork?", "scale.pew_helpful", {
          displayIf: usesForSchool,
          researcherNote: "Pew TCHATHELPFUL, verbatim (D-88). Asked if ai_uses includes schoolwork (3) (D-94).",
        }),
        yesNoRow("school_maths", "Have you ever used AI chatbots to help with solving a maths problem for school?", "scale.pew_yes_i_have", usesForSchool, "Pew TCHATSCH1 row a (D-88), 'math' as 'maths'. Asked if ai_uses includes schoolwork (3) (D-94)."),
        yesNoRow("school_editing", "Have you ever used AI chatbots to help with editing something you wrote for school?", "scale.pew_yes_i_have", usesForSchool, "Pew TCHATSCH1 row b (D-88). Asked if ai_uses includes schoolwork (3) (D-94)."),
        yesNoRow("school_research", "Have you ever used AI chatbots to help with researching a topic for school?", "scale.pew_yes_i_have", usesForSchool, "Pew TCHATSCH1 row c (D-88). Asked if ai_uses includes schoolwork (3) (D-94)."),
        single("cheating", "ai_cheating", "", "As far as you know, how often do students at your school use artificial intelligence (AI) chatbots to cheat on their schoolwork?", "scale.pew_cheat_often", {
          displayIf: heardOfChatbots,
          researcherNote: "Pew TCHATSCH2, verbatim (D-88). Asked if ai_heard = a lot or a little (Pew also excludes home-schooled teens; none here).",
        }),
      ],
    },
  ],
  timeEstimates: est(150, 120),
  changelog:
    "1.0 (D-88): Pew Research Center's 2025 teen AI chatbot questions, with Snapchat's My AI and two study-written questions on chatbots as a friend. As kept here (D-93, D-94): which chatbots and what for move to ybm_ai_tools and ybm_ai_uses as select-all lists; the tool_* and for_* questions stay in the releases that asked them.",
};

/**
 * Which AI chatbots (D-93): Pew's TCHATSPEC list asked as one select-all
 * question rather than one Yes/No screen per chatbot, with Snapchat's My AI and
 * "Something else", described in a box. Asked of users, straight after how
 * often they use them.
 */
export const ybmAiTools: ModuleInput = {
  ...moduleBase,
  instrument: "ybm_ai_tools",
  name: "YBM which AI chatbots (Pew TCHATSPEC as a select-all list)",
  construct: "Which AI chatbots are used",
  forms: [
    {
      language: "en-GB",
      label: "Which AI chatbots (select all, D-93)",
      items: [
        {
          responseType: "multi_choice",
          key: "chatbots",
          revision: 1,
          variable: "ai_tools",
          displayIf: usesChatbots,
          stem: { text: "Which of the following artificial intelligence (AI) chatbots do you ever use?" },
          lede: { text: "Choose all that apply." },
          scale: "scale.ai_chatbots_used",
          scaleVersion: "1.0.0",
          minSelections: 1,
          researcherNote:
            "Pew TCHATSPEC wording, asked as one select-all list (D-93). Asked if ybm_ai_chatbots.use = yes. 7 = Snapchat's My AI (study addition); 8 = something else, named in ai_tools_other.",
        },
        {
          responseType: "text_short",
          key: "chatbots_other",
          revision: 1,
          variable: "ai_tools_other",
          displayIf: { op: "selected", target: { item: { instrument: "ybm_ai_tools", item: "chatbots", revision: 1 } }, code: 8 },
          stem: { text: "Which other AI chatbot do you use?" },
          maxChars: 200,
          researcherNote: "Free text, asked only when 'Something else' is chosen in ai_tools (D-93).",
        },
      ],
    },
  ],
  timeEstimates: est(20, 15),
  changelog: "1.0 (D-93): which AI chatbots, as one select-all list with 'Something else'.",
};

/**
 * What AI chatbots are used for (D-94): Pew's TCHATWHY rows asked as one
 * select-all question, with "Something else" described in a box. Asked of
 * users, after which chatbots; schoolwork (3) opens the schoolwork questions,
 * and emotional support or advice (6) the question on why rather than a person.
 */
export const ybmAiUses: ModuleInput = {
  ...moduleBase,
  instrument: "ybm_ai_uses",
  name: "YBM what AI chatbots are used for (Pew TCHATWHY as a select-all list)",
  construct: "Purposes of AI chatbot use",
  forms: [
    {
      language: "en-GB",
      label: "What AI chatbots are used for (select all, D-94)",
      items: [
        {
          responseType: "multi_choice",
          key: "purposes",
          revision: 1,
          variable: "ai_uses",
          displayIf: usesChatbots,
          stem: { text: "Have you ever used artificial intelligence (AI) chatbots for the following?" },
          lede: { text: "Choose all that apply." },
          scale: "scale.ai_chatbot_uses",
          scaleVersion: "1.0.0",
          minSelections: 1,
          researcherNote:
            "Pew TCHATWHY, asked as one select-all list (D-94). Asked if ybm_ai_chatbots.use = yes. 3 (schoolwork) opens the schoolwork questions; 6 (emotional support) opens ai_why_not_person. 9 = something else, described in ai_uses_other.",
        },
        {
          responseType: "text_short",
          key: "purposes_other",
          revision: 1,
          variable: "ai_uses_other",
          displayIf: { op: "selected", target: { item: { instrument: "ybm_ai_uses", item: "purposes", revision: 1 } }, code: 9 },
          stem: { text: "What else have you used AI chatbots for?" },
          maxChars: 200,
          researcherNote: "Free text, asked only when 'Something else' is chosen in ai_uses (D-94).",
        },
      ],
    },
  ],
  timeEstimates: est(25, 20),
  changelog: "1.0 (D-94): what AI chatbots are used for, as one select-all list with 'Something else'.",
};

/**
 * Views on AI (D-88), asked of everyone: Pew's two impact questions word for
 * word, then three study-written questions (worries, spotting AI-made
 * content, and whether adults have talked to them about using AI).
 */
export const ybmAiOutlook: ModuleInput = {
  ...moduleBase,
  instrument: "ybm_ai_outlook",
  name: "YBM views on AI (Pew Research Center 2025 impact items and study questions)",
  construct: "Expected impact of AI on society and on oneself; worries; confidence spotting AI-made content; adult guidance",
  forms: [
    {
      language: "en-GB",
      label: "Views on AI (Pew impact items and study-written questions, D-88)",
      items: [
        single("impact_society", "ai_impact_society", "", "Do you think that the impact of artificial intelligence (AI) on society over the next 20 years will be…", "scale.pew_impact", {
          lede: { text: "Artificial intelligence (AI) is designed to learn tasks that humans typically do, for instance recognising or generating text or pictures." },
          researcherNote: "Pew TAIIMP, verbatim, with Pew's TAIHEARD definition of AI as the line under it (D-88). Asked of everyone. 6 = not sure.",
        }),
        single("impact_self", "ai_impact_self", "", "And, do you think that the impact of artificial intelligence (AI) on you, personally over the next 20 years will be…", "scale.pew_impact", {
          researcherNote: "Pew TAIIMPSELF, verbatim (D-88), straight after TAIIMP as in Pew. Asked of everyone. 6 = not sure.",
        }),
        {
          responseType: "multi_choice",
          key: "worries",
          revision: 1,
          variable: "ai_worries",
          stem: { text: "What worries you about AI, if anything?" },
          lede: { text: "Choose all that apply." },
          scale: "scale.ai_worries",
          scaleVersion: "1.0.0",
          minSelections: 1,
          researcherNote: "Study-written (D-88). Options 1-6 follow the coded reasons US teens gave Pew for AI's negative impact (TIMPOE_N); 7-8 are the team's. 10 = nothing worries me.",
        },
        single("spot_confidence", "ai_spot_confidence", "", "How confident are you that you could tell if a picture, video or piece of writing was made by AI?", "scale.ai_spot_confidence", {
          researcherNote: "Study-written (D-88). Ofcom asks children a similar question with an image test; its wording was not available, so this is not a benchmark.",
        }),
        single("talked", "ai_talked", "", "Have your parents or carers, or your teachers, talked to you about using AI safely and responsibly?", "scale.ai_talked_with", {
          researcherNote: "Study-written (D-88). Asked of everyone.",
        }),
      ],
    },
  ],
  timeEstimates: est(75, 60),
  changelog: "1.0 (D-88): Pew Research Center's two AI impact questions, and three study-written questions on worries, spotting AI-made content and adult guidance.",
};

// ---------------------------------------------------------------------------

/**
 * Online shopping and the under-16 social media plans (D-89). Study-written.
 * The government plans to stop under-16s using some social media apps, and is
 * considering adding selling and shopping apps such as Vinted and eBay, so the
 * survey asks how young people use shopping apps, and what they think of the
 * plan, as one agree-disagree question.
 */
const lifeRef = (item: string) => ({ instrument: "ybm_online_life", item, revision: 1 });

export const ybmOnlineLife: ModuleInput = {
  ...moduleBase,
  instrument: "ybm_online_life",
  name: "YBM online shopping and the under-16 social media plans",
  construct: "Use of shopping and selling apps; views on stopping under-16s using social media",
  forms: [
    {
      language: "en-GB",
      label: "Online shopping and the under-16 plans (study-written, D-89)",
      items: [
        single("shopping_frequency", "shopping_freq", "", "How often do you use shopping apps or websites, to look at, buy or sell things?", "scale.shopping_frequency", {
          lede: { text: "For example Vinted, eBay, Depop or Amazon. Count anything you do yourself, even on someone else's account." },
          researcherNote: "Study-written (D-89). Asked of everyone. 1 = never; the follow-up is asked of 2-6.",
        }),
        {
          responseType: "multi_choice",
          key: "shopping_activity",
          revision: 1,
          variable: "shopping_activity",
          displayIf: { op: "not_selected", target: { item: lifeRef("shopping_frequency") }, code: 1 },
          stem: { text: "What do you do on shopping apps or websites?" },
          lede: { text: "Choose all that apply." },
          scale: "scale.shopping_activity",
          scaleVersion: "1.0.0",
          minSelections: 1,
          researcherNote: "Study-written (D-89). Asked unless shopping_freq = never.",
        },
      ],
    },
  ],
  timeEstimates: est(30, 25),
  changelog:
    "1.0 (D-89): how often shopping apps or websites are used and what for, and an agree-disagree view on the under-16 social media plans. 1.0 as kept here (D-92): the view on the plans moves to ybm_under16_ban, worded as the parents' questions; 'under16_ban' stays in the releases that asked it.",
};

// ---------------------------------------------------------------------------

/**
 * The planned under-16 social media ban (D-92): the pupils' versions of the
 * two questions the study asks parents, so a child's view can be set beside
 * their parent's. Asked of everyone, whatever their age.
 */
export const ybmUnder16Ban: ModuleInput = {
  ...moduleBase,
  instrument: "ybm_under16_ban",
  name: "YBM the under-16 social media ban (pupils' versions of the parent questions)",
  construct: "Support for the planned under-16 social media ban, and its expected effect on oneself",
  forms: [
    {
      language: "en-GB",
      label: "The under-16 ban (pupil versions of the parent questions, D-92)",
      items: [
        single("support", "under16_ban_support", "", "How much do you support or oppose the planned ban on social media for under-16s?", "scale.support_oppose_5_dk", {
          lede: {
            text: "The UK government plans to stop under-16s using major social media apps, such as TikTok, Snapchat and Instagram. It is expected to start in spring 2027.",
          },
          researcherNote: "D-92. Pupils' version of the parent question, same wording, with the line the parents see above it (D-95). Replaces ybm_online_life.under16_ban (agree-disagree, D-89). 6 = I don't know.",
        }),
        single("effect", "under16_ban_effect", "", "If the ban goes ahead, what effect do you think it will have on you?", "scale.ban_effect_5_dk", {
          researcherNote: "D-92. Pupils' version of the parent question ('…on [child's name]?'). Asked of everyone: pupils of 16 or over may answer 'No real effect'. 6 = I don't know.",
        }),
      ],
    },
  ],
  timeEstimates: est(25, 20),
  changelog: "1.0 (D-92): support for the planned under-16 ban, and its expected effect on the pupil, as the parents are asked.",
};

/**
 * More on the planned ban (D-102), asked in among the two D-92 questions: after
 * "support or oppose", what the pupil thinks should happen for under-16s; after
 * "what effect on you", how many people their age would get round it. A module
 * of its own, so the two published questions keep their IDs and columns; the
 * draft orders the four as support, should happen, effect, get round.
 */
const banViewsRef = (item: string) => ({ instrument: "ybm_under16_ban_views", item, revision: 1 });

export const ybmUnder16BanViews: ModuleInput = {
  ...moduleBase,
  instrument: "ybm_under16_ban_views",
  name: "YBM the under-16 social media ban: what should happen, and getting round it",
  construct: "The rules the pupil thinks should apply to under-16s on social media, and how many people their age they think would get round a ban",
  forms: [
    {
      language: "en-GB",
      label: "The under-16 ban, more (D-102)",
      items: [
        single(
          "should_happen",
          "under16_ban_should_happen",
          "",
          "Which ONE of these is closest to what you think should happen for people under 16?",
          "scale.ban_should_happen",
          {
            researcherNote: "D-102. Study-written. Asked after under16_ban_support. 5 = something else, described in under16_ban_should_happen_other; 6 = I don't know.",
          },
        ),
        {
          responseType: "text_short",
          key: "should_happen_other",
          revision: 1,
          variable: "under16_ban_should_happen_other",
          displayIf: { op: "selected", target: { item: banViewsRef("should_happen") }, code: 5 },
          stem: { text: "What do you think should happen?" },
          maxChars: 200,
          researcherNote: "Free text, asked only when 'Something else' is chosen in under16_ban_should_happen (D-102).",
        },
        single(
          "get_round",
          "under16_ban_get_round",
          "",
          "If the ban goes ahead, how many people your age do you think would find a way to get round it?",
          "scale.ban_get_round_5_dk",
          { researcherNote: "D-102. Study-written. Asked after under16_ban_effect. 6 = I don't know." },
        ),
      ],
    },
  ],
  timeEstimates: est(30, 20),
  changelog: "1.0 (D-102): what should happen for under-16s, and how many would get round the ban.",
};

/**
 * A 16+ pupil's own decision on record linkage (D-95). Under 16, linkage is
 * part of taking part (a parent or carer can opt the child out); at 16 or over
 * the young person decides. Asked only of pupils whose date of birth makes
 * them 16 or over on the day, after the identity questions. A "No", or a
 * skipped answer, means the pupil is left out of the linkage list.
 */
export const ybmLinkageChoice: ModuleInput = {
  ...moduleBase,
  instrument: "ybm_linkage_choice",
  name: "YBM record linkage: the 16+ decision",
  construct: "Agreement to record linkage, pupils aged 16 or over",
  forms: [
    {
      language: "en-GB",
      label: "Record linkage decision, 16 or over (D-95)",
      items: [
        single(
          "agree_16",
          "linkage_agree_16",
          "",
          "You are 16 or over, so you decide for yourself: are you happy for your records to be linked with your answers, as described at the start?",
          "scale.linkage_choice",
          {
            lede: { text: "You can change your mind at any time by emailing Dr Sarmad Ali at S.A.Ali1@leeds.ac.uk." },
            displayIf: { op: "age_gte", target: { item: { instrument: "ybm_identity", item: "dob", revision: 1 } }, years: 16 },
            required: "hard",
            researcherNote:
              "D-95. Asked if the date of birth makes the pupil 16 or over on the day of the sitting. 2 = no: leave the pupil out of the linkage list. Required, so a 16+ pupil cannot reach the rest of the survey without deciding; a sitting that ends before it is treated as no.",
          },
        ),
      ],
    },
  ],
  timeEstimates: est(10, 10),
  changelog: "1.0 (D-95): pupils aged 16 or over decide for themselves whether their records are linked.",
};

/**
 * Hearing (D-91): two established self-report questions, asked of everyone in
 * "About you". Self-rated hearing is NHANES's AUQ054; difficulty in background
 * noise is UK Biobank's field 2257, with its "Yes" split by how often.
 */
export const ybmHearing: ModuleInput = {
  ...moduleBase,
  instrument: "ybm_hearing",
  name: "YBM hearing (NHANES AUQ054, UK Biobank 2257)",
  construct: "Self-rated hearing and difficulty hearing speech in background noise",
  forms: [
    {
      language: "en-GB",
      label: "Hearing (NHANES and UK Biobank items, D-91)",
      items: [
        single(
          "hearing",
          "hearing_self",
          "",
          "Which statement best describes your hearing (without a hearing aid or other listening devices)? Would you say your hearing is excellent, good, that you have a little trouble, moderate trouble, a lot of trouble or are you deaf?",
          "scale.hearing_condition",
          { researcherNote: "NHANES AUQ054 (D-91). Asked of everyone. 1 = excellent … 6 = deaf." },
        ),
        single(
          "background_noise",
          "hearing_noise",
          "",
          "Do you find it difficult to follow a conversation if there is background noise (such as TV, radio, children playing)?",
          "scale.hearing_noise",
          { researcherNote: "UK Biobank field 2257 wording (D-91), with 'Yes' split into 'all or most of the time' and 'sometimes'. Asked of everyone. 4 = do not know." },
        ),
      ],
    },
  ],
  timeEstimates: est(25, 20),
  changelog: "1.0 (D-91): self-rated hearing (NHANES AUQ054) and difficulty in background noise (UK Biobank 2257).",
};

// ---------------------------------------------------------------------------

export const ybmScreenAttitudes: ModuleInput = {
  ...moduleBase,
  instrument: "ybm_screen_attitudes",
  name: "YBM screen control and social-media impact",
  construct: "Perceived screen control, dependence and social-media impact",
  forms: [
    {
      language: "en-GB",
      label: "Screen attitudes (typos fixed per D-07; agree-first direction preserved — A-18)",
      items: [
        single("control", "screen_control", "Screen Control_1", "I can control my screen behaviours", "scale.agree_5pt_desc"),
        single("dependent", "screen_dependent", "Screen Control_2", "I feel dependent on screens in order to function effectively in day-to-day life", "scale.agree_5pt_desc"),
        single("addicted", "screen_addicted", "Screen Control_3", "I feel addicted to any screen based activities", "scale.agree_5pt_desc"),
        single(
          "impact_positive",
          "sm_impact_positive",
          "Social media impact _4",
          "The impacts of social media on my mental wellbeing are mostly positive",
          "scale.agree_5pt_desc",
          { researcherNote: "D-07: administered stem read 'my mental welling is mostly positive'. Legacy row code 4." },
        ),
        single(
          "impact_negative",
          "sm_impact_negative",
          "Social media impact _5",
          "The impacts of social media on my mental wellbeing are mostly negative",
          "scale.agree_5pt_desc",
          { researcherNote: "D-07: administered stem read 'my wellbeing in mostly negative'. Legacy row code 5." },
        ),
        single("impact_essential", "sm_impact_essential", "Social media impact _6", "Social media is essential for day-to-day life", "scale.agree_5pt_desc"),
        single("impact_avoid", "sm_impact_avoid", "Social media impact _7", "I avoid some social media", "scale.agree_5pt_desc"),
      ],
    },
  ],
  timeEstimates: est(150, 120),
  changelog: "1.0: encoded from QSF. 'Social media impact' legacy rows were coded 4-7 (A-15).",
};

// ---------------------------------------------------------------------------

const gamingHoursRef = { instrument: "ybm_gaming", item: "hours_week", revision: 1 };
const topGamesRef = { instrument: "ybm_gaming", item: "top_games", revision: 1 };

const gameTimeItem = (n: number): ItemInput => ({
  responseType: "single_choice",
  key: `game_time_${n}`,
  revision: 1,
  variable: `gaming_game_time_${n}`,
  legacyVariable: `other_games_time _${n}`,
  stem: {
    text: `Roughly how many hours do you play {game_${n}} in a typical week?`,
    pipes: { [`game_${n}`]: { kind: "item_text_entry", item: topGamesRef, part: `game_${n}` } },
  },
  scale: "scale.game_hours_5pt",
  scaleVersion: "1.0.0",
  displayIf: { op: "not_empty", target: { item: topGamesRef, part: `game_${n}` } },
});

export const ybmGaming: ModuleInput = {
  ...moduleBase,
  instrument: "ybm_gaming",
  name: "YBM gaming",
  construct: "Gaming time, titles and social play",
  forms: [
    {
      language: "en-GB",
      label: "Gaming (D-03 corrected logic)",
      items: [
        single(
          "hours_week",
          "gaming_hours_week",
          "weekday_games",
          "Roughly how many hours do you play video games in a typical week?",
          "scale.gaming_hours_6pt",
          {
            lede: {
              text: "For example, an hour a day Monday to Friday plus two hours a day at the weekend comes to 9 hours.",
            },
            researcherNote: "Legacy tag 'weekday_games' mismatched content (A-9); canonical name corrected, alias kept. Band gap closed in D-27. Worked example moved to the lede (D-29).",
          },
        ),
        {
          responseType: "form_fields",
          key: "top_games",
          revision: 1,
          variable: "gaming_top_games",
          legacyVariable: "other_games ",
          stem: { text: "Please list up to five games that you currently spend the most time playing." },
          fields: [1, 2, 3, 4, 5].map((n) => ({ key: `game_${n}`, label: `Game ${n}`, maxChars: 80 })),
          // D-03/A-3: administered logic was inverted (shown only to NON-gamers). Corrected:
          displayIf: { op: "not_selected", target: { item: gamingHoursRef }, code: 1 },
        },
        gameTimeItem(1),
        gameTimeItem(2),
        gameTimeItem(3),
        gameTimeItem(4),
        gameTimeItem(5),
        {
          responseType: "slider",
          key: "social_pct",
          revision: 1,
          variable: "gaming_social_pct",
          legacyVariable: "game_time_per_wk_pct_1",
          stem: {
            text: "Roughly what percentage of your gaming time is spent playing with other people (for example, multiplayer or online)?",
          },
          min: 0,
          max: 100,
          // End labels added by the team in the Studio (9.0.0), kept here.
          minLabel: "None of it (0%)",
          maxLabel: "All of it (100%)",
          displayIf: { op: "not_selected", target: { item: gamingHoursRef }, code: 1 },
        },
      ],
    },
  ],
  timeEstimates: est(240, 180),
  changelog:
    "1.0: encoded from QSF. Display logic corrected per D-03 (games list + time + social % now shown to gamers); per-row pipes and NotEmpty conditions reproduced from QSF (A-4 withdrawn).",
};

// ---------------------------------------------------------------------------

export const ybmFutureSelf: ModuleInput = {
  ...moduleBase,
  instrument: "ybm_future_self",
  name: "YBM future self",
  construct: "Open-ended message to future self",
  forms: [
    {
      language: "en-GB",
      label: "Future-self question (plain open-text item per D-15)",
      items: [
        {
          responseType: "text_long",
          key: "message",
          revision: 1,
          variable: "future_self_message",
          legacyVariable: "Future Self",
          stem: {
            text: "And one FINAL question (thank you for bearing with us!): Imagine yourself 10 years from now. If you could leave one sentence for that future version of yourself, what would you say?",
          },
          minChars: 1,
          maxChars: 5000,
          researcherNote: "Relocated out of the BIS-BAS block (A-35). Legacy tag contains a space.",
        },
      ],
    },
  ],
  timeEstimates: est(90, 75),
  changelog: "1.0: encoded from QSF.",
};

// ---------------------------------------------------------------------------

/**
 * Minutes a day on each app the participant has, on one screen — for studies
 * that need a number rather than a band (a social-media break, say). The rows
 * are the apps put in "have" at `ybm_social_media.apps_owned`, so it must be
 * placed after that question. Not part of the YBM composition.
 */
export const ybmAppTime: ModuleInput = {
  ...moduleBase,
  instrument: "ybm_app_time",
  name: "Time on each app",
  construct: "Self-reported daily time on each social-media app used",
  forms: [
    {
      language: "en-GB",
      label: "Time on each app (one grid of the apps the participant has)",
      items: [
        {
          responseType: "time_grid",
          key: "minutes_per_app",
          revision: 1,
          variable: "app_minutes",
          stem: { text: "On a typical day, how much time do you usually spend on each of the following apps?" },
          lede: { text: "You may refer to your phone's Screen Time or Digital Wellbeing summary." },
          rowsFrom: { instrument: "ybm_social_media", item: "apps_owned", revision: 1, group: "have" },
          researcherNote:
            "Stored as app_minutes_<code>, total minutes per app (codes from scale.sm_platforms). Apps not in 'have' are not_presented_branching.",
        },
      ],
    },
  ],
  timeEstimates: est(90, 75),
  changelog: "1.0: new module; a time grid over the apps in ybm_social_media.apps_owned 'have'.",
};

// ---------------------------------------------------------------------------

/**
 * Pattern of use across the day, how often the phone is checked (as the
 * participant thinks), and how they engage with what they see (D-67). Asked
 * to match the phenotype domains: timing and routine, checking frequency,
 * content engagement and attention. Study-written, not a validated measure.
 * Not part of the YBM composition.
 */
const engage = (key: string, variable: string, text: string): ItemInput =>
  single(key, variable, "", text, "scale.never_always_4pt");

export const ybmSmPatterns: ModuleInput = {
  ...moduleBase,
  instrument: "ybm_sm_patterns",
  name: "Social media patterns and attention",
  construct: "When in the day social media is used, perceived phone checking, and attention to content",
  forms: [
    {
      language: "en-GB",
      label: "Patterns and attention (study-written, D-67)",
      items: [
        {
          responseType: "multi_choice",
          key: "times_of_day",
          revision: 1,
          variable: "smp_times_of_day",
          stem: { text: "At what times of day do you usually use social media?" },
          lede: { text: "Choose all that apply." },
          scale: "scale.sm_times_of_day",
          scaleVersion: "1.0.0",
          minSelections: 1,
          researcherNote: "Study-written (D-67). One variable per time of day.",
        },
        single("peak_time", "smp_peak_time", "", "When do you use social media the most?", "scale.sm_times_of_day", {
          researcherNote: "Study-written (D-67). Same codes as smp_times_of_day.",
        }),
        single("session_pattern", "smp_session_pattern", "", "Which best describes how you use social media during a day?", "scale.sm_session_pattern", {
          researcherNote: "Study-written (D-67). Long sessions vs frequent short checks.",
        }),
        single(
          "pickups_estimate",
          "smp_pickups_estimate",
          "",
          "On a typical day, about how many times do you think you pick up or glance at your phone, even without unlocking it?",
          "scale.phone_pickups_estimate",
          {
            researcherNote:
              "Study-written (D-67). Perceived checking. Compare with phone_pickups (ybm_phone_pickups) where that module is asked.",
          },
        ),
        engage("scroll_past", "smp_scroll_past", "I scroll past videos or posts without watching or reading them all the way through."),
        engage("speed_up", "smp_speed_up", "I skip ahead or speed up videos instead of watching them normally."),
        engage("attend", "smp_attend", "When I'm on social media, I'm really paying attention to what I'm watching or reading."),
        engage("multitask", "smp_multitask", "I do other things while I scroll, like homework, TV or talking to people."),
        engage("mindless", "smp_mindless", "I realise I've been scrolling without really taking anything in."),
        engage("unintended_open", "smp_unintended_open", "I open a social media app without really meaning to."),
      ],
    },
  ],
  timeEstimates: est(150, 120),
  changelog: "1.0 (D-67): ten study-written questions on daily pattern, perceived checking and attention to content.",
};

/**
 * The phone's own count of pickups (iPhone Screen Time "Pickups"; Android
 * Digital Wellbeing "Unlocks") for yesterday, to set against the estimate in
 * ybm_sm_patterns (D-67). Only where participants have their phone with them
 * and may look at it — not in school sessions. Not part of the YBM composition.
 */
export const ybmPhonePickups: ModuleInput = {
  ...moduleBase,
  instrument: "ybm_phone_pickups",
  name: "Phone pickups from Screen Time",
  construct: "Device-recorded phone pickups or unlocks yesterday",
  forms: [
    {
      language: "en-GB",
      label: "Pickups read from the phone (study-written, D-67)",
      items: [
        single(
          "available",
          "phone_pickups_available",
          "",
          "Please look at your phone's Screen Time or Digital Wellbeing. Can you see how many times you picked up or unlocked your phone yesterday?",
          "scale.phone_pickups_available",
          {
            lede: {
              text: "On an iPhone: Settings → Screen Time → See All App & Website Activity → Pickups. On Android: Settings → Digital Wellbeing → Unlocks.",
            },
            researcherNote: "Study-written (D-67). The number is asked only for 1 = Yes.",
          },
        ),
        {
          responseType: "numeric",
          key: "count",
          revision: 1,
          variable: "phone_pickups",
          stem: { text: "What number does it show for yesterday?" },
          min: 0,
          max: 2000,
          integerOnly: true,
          unitLabel: "pickups",
          confirmAbove: 500,
          displayIf: { op: "selected", target: { item: { instrument: "ybm_phone_pickups", item: "available", revision: 1 } }, code: 1 },
          researcherNote: "Device-recorded pickups (iPhone) or unlocks (Android) yesterday, as read by the participant (D-67).",
        },
      ],
    },
  ],
  timeEstimates: est(60, 60),
  changelog: "1.0 (D-67): the phone's own pickup or unlock count for yesterday.",
};

// ---------------------------------------------------------------------------

/**
 * Hard things in the hair on the day (D-108): beads, clips and the like sit
 * between the EEG cap and the scalp. Asked straight after the hairstyle
 * pictures. A module of its own, so the published hairstyle question is
 * untouched.
 */
export const ybmHairAccessories: ModuleInput = {
  ...moduleBase,
  instrument: "ybm_hair_accessories",
  name: "YBM beads, clips and other hard accessories in the hair (EEG cap fitting)",
  construct: "Whether hard accessories are worn in the hair on the day of the EEG",
  forms: [
    {
      language: "en-GB",
      label: "Hair accessories (D-108)",
      items: [
        single("accessories", "hair_accessories", "", "Do you have beads, clips or other hard accessories in your hair today?", "scale.yes_no", {
          lede: { text: "For example beads, hair clips, slides or cuffs. This also helps us fit the EEG cap." },
          researcherNote: "Study-written (D-108), for the EEG team. Asked of everyone, after hairstyle_today. 1 = yes, 2 = no.",
        }),
      ],
    },
  ],
  timeEstimates: est(8, 6),
  changelog: "1.0 (D-108): hard accessories in the hair on the day.",
};

// ---------------------------------------------------------------------------

/**
 * Born in Bradford: Age of Wonder's generative AI questions (D-105), so YBM can
 * be set beside Bradford's 2024/25 figures (Yap et al., 2026): how often AI is
 * used to check work, generate ideas and write code (the purposes YBM's list
 * lacks), how much it is trusted, and how often its answers are checked.
 * Asked only of those who use AI chatbots, straight after what they use them
 * for. One tap a screen, each moving on by itself. Age of Wonder asks each
 * purpose as a row under one heading; on the iPad each row becomes the
 * question, heading and row together, and the heading's definition is shown
 * once, above the first.
 */
const aowNote = (n: number, what: string) =>
  `Born in Bradford Age of Wonder 2024/25 item ${n}${what} (D-105). Asked if ai_use = yes. Codes as Age of Wonder.`;

export const ybmAiAgeOfWonder: ModuleInput = {
  ...moduleBase,
  instrument: "ybm_ai_aow",
  name: "YBM generative AI questions from Born in Bradford's Age of Wonder",
  construct: "How often generative AI is used to check work, generate ideas and write code; trust in it; how often its answers are checked",
  forms: [
    {
      language: "en-GB",
      label: "Age of Wonder generative AI items 434, 435, 437, 441, 442 (D-105)",
      items: [
        single("check_work", "ai_aow_check_work", "", "How often do you use generative AI tools (e.g. ChatGPT) to check your work?", "scale.aow_ai_frequency_5", {
          displayIf: usesChatbots,
          lede: {
            text: "Generative artificial intelligence is capable of generating text, images, videos or other data using generative models, often in response to prompts and include popular chatbots such as ChatGPT and Snapchat AI.",
          },
          researcherNote: aowNote(434, ", 'To check my work', under 'How often do you use generative AI tools (e.g. ChatGPT) for the following?'; the heading's definition shown here once"),
        }),
        single("new_ideas", "ai_aow_new_ideas", "", "How often do you use generative AI tools (e.g. ChatGPT) to generate new ideas?", "scale.aow_ai_frequency_5", {
          displayIf: usesChatbots,
          researcherNote: aowNote(435, ", 'To generate new ideas'"),
        }),
        single("write_code", "ai_aow_write_code", "", "How often do you use generative AI tools (e.g. ChatGPT) to write code?", "scale.aow_ai_frequency_5", {
          displayIf: usesChatbots,
          researcherNote: aowNote(437, ", 'To write code'"),
        }),
        single("trust", "ai_aow_trust", "", "How much do you trust generative AI (e.g. ChatGPT)?", "scale.aow_ai_trust_5", {
          displayIf: usesChatbots,
          researcherNote: aowNote(441, ", word for word"),
        }),
        single("verify", "ai_aow_verify", "", "When using generative AI (e.g. ChatGPT), how often do you verify the answers it provides you?", "scale.aow_ai_verify_5", {
          displayIf: usesChatbots,
          researcherNote: aowNote(442, ", word for word"),
        }),
      ],
    },
  ],
  timeEstimates: est(30, 25),
  changelog: "1.0 (D-105): Age of Wonder 2024/25 items 434, 435, 437, 441 and 442, for AI chatbot users.",
};

// ---------------------------------------------------------------------------

/**
 * ADHD and other neurodevelopmental conditions (D-104), for the social media
 * break study: the team's two questions, as they wrote them, and whether ADHD
 * medication is prescribed and was taken before the session, so its effect on
 * the lab tasks can be allowed for. Special-category health data: every
 * question can be declined, and none is required.
 */
const ndRef = (item: string) => ({ instrument: "ybm_neurodevelopment", item, revision: 1 });
const anyOf = (item: string, codes: number[]) => ({
  op: "any" as const,
  args: codes.map((code) => ({ op: "selected" as const, target: { item: ndRef(item) }, code })),
});

export const ybmNeurodevelopment: ModuleInput = {
  ...moduleBase,
  instrument: "ybm_neurodevelopment",
  name: "ADHD and other neurodevelopmental conditions, and ADHD medication",
  construct: "Self-reported ADHD and other neurodevelopmental conditions (diagnosed, self-identified or awaiting assessment), and ADHD medication on the day",
  forms: [
    {
      language: "en-GB",
      label: "Neurodevelopmental conditions (D-104)",
      items: [
        single("adhd", "nd_adhd", "", "Do you have ADHD?", "scale.condition_status_5", {
          required: "soft",
          researcherNote: "D-104. The break study team's question, word for word. Special-category health data. 5 = prefer not to say.",
        }),
        single("adhd_medication", "nd_adhd_medication", "", "Are you currently prescribed medication for ADHD?", "scale.yes_no_decline", {
          required: "soft",
          displayIf: anyOf("adhd", [1, 2, 3]),
          lede: {
            text: "For example, methylphenidate (such as Ritalin, Concerta or Medikinet), lisdexamfetamine (Elvanse), dexamfetamine, atomoxetine or guanfacine.",
          },
          researcherNote: "D-104. Asked when nd_adhd is 1-3. So ADHD medication can be allowed for (the team asked for it). 3 = prefer not to say.",
        }),
        single("adhd_medication_today", "nd_adhd_medication_today", "", "Have you taken your ADHD medication today, before this session?", "scale.yes_no_decline", {
          required: "soft",
          displayIf: { op: "selected", target: { item: ndRef("adhd_medication") }, code: 1 },
          lede: { text: "Some of the tasks can be affected by it, so it helps us to know." },
          researcherNote: "D-104. Asked when nd_adhd_medication = 1. Whether the lab session was on or off medication. 3 = prefer not to say.",
        }),
        single(
          "other_condition",
          "nd_other_condition",
          "",
          "Do you have any other neurodevelopmental condition, other than ADHD (e.g. autism, dyslexia, dyspraxia)?",
          "scale.condition_status_5",
          { required: "soft", researcherNote: "D-104. The break study team's question, word for word. 5 = prefer not to say." },
        ),
        {
          responseType: "text_short",
          key: "other_condition_which",
          revision: 1,
          variable: "nd_other_condition_which",
          required: "optional",
          displayIf: anyOf("other_condition", [1, 2]),
          stem: { text: "If you're happy to, please say which:" },
          maxChars: 200,
          researcherNote: "D-104. Free text, asked when nd_other_condition is 1 or 2 ('if Yes'), and optional.",
        },
      ],
    },
  ],
  timeEstimates: est(40, 30),
  changelog: "1.0 (D-104): ADHD and other neurodevelopmental conditions, and ADHD medication on the day, for the break study.",
};

export const allModules: ModuleInput[] = attachProvenance([
  ybmIntroConsent,
  ybmIdentity,
  ybmDemographics,
  ybmEegPractical,
  ybmSleepPriorities,
  ybmSmartphone,
  ybmSocialMedia,
  ybmAiUse,
  ybmScreenAttitudes,
  ybmGaming,
  ybmFutureSelf,
  ybmAppTime,
  ybmSmPatterns,
  ybmPhonePickups,
  ybmAiViews,
  ybmAiChatbots,
  ybmAiTools,
  ybmAiUses,
  ybmAiOutlook,
  ybmOnlineLife,
  ybmHearing,
  ybmHairstyle,
  ybmUnder16Ban,
  ybmUnder16BanViews,
  ybmLinkageChoice,
  ybmNeurodevelopment,
  ybmAiAgeOfWonder,
  ybmHairAccessories,
]);
