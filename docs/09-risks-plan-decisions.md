# MySelf — Risks, Staged Plan, Prototype, Decisions Required

## 1. Principal risks and mitigations

| Domain | Risk | Mitigation |
|---|---|---|
| Platform | iPadOS evicts PWA storage / quota surprises | Home-Screen install mandatory; `persist()`; lean bundles; sync ritual + unsynced banners; encrypted backup export; Capacitor wrapper as pre-abstracted fallback; **physical-iPad pilot before any real collection** |
| Platform | No background sync on iOS | Foreground sync on launch/connectivity/manual; researcher end-of-day procedure; never claim background behaviour |
| Data integrity | Loss between collection and sync | Append-only events, transactional writes, checksums, server-ack-before-purge, quarantine instead of merge/discard, backup export |
| Psychometric | Deviations already present in YBM (SDQ anchors/wording mix, KSS typo, EHI anchors, 0–10 ladders) contaminating future waves | As-administered forms preserved as explicit versions; canonical forms only adopted by researcher decision; MAJOR-version rule for any participant-visible change |
| Psychometric | Presentation change (matrix → stepped) altering measurement properties | Per-form fidelity flag forces grid where required; A/B comparability check in an early wave recommended before committing |
| Licensing | SDQ electronic administration unauthorised (**verified risk — youthinmind requires authorisation/fees**); SWEMWBS unregistered; STAI-5 status unclear; doomscrolling items unattributed; hair-chart image rights | Licence-status gate blocks publishing; contact youthinmind + Warwick registration + Mind Garden query before the YBM release is frozen |
| Ethics/safeguarding | Narrative disclosures (and RCADS item 18) without a defined route; risk of implying real-time monitoring | Tiered safeguarding config per protocol, ethics-approved wording, review-queue SLAs, explicit non-real-time disclosure to participants |
| Privacy | Identifiers beside responses (status quo) | Identity/research schema separation, team-issued codes, DoB removal (decision pending), PII-free exports by default, audited linkage service |
| LLM | Provider drift/retention/regional processing; prompt injection via participant text | Frozen model configs with provider-reported snapshot capture; retention/training flags recorded; minimisation; prompt-injection hardening (participant text always in data role, never system); provider-independent adapter keeps exit path |
| Delivery | Scope explosion (this brief is a multi-year platform) | Strict MVP vertical slice; deferred list; regression fixture keeps the core honest while features accrete |
| Ops | University-team maintainability | Boring, well-documented stack; Docker Compose dev; no exotic infra; runbooks for device loss/study closure/archiving |

## 2. Staged implementation plan (each phase gated by acceptance criteria)

**Phase 0 — Sources & decisions (blocked on inputs)**
Receive micro-narrative ZIP + QSF + ladder/hair images; researcher decisions on A-1…A-5, A-26/A-27, licensing contacts initiated; agree MVP protocol config.
*Accept:* decisions.yaml populated; unsupported-construct report empty or dispositioned; licences requested.

**Phase 1 — Definition layer & library (≈2–3 wks of focused work)**
`packages/schema` (all JSON Schemas), `packages/engine` core (state machine, logic AST, piping, validation), library encoding of YBM (all instruments incl. as-administered forms, modules, scales, scoring definitions), release manifest + hashing, publish gate CLI.
*Accept:* YBM composition validates; manifest hash reproducible; engine replays scripted fixtures headlessly with correct branching/codes; scoring matches hand-worked examples; unit coverage on engine ≥ 90 %.

**Phase 2 — Participant PWA offline (≈3–4 wks)**
Renderer for all YBM response types; autosave events; IndexedDB encrypted store; service worker + bundle provisioning + verification; session lifecycle + handover; status indicators; accessibility baseline; multi-session per device.
*Accept:* full YBM completion in airplane mode on a physical iPad incl. force-quit/restart recovery; axe-core clean; every brief §"Testing" offline case demonstrated on-device or explicitly documented as manual-protocol item.

**Phase 3 — Sync, Studio minimal, publish flow (≈2–3 wks)**
API + Postgres schemas; device enrolment; idempotent batch sync + acks + quarantine; Studio: library browser, composer, validation UI, publish + URL/QR, device provisioning, session monitor; auth + roles; audit log.
*Accept:* interrupted-sync/resume and duplicate-upload tests pass; two-device same-session quarantine works; publish produces immutable release reproducible from manifest; roles enforced in tests.

**Phase 4 — Exports & migration deliverables (≈1–2 wks)**
Long/wide/legacy exporters, codebook/dictionary generators, crosswalk, scoring syntax emitters, export audit; regression fixture finalised in CI.
*Accept:* fixture exports byte-stable; legacy round-trip identity test passes; export bundle reconstructs "what each participant saw" in a documented walkthrough.

**Phase 5 — Micro-narrative module (≈2–3 wks, after codebase audit)**
Protocol/prompt/model-config objects + composer integration; staged records; server LLM gateway + adapters + mock; queued offline generation; confirm/correct UI; safeguarding flags; full narrative test matrix.
*Accept:* `np.future_self@1.0` runs end-to-end online, offline-queued, and model-down; provenance rows complete per brief field list; original narrative provably immutable under reprocessing; researcher edits protocol config without code change → new version → new release required.

**Phase 6 — Hardening & iPad acceptance (≈1–2 wks)**
Physical-device protocol (install online → airplane-mode relaunch → full offline survey → force-quit recovery → device restart → consecutive participants → reconnect sync → interrupted sync → duplicate prevention → low storage → offline config-update attempt → version change between sessions → narrative queue resume → handover → backup export/restore), performance passes, dashboard flags v1, docs.
*Accept:* signed-off manual protocol on ≥2 physical iPads (one older model); all automated suites green; pilot-readiness review.

## 3. Smallest useful prototype (recommendation)

One iPad, one researcher, one afternoon: publish `ybm-nd2026-standard r1.0.0-rc` (with `np.future_self` in `continue_without_model` mode) → provision iPad in Studio device mode → airplane mode → three consecutive synthetic participants complete the full survey incl. narrative capture → reconnect → sync → export bundle → verify crosswalk + codebook + manifest + narrative provenance. This exercises every architectural risk (offline storage, handover, idempotent sync, immutable release, exports, narrative fallback) with the real survey — not a demo questionnaire.

## 4. Decisions that genuinely require your input before coding

> **✅ RESOLVED 2026-08-02.** All decisions were answered by the principal researcher and are recorded with dispositions in [`migration/decisions.yaml`](../migration/decisions.yaml) (D-01…D-15). Headlines: all five confirmed content/logic errors fixed in r1; RCADS/SDQ become soft-required honouring "you can skip it"; consent stays forced (off-platform decline handling); **canonical validated forms adopted in r1** (documented break; SDQ still licence-gated); identifier collection unchanged in-flow but stored via the separated identity schema; cloud hosting; **non-MDM team-controlled iPads** (app-layer encryption promoted to primary control); OpenAI adapter first behind the provider-independent gateway; **the full micro-narrative protocol is the MVP's narrative module** (no separate future_self protocol). Outstanding inputs (non-blocking for Phase 1): safeguarding protocol document, cloud account/IdP details, licence outcomes.
>
> The original question list is preserved below for provenance.

1. **Anomaly decisions:** A-1 (Abstaining_SM wording), A-2 (Twitch condition — confirmed live error), A-3 (inverted gaming logic — confirmed live error), A-5 (consent decline path), A-34 (bespoke typo fixes), **A-43** (age dropdowns missing "5"), **A-44** (RCADS/SDQ forced-response contradicts "you can skip it" — recommended: soft-required + explicit decline in r1, documented as an approved departure) — fix-in-r1 vs preserve, each recorded in `migration/decisions.yaml`.
2. **Identifier redesign approval** (A-26/A-27): drop names/DoB from the participant flow in favour of team-issued codes + identity-service capture? (Recommended.)
3. **Licensing:** confirm/initiate youthinmind authorisation (SDQ — blocking), Warwick SWEMWBS registration, STAI-5 position, doomscrolling-items source, hair-type chart image rights; **plus** contact the micro-narratives authors (petr.slovak@kcl.ac.uk) to confirm the reimplementation-with-citation plan for the narrative module (academic/non-commercial licence with community commitments — see docs/08 §8). Who owns these conversations?
4. **Comparability stance for r1:** administer the as-administered forms verbatim (typos included) for continuity with the current wave, or adopt corrected canonical forms now and accept a documented break? (Recommended: verbatim `-ybm-asadmin` forms in r1 alongside canonical forms in the library, switch by explicit decision at the next natural wave boundary.)
5. **Deployment target & IdP:** university VM vs cloud; which OIDC provider (Leeds Azure Entra?); NHS-adjacent requirements now or later?
6. **Safeguarding routes:** named reviewers, review cadence, escalation wording for RCADS-18 and narrative flags (needs ethics alignment; PSCETHS-1449 scope check).
7. **Managed-iPad posture:** are collection iPads MDM-managed with passcodes (assumed yes — required for the at-rest security story)?
8. **LLM provider + data-processing terms** for the first narrative study (provider, region, retention, training-use opt-out) consistent with consent and ethics. Note: the existing app is OpenAI-only; MySelf's gateway is provider-independent, so this is a study-level choice, not an architectural one.
9. **Second seed protocol scope:** should the MVP include the full `np.micro_narrative` protocol (collect→extract→three personas→select→rate→adapt, ported from the CHI 2025 app) alongside `np.future_self`, or is `np.future_self` alone sufficient for the vertical slice? (Recommended: specify both, implement `np.future_self` first, port the full protocol in Phase 5 as its acceptance test.)

## 5. Decisions taken since

### MyStory on any participant's iPad, under daily limits (2026-10-06, D-55)

**Decision (the research team's).** Any participant's iPad may use the model
for MyStory, with a daily cap. This reverses a documented security decision:
until now the relay, `transcribe` and `saveNarrative` refused the credential an
iPad issues itself (`Authorization: Device <installId>.<secret>`), which may
file a sitting but was never to buy a model call (`AuthOptions` in
`apps/functions/src/relay.ts`). The reason still holds — anyone with the survey
URL can register any number of new installations, because the first writer of
an installation id wins — so the reversal is bounded rather than open.

**Why it had to change.** No participant's iPad could run MyStory at all. Devices
are no longer enrolled (self-registration replaced it), a Home-Screen app cannot
sign in with a popup (docs/14 §4), and a tester link is for pilots. The survey
build did not even know where the module was: `MYSELF_MYSTORY_URL` was never set
in `pages.yml`, so a MyStory position said "not available on this device".

**How a participant's call is authenticated, end to end.**
1. The survey reads its device credential (`syncTarget()`, the one `saveSitting`
   already accepts) and sends it to the module by `postMessage`, **addressed to
   the module's origin**, in the same message as the protocol, each time the
   module says it is ready. **Never in the iframe URL.**
2. The module believes it only from the page that framed it, and only when that
   page's origin is one it trusts: its own (the survey and the module share
   `faisalmushtaq.github.io`) or one baked in at build time
   (`MYSELF_MYSTORY_HOST_ORIGINS`). It keeps it **in memory only**: never in
   storage, the URL, a record or a log. With it, the module does not ask anyone
   to sign in.
3. The module sends it as `Authorization: Device …` to the relay (through
   `RelayAdapter`), `transcribe` and `saveNarrative`. Each verifies it exactly as
   `saveSitting` does: first writer wins, and a device stopped by an owner
   (runbook §8) is refused.
4. A device runs only what a release froze. Its call must name the sitting's
   release hash, and the relay runs exactly the config that release froze
   (`configForCall`). Without a hash it is refused, so a device can never pick a
   shipped protocol's draft config or any other.
5. Then the two limits below, then the provider.

**Two limits, both needed.** Counted together in one Firestore transaction,
just before the provider is called, and counting only calls let through.

| Limit | Setting | Default |
|---|---|---|
| Model calls one iPad may make in a day | `MYSELF_RELAY_DEVICE_DAILY_LIMIT` | 120 |
| Model calls all iPads together may make in a day | `MYSELF_RELAY_DEVICES_DAILY_LIMIT` | 2,000 |

- A per-device limit alone bounds nothing, because a new installation is free.
  The study-wide ceiling is what bounds the day's spend.
- Days are UTC days. The counts are in `studies/{study}/audit_relayDevices`
  (`{day}` for the study, `{day}_{installId}` per iPad), beside refusals.
- **A transcription counts as one call** against both. It spends OpenAI money
  like a model call, and one counter is easier to reason about than two. The
  existing per-caller counter already treats them alike.
- **Why 120.** One conversation of the full protocols (`np.phone_wellbeing`,
  `np.micro_narrative_full`) makes one interviewer call to open and one per
  answer until the interview is done or hits its turn limit (14 and 12),
  usually 5–8; one extraction; three retellings; and one per revision asked
  for. Typed, that is usually 10–13 calls, and about 20 at the turn limit with
  two revisions. Speaking adds a transcription per recorded answer, up to about
  14 more, and a retried call counts again. So the heaviest conversation is
  about 40 calls and a typical one 12–15: 120 is three of the heaviest, or eight
  to ten typical ones, per iPad per day. An iPad that will carry more MyStory
  conversations than that in a day needs the limit raised (runbook §10).
- **Why 2,000.** About 150 typical conversations a day — more than a day of
  fielding at this study's size. At 1–3p a journey (docs/13 §6), a full day is
  a few pounds.

**When a limit is reached** the relay answers 429, `rate_limit`, not retryable
now, with `limit: "device"`, `"study"` or `"off"`, a message written for the
participant ("…It will be available again tomorrow."), and a `Retry-After` to
the next UTC midnight. The module shows it and tells the survey, which offers
the way past at once. Nothing already answered is affected; the sitting can
always be finished without MyStory.

**Switching it off without a code change.** Set either limit to `0`. Every
device call is then refused with a message saying MyStory is switched off;
researchers and tester links are unaffected. A value that is not a whole number
of zero or more also reads as `0`: a typo fails closed, not open. The settings
reach the functions as repository variables at deploy (runbook §10).

**`saveNarrative`** accepts the device credential too. A run is bound to
whoever first stored it: a run stored under one caller is never replaced by
another (the sittings' first-writer rule). A device cannot attach a run to a
sitting another device filed, and its run must name its release. It is stored
as `provenance: "study"`.

**The module's copy on the iPad.** The module keeps the run in progress on the
device so a reload does not lose it. Inside the survey it now restores only the
run of the sitting it was opened for, and drops any other. Before, the next
child on a shared iPad would have been shown the last child's abandoned
conversation the moment the module could run (docs/14 §7).

**Unchanged.** Researchers, devices enrolled with a `device` claim and tester
links keep their limits (600 calls a day per caller; a link's own cap) and their
config rules. A Firebase anonymous token still cannot buy a call. A Studio
preview never runs the module.

**What it costs at worst, said plainly.** The ceiling bounds the number of
calls, not their size. Each call is bounded by the relay's request shape and the
release's frozen output ceiling, but a crafted call can fill the model's context
window and cost tens of pence. A counted call is one request to the relay, which
may try the provider up to the release's `maxAttempts` (3) times when it times
out. So the worst day under the default ceiling is in
the hundreds of pounds, not unbounded. **The last line is the provider's**: set
a monthly budget limit and alerts on the OpenAI project before fielding.

**Not settled by this.** A safeguarding flag still reaches nobody (docs/14 §4),
and App Check is still the control for a URL that circulates too far (runbook
§2). Both come before MyStory is fielded with participants.

### Participant links and study spaces (2026-10-06, D-56)

**What was asked (the research team's words).** "Can we now also make it so
that this page allows us to create live links to different versions of the
study? Eg I want to run a standalone study on participants perspectives of the
future? Or perhaps I want links for different stages of the MyPhone MyBrain
study? Is there a way to divorce all of that? Or do we create separate projects
for each case?"

**Decision.** No separate Firebase projects. Two things inside the one project:

1. **One live participant link per Studio survey.** Every survey with a live
   version has a link, shown in the Studio with a copy button and a QR code:

   `https://faisalmushtaq.github.io/MySelf/?study=<studyId>&survey=<surveyId>`

   An iPad opened on it checks the survey is published, downloads and verifies
   it, and remembers the choice, so it stays on that survey offline and after a
   reload. Stages of MyPhone MyBrain are surveys in the `ybm` study, each with
   its own link.
2. **Study spaces.** A standalone study (participants' perspectives of the
   future) is a study space: `studies/{studyId}`, beside `ybm`, with its own
   Studio access list, surveys, devices, sittings, narratives and audit. Only a
   project owner creates one; the creator becomes its Studio admin.

**Why not separate projects.** A project each would mean a Firebase project,
service accounts, an OpenAI secret, a deploy, a Pages build and a set of
repository variables per study, all kept in step by hand, and a dashboard that
signs in to each. Everything was already filed under `studies/{study}/…`;
what tied it to one study was a build constant. Making the study a validated
part of each request costs far less and keeps one deploy, one set of rules
and one set of tests.

**What stays exactly as it is.** Every existing path, document, link and iPad.
`ybm` is registered implicitly: it needs no registry document, and nothing is
migrated. An iPad that has never been given a link runs
`ybm` / `ybm_nd2026_standard` as before, with its built-in fallback. The bare
survey URL gives no instruction: an iPad keeps whatever survey it is on, which
for every iPad today is the default. (It cannot mean "go back to the default":
a Home-Screen app always opens at the bare URL, so it would undo every choice.)

**The rules the design keeps** (docs/16 §11 has the detail, and is the
contract the companion dashboard is built from):

- **The URL is never trusted.** Ids are lower-case slugs checked against a
  strict pattern; an unknown or closed study, or a survey with no live
  version, is refused with a plain message; a downloaded release is verified
  (hash, schema, engine, survey and study) before it is used. A link holds no
  identifying data.
- **A survey other than the default has no built-in fallback.** It must be
  loaded online once; then it is cached and runs offline. The start screen
  says so plainly if it cannot be loaded.
- **A sitting finishes on the survey and version it started**, and is filed
  into the study it started in, whatever the iPad has been switched to since.
- **Separation is enforced by the rules and the functions**, not the UI. A
  Studio member of study A reads nothing of study B. Every function that takes
  a study checks it against the registry, and checks the caller against that
  study's list. Reading sittings stays with the project-wide `owner`,
  `researcher` and `analyst` claims, as before (a per-study reader is for the
  team to decide; docs/16 §11.11).
- **Closing a study** stops new devices, new sittings started on an iPad that
  can see it is closed, and MyStory's model calls. It never refuses a sitting
  from an iPad the study already knows, so nothing collected is lost. A study
  is never deleted.
- **MyStory knows its study.** The survey tells the module which study the
  sitting belongs to (beside the release hash, in the frame's address; the
  credential still travels only by message, D-55). The relay, `transcribe`
  and `saveNarrative` register and verify the iPad, resolve the release and
  count the limits in that study.
- **Device limits are per study.** 120 calls per iPad per day, counted per
  study registration, and the 2,000-call daily ceiling **per study**, so a link
  circulating in one study cannot close MyStory in another. The worst day is
  therefore the ceiling times the number of open studies with MyStory live,
  which only an owner can add to; the OpenAI budget limit (D-55) remains the
  last line.

### The item library, and copying between studies (2026-10-06, D-57)

**What was asked (the research team's words).** "We should be able to copy
across for different versions. We should be able to pick and drop in different
items from different surveys — making this modular with library of items etc."

**What the team chose.**

1. **A library with three shelves:** every question and block from any
   published version of any survey, in every study space; the validated
   questionnaires (SDQ, RCADS, SWEMWBS…); and modules researchers save by name,
   with a description, tags and versions, for the whole team to reuse.
2. **Copies, with an update notice.** A survey keeps its own copy of whatever
   it took and remembers where it came from. When a saved module gains a
   newer version, the Studio says so on the block and offers to update; nothing
   changes in a survey until somebody chooses to.
3. **A copied question keeps its question ID and variable name**, so the same
   question in two surveys exports to the same column. The Studio renames a
   copy only when the name is already taken there, and says so.

And surveys can now be copied from a published version **in any study space**,
not only the study they are created in.

**How it stays safe** (docs/16 §12 has the design):

- **Adding a piece is an ordinary draft edit**, validated as any other and
  published through the same gate. The release format, the participant app
  and the dashboard's data contract do not change.
- **The licence locks still hold.** A validated questionnaire can be added only
  whole and unchanged. At publish the server accepts it only if it matches,
  exactly, the instrument library or a release the draft names as its source,
  read from that study's store and verified against its hash. Naming a release
  proves nothing by itself.
- **Consent and identity modules** can be copied only with a recorded reason,
  because their wording is approved per study.
- **Provenance** (what was copied, from where, and every rename) is kept in the
  draft, on each published version, and in the provenance export.
- **Saved modules** are project-wide, written only by functions that check
  them, versioned immutably, and never deleted; retiring one takes it off the
  shelf without touching surveys that use it.
- **Browsing** other studies' published surveys is for the project's Studio
  members only; no draft, sitting, narrative or access list of another study
  is read.

Decisions for the team to confirm are in docs/16 §12.10.

### Languages: understanding and speaking, and getting them into the live survey (2026-10-09, D-58)

**What was asked (the research team's words).** "We need that question on
bilingualism in the survey. Find a nice place to put it and some follow on
question — we want to know if they understand and if they fluently speak that
language because I reckon many will have receptive language for Urdu but not
expressive."

**Decision.**

1. **Where.** In "About you", in the demographics block, straight after the
   ethnicity question and before gender: the questions about background sit
   together, early, and the language list follows the ethnic origin the
   participant has just given. This is where D-53 put them.
2. **What is asked.** Unchanged from D-53 up to the list: whether English was
   the first language learned (yes / no / at the same time as another), whether
   they speak or understand any other language, and which (West Yorkshire
   Census order, Urdu first; "another language" named). Then, **for each
   language ticked, two questions side by side**:
   - "How well do you understand Urdu when someone speaks it?"
   - "How well can you speak Urdu?" ("Think about having a conversation in
     it, not just understanding it.")

   Both on **one five-point scale**: very well, well, not very well, only a few
   words, not at all (`scale.language_ability_5`, 1–5). The same scale for
   both is what makes receptive and expressive use comparable: a child who
   understands Urdu very well and speaks only a few words is
   `understand_urdu = 1`, `speak_urdu = 4`. British Sign Language asks about
   understanding it "when someone signs it" and how well they can sign.
   Variables: `understand_<language>` and `speak_<language>` for each of the
   fourteen languages, and `understand_other_language` /
   `speak_other_language` for the one named.
   The D-53 four-point "how well do you understand" scale is replaced; it was
   never fielded, so nothing collected changes meaning.
3. **How it reaches the live survey.** The survey participants run is now
   published from MySelf Studio (9.0.0, 2026-10-06), which does not yet have
   the language questions; the repository's r9.0.0 candidate, which did, was
   never fielded. So the questions go into the Studio's library as a saved
   module, "Languages: understanding and speaking"
   (`languages_understand_speak`), put there by the "Studio library" workflow
   through the same server code as the Studio's own "Save to library". A
   researcher adds it in the Studio — Library → Saved modules → add after the
   ethnicity question — and publishes. Its questions join the demographics
   block with their own IDs and variables. Studio asks for a MAJOR version,
   because required questions are added.

The repository's r9.0.0 candidate is re-cut with the same change so the
library and the candidate agree; it remains a candidate.

**Addendum, same day (D-58): consent, and the live survey catching up.**
The team found the live survey still titled "Citizen Neuroscience", with
consent that does not move on by itself and questions emailed to m.faizah@.
These were fixed in the repository by D-53, but the live survey is the
Studio's 9.0.0 — r8.0.0 plus one edit made in the Studio (end labels on the
gaming slider) — and D-53 was never published. Decided:

1. **Linkage with health and education records is a condition of taking part**
   (the team's choice). It is a seventh consent statement every participant
   ticks — "…shared securely with Connected Yorkshire so that my answers can
   be linked with my health records (such as GP and hospital visits) and
   education records (such as attendance and exam results)…" — with the
   Connected Yorkshire explanation above the statements. The separate optional
   Yes/No question drafted in D-53 is removed (never fielded), and the
   "kept separately" statement and the privacy text say how the identifiers
   are used. **This changes consent wording approved under PSCETHS-1449: the
   team must confirm the amendment covers it before fielding.**
2. The "Citizen Neuroscience" subtitle is dropped; the contact is
   brainpop@leeds.ac.uk; consent moves on once every statement is ticked.
3. The team's Studio edit (the slider end labels) is written into the library.
4. **The live survey is brought up to the repository's version** by the
   "Studio: publish the repository's survey" workflow, as 11.0.0 (10.0.0
   having been published from the Studio meanwhile), (`apps/functions/studio-adopt.mjs`),
   through the Studio's own publish, with the reasons for opening the consent
   and identity modules recorded. It refuses if the Studio draft has
   unpublished edits; a refused publish restores the draft. A Studio publish
   may now pin a file exactly as a repository candidate does (the street list,
   D-53), since those files are built and hashed in the repository.
5. **Mandarin and Cantonese are separate options** in the language list,
   since one "Chinese" option cannot say which is meant. The team had already
   published 10.0.0 from the Studio with the languages module, so its codes
   are kept exactly: "Chinese (Mandarin or Cantonese)" (5) is retired and
   never reused, Mandarin is 16 and Cantonese 17, "Another language" stays 15.
   `understand_chinese` / `speak_chinese` stop being asked and stay reserved.
6. **The start screen shows the survey's version** under "MySelf" instead of
   the "MyThoughts" line.

### AI chatbot use (2026-10-10, D-59)

**Asked.** "If we were to add a question or two on their use of AI what
should we ask?" — then "Yep add them in."

**Decision.** A small module, `ybm_ai_use`, at the end of "Phones and social
media", so everyone is asked (not only social-media users):

1. "How often do you use AI chatbots or assistants?" (products named: ChatGPT,
   Snapchat's My AI, Gemini, Copilot, Character.AI) — never, less than once a
   week, a few times a week, once a day, several times a day (`ai_use_frequency`).
2. If used: "What do you use them for?" (tick all) — schoolwork; looking things
   up; creative things; fun; advice about problems; **talking about feelings
   or when upset**; **chatting as a friend or for company**; something else,
   described (`ai_use_purpose`, `ai_use_purpose_other`). Emotional and
   companion use are kept apart from practical use and from advice.
3. If used: "After using AI chatbots, how do you usually feel?" — better,
   about the same, worse, it depends (`ai_use_feeling`).

Study-written: there is no short validated measure of adolescents' AI use.
Using AI to talk about feelings is not a risk flag by itself and nothing treats
it as one; the team may wish to mention the new questions in the ethics
amendment alongside D-58. Published as 12.0.0 from the Studio, and saved in the
Studio library as "AI chatbot use".

### A permanent record of every published version (2026-10-13, D-60)

**Asked.** "Every time a new version is published a PDF and JSON file are
saved as an export so we always have a record? Or some other way too that
would allow us to track."

**Decision.** The "Survey archive" workflow keeps every published version of
every survey in every study space:

- on the **`survey-archive` branch** of this repository, one folder per version
  (`<study>/<survey>/<version>/`): `manifest.json` (the release exactly as
  fielded, verified against its hash), `questionnaire.pdf` and `.html` (every
  section, question, variable, option code and display condition in words,
  with the version, hash, publisher, date, release note and changes on the
  first page), `version.json` (the Studio's version record) and `CHANGES.md`;
  `README.md` lists every version with links. Git history shows when each
  arrived.
- a **GitHub Release per version** (tag `<study>-<survey>-v<version>`) with the
  PDF and JSON attached and the changes as its notes: one page to scroll the
  survey's history.

It runs daily (05:47 UTC), straight after the "Studio: publish the repository's
survey" workflow, and by hand; a version published with the Studio's button
is archived by the next daily run, or at once by running it by hand.
Read-only on Firebase; an archived version is never rewritten. The renderer is
`packages/studio/src/questionnaire.ts`; the job is `apps/functions/survey-archive.mjs`.

### Consent wording is the team's to edit; the MacArthur ladders are open (2026-10-14, D-61)

**Asked.** "You seem to think we need ethics approval for any update in
wording but that's not the case. Also SES scale is openly available — 'the
MacArthur Scale of Subjective Social Status is openly available and free to
use for non-commercial research and clinical purposes.' I want to make wording
changes to the SES."

**Decision.**

1. **Consent.** The introduction and consent module (`ybm_intro_consent`) is no
   longer protected in the Studio. Its wording is edited like any study module,
   with no unlock and no reason to record, and it can be saved to the library.
   Two rules stay, neither about wording: nothing may be asked before the
   consent (`keepConsentFirst`, now applied whether or not anything is
   unlocked), and a survey that asked for consent can't be published without it
   (validation `consent.removed`). Whether a change needs an ethics amendment
   is the team's judgement, not the Studio's.
2. **Identity.** `ybm_identity` stays protected: the reason is participant
   linkage (and keeping names and dates of birth out of the research data), not
   ethics. Unlocking it still asks for a sentence on why linkage is unaffected.
3. **MacArthur SSS-Y.** The library records it as `open`, wording may be
   modified, with the team's statement as the evidence. It had been recorded
   as "permission held, may not be modified".
4. **How a corrected licence reaches the live survey.** A licence is decided
   by the repository's instrument library, never by a draft: an editor still
   can't unlock the SDQ by editing its copy's licence. When the library marks an
   instrument modifiable, published versions and other releases holding the
   old locked licence no longer hold it locked (`openInLibrary` in
   `packages/studio/src/locked.ts`). The Studio offers **Use the library's
   licence** on the block; that copies the library's licence onto the draft
   (`adoptLibraryLicence`), after which its wording can be edited and published
   as usual. Changing the wording of a validated measure means its scores are
   no longer directly comparable with published norms; the team owns that call.

Survey-side change: the Studio's rules and the library's licence record only.
Nothing participants see changes until the team edits and publishes. The
repository candidate (`releases/candidates/…r9.0.0`) is re-cut with D-61 for
the MacArthur licence.

### Pre-launch content fixes (2026-10-17, D-62)

**Asked.** "Do a fully rigorous test of the whole system … we are almost ready
for prime time." A content review of every screen of the live 12.0.0 found
statements that were untrue or contradicted each other, and missing support
signposting. The team chose the withdrawal window (48 hours, matching the date
shown) and the time to state ("about 20 minutes"; the review's own estimate for
a typical path is 30–40 minutes, which the team may want to check against a
timed sitting).

**Changed (repository candidate, for the next published version):**
- Intro: names, date of birth and address are no longer said to be seen "only
  by the research team"; the intro says they go to Connected Yorkshire to link
  with health and education records. The time is "about 20 minutes" and
  "finish quickly" is gone. The privacy panel says the same (who sees what,
  the address, a 48-hour withdrawal).
- Consent: the withdrawal statement says 48 hours, by the date shown (two
  days, as the date already was), and names the team's email instead of an
  unnamed "primary researcher". British spelling, a hyphen and full stops.
- "Why your answers matter" no longer promises every answer can be left blank.
- Mental-health medication can be declined ("Prefer not to say").
- The finish screen signposts support: Childline, Shout, Samaritans, Papyrus,
  NHS 111 and 999 (docs/04 P5, A-29).
- RCADS: item 17 back to its canonical wording (revision 2); the instructions
  no longer promise "completely confidential", say to tell the team if a
  question upsets them, and read "happens".
- Handedness: the score is fed back only when all four questions were
  answered; the instructions fit the questions.
- Wording: the name and gender questions are questions; the social media app
  list and its definition no longer include WhatsApp; "screen time", "Strongly
  agree", "Less than 5 minutes" (the AI-use answer stays "Less than once a week":
  a published code never changes meaning, so "once a week" would need a new code); the gaming slider's
  wording and end labels; "mental wellbeing" in both paired items.
- Hannah's rewording (2026-10-18): "Why your answers matter" in her words,
  keeping the accurate last line (a few questions near the start are needed;
  after that, blank or "Prefer not to say"); both MacArthur ladder
  explanations, and the school ladder's rung labels ("The people with the
  highest/lowest standing"), as revision 2 of both ladders, codes unchanged
  (permitted by the open licence, D-61). The as-administered slider form keeps
  its original wording. The family ladder's labels stay "best off" / "worst
  off".

**Left for the team (judgement calls in the review):** the reading level of
two consent statements; ages in scope (the date-of-birth check accepts 4–100;
SDQ 11–17 starts at 11, RCADS and the school ladder are shown to adults);
youthinmind's permission for the SDQ 18+ item 22 adaptation; hair type with no
"none of these"; screen-attitude items only for social media users; "school
day" for those not in school; and the length (BIS/BAS subset and doomscrolling
items have no documented source).

### Pre-launch hardening: data integrity, privacy and the shared iPad (2026-10-17, D-63)

From the same pre-launch review as D-62. The team chose raw sittings readable
by owners only, and all three shared-iPad protections.

**Data integrity.**
- *Cascading branching.* A hidden question's stored answer no longer opens the
  branch below it: changing "Do you speak another language?" to No used to
  leave the languages list stored, and its follow-ups were still asked.
  Visibility is now worked out in one pass in survey order with hidden answers
  removed (`computeVisibility` in packages/engine/src/walker.ts), on the iPad,
  in the Studio preview, in ingest and in completeness (`completeness@2`).
  Ingest records an answer to a question hidden by the end of a sitting as
  `not_presented_branching` with no value, and scoring treats it as missing.
  Sittings collected before this change may hold answers to questions that
  were really shown because of the bug; those now export as
  `not_presented_branching`. The event log is never changed.
- *Waves* are numbered by start time after every release is read, not release
  by release; shared codes (twins) are found across releases; a code that is
  not an option of the question's scale is scored as missing; linking is no
  longer quadratic in the number of sittings.

**Privacy and security.**
- Raw sittings, their chunks, quarantine, narratives and the export files in
  Storage are readable by owners only. Researchers and analysts work through
  the dashboard, which de-identifies.
- The consent is enforced when publishing, not only in the editor: something
  asked before it (`consent.not_first`), the consent question removed while
  the module stays (`consent.agreement_missing`), and a survey — including a
  copy — that had a consent and dropped it (`consent.removed`) are refused. A
  survey that never had a consent can be published with a warning.
- A sitting id must be one path segment (`^[A-Za-z0-9_-]{1,120}$`).
- The study audit log can't be written from a browser.
- A sitting the database can never store is refused with 422 and
  `retryable: false`; the iPad sets it aside with the reason (it then goes as
  a handover file) instead of retrying for ever.
- Identity capture does nothing, with one warning, while the identity project
  is not set up, instead of logging an error for every upload.

**The shared iPad.**
- Resuming an unfinished sitting by its code asks for the child's date of
  birth; three wrong dates lock that code on the iPad until staff allow it. A
  sitting with answers but no date of birth yet is not reopened.
- The finish and review screens go back to the start after 2 minutes;
  mid-survey, "Are you still there?" after 10 minutes, then back to the start
  with the sitting resumable.
- The staff panel (and its export) needs a PIN set on each iPad on first use;
  five wrong tries lock it for five minutes. Resetting it means clearing the
  site's data, after syncing.
- Long text is cut at whole characters, so an emoji can no longer be split.

**Deploys.** The Firebase and Pages deploys run only after CI has passed on
main; runners are pinned to ubuntu-24.04; privileged workflows run from main
only.

### Licences never block: lock, unlock, and library variants (2026-10-20, D-64)

**Asked.** "Do not block anything about licenses because it's not true. You can
lock and then unlock them if we need to edit. And they can have their own
variants of versions. Eg I make some wording changes to SES should be saved as
an updated copy in the library." The licence rules had refused the 13.0.0
publish twice (the MacArthur licence, then RCADS and the EHI-SF brought up to
the library's wording).

**Changed.** Supersedes the licence parts of D-08, D-57 and D-61.
- A licensed questionnaire starts locked, so its wording isn't changed by
  accident. **Unlock…** asks why (kept with the survey's history, as for the
  consent and identity modules); unlocked, its wording, options and order are
  edited like any block; **Lock again** keeps the edits.
- No licence check refuses anything: not the server's publish, not the
  release gate (`permission_required` / `blocked`), not adding a questionnaire
  to a survey (from the library, another survey or a saved copy). Every
  licence is shown on the library shelf. The licence stays recorded with each
  questionnaire, for the team to manage.
- An edited questionnaire can be saved to the library as its own copy (a
  variant) and used in other surveys.
- A locked questionnaire brought up to the library's version exactly is
  accepted without unlocking.

### The social media break study: access, adult measures, date of birth (2026-10-20, D-65)

**Asked.** Feedback from the break study's PhD student, with the team's choices:
everyone added to the study space gets full rights, including the participant
data ("Full owner, everything"); the date picker stays; the adult MacArthur
ladders (society and community) in the supplied wording and the PHQ-4 go in the
library and into the break study's drafts; time on each app is one grid screen.

**Changed.**
- Library: `macarthur_sss_adult` (society and community ladders, 1–10 from the
  bottom, the study's wording, open licence) and `phq4` (Kroenke et al., 2009;
  0–3; scored as a 0–12 total banded normal/mild/moderate/severe, with GAD-2
  and PHQ-2). The youth MacArthur stays the schools survey's.
- `studio-ops.yml` (main only, dry run unless applied): lists study spaces;
  makes everyone on a space's Studio list a Studio admin there, a project owner
  (raw sittings in every study, the YBM children's included, as chosen) and a
  dashboard user; inserts library pieces into a draft; and sets the ages a
  survey's date of birth accepts. Drafts are saved, never published: the team
  publishes from the Studio.
- Date of birth: "limiters that can be specified in each implementation of
  that item… for this study it's 18 to 24… online it could be from 12 to 100."
  The youngest and oldest age are each survey's own setting (Studio: the date
  question's "Youngest age" and "Oldest age"), changed without unlocking the
  identity module; nothing else in it changes without an unlock. On the iPad a
  date outside them is refused ("This survey is for people aged 18 to 24…"),
  and the picker offers only dates in between, now including the whole of the
  oldest year of age (it stopped a year early). The break study's copy had the
  schools survey's 1990–2026 years and ages 4–100.

### Time on each app: a grid question (2026-10-20, D-66)

**Asked.** The break study wants, after "Which of these apps do you use?", the
actual time on each app, read from the phone's Screen Time or Digital
Wellbeing, on one screen; the team chose a grid.

**Changed.** A new question type, `time_grid` ("Time for each chosen option"
in the Studio): its rows are the options the participant put in a group of an
earlier sorting question, or ticked in a multiple-choice one; each row has
Hours and Minutes boxes and a live total. It is not asked when no row would be
shown. Each row is recorded as whole minutes, `<variable>_<option code>`; an
app the participant does not have is not presented, an empty row skipped. A
release with a grid needs engine 0.5.0; the live YBM survey has none and still
needs 0.3.0. The library's `ybm_app_time` module ("Time on each app",
`app_minutes_<code>`) asks it of the apps in "I have these apps on my phone".

### Social media patterns, checking and attention (2026-10-21, D-67)

**Asked.** A team member, matching the survey to the phenotype domains: the
pattern of use across a day, how often the phone is checked (even glanced at)
and how often people think they do, and whether they notice how they engage
with content (scrolling past videos without watching them, and so on). "It's
not possible for the YBM (but is for the break study) to get them to glance
at their phones. Never will we get that in a school environment."

**Changed.** Two library modules, study-written (no validated short measure
covers these), neither in the YBM composition:
- `ybm_sm_patterns` "Social media patterns and attention": times of day used
  (`smp_times_of_day`, tick all), the time used most (`smp_peak_time`),
  long sessions or short checks (`smp_session_pattern`), estimated pickups or
  glances a day (`smp_pickups_estimate`, bands, 6 = no idea), and six
  Never–Always statements on attention to content (`smp_scroll_past`,
  `smp_speed_up`, `smp_attend` (positively worded), `smp_multitask`,
  `smp_mindless`, `smp_unintended_open`).
- `ybm_phone_pickups` "Phone pickups from Screen Time": can they see
  yesterday's Pickups (iPhone) or Unlocks (Android), then the number
  (`phone_pickups`, 0–2000, read back above 500). Needs the phone in hand, so
  for the break study only, never a school session.

The break study's draft takes both after "Time on each app". For YBM the team
chooses which of `ybm_sm_patterns` to take, in a later release; the screen
check is not offered there.

### How each questionnaire was made: provenance (2026-10-21, D-68)

**Asked.** "Our survey library should have a provenance information somewhere
so we can always refer back to how it was created, eg researcher developed,
co-produced with Youth Advisory Group, validated instrument etc."

**Changed.** Every questionnaire and module (and, where it differs, a single
question) can carry a provenance record (`packages/schema/src/provenance.ts`):
- its kind: validated instrument as published; validated instrument, adapted;
  items from another study or source; researcher-developed; co-produced; or
  not recorded yet;
- what it was based on, what was changed and why, who developed it, who else
  was involved (for example "Youth Advisory Group: co-wrote the questions,
  2026-09"), the evidence of its validity, and the decisions behind it;
- whether someone on the team has checked the record, who and when.

All 27 library entries have one, written in one place
(`packages/library/src/provenance.ts`) from the repository's own history.
Nothing is guessed: where the 2026 Qualtrics survey does not say who wrote a
question or where it came from (the "AoW" social media battery, the BIS/BAS
subset, the doomscrolling items), the record says so, and every record is
"not yet checked by the team" until someone confirms it. Questions the team
added to modules from the 2026 survey (the languages questions, the home
address, the family-control follow-ups) are marked as theirs.

In the Studio, each block has a "How it was made" panel with an Edit dialog.
Provenance is a record about the questions, not part of them: participants
never see it, it changes nothing about how answers are stored or scored, it
needs no unlock on a licensed questionnaire or a protected module, and a change
to it is a patch. Questions written in the Studio start as researcher-developed.
Saving to the library asks how the module was made; a validated questionnaire
that was unlocked and edited is saved as "validated instrument, adapted", and
the save asks what changed. The library shelf shows each questionnaire's kind.

Releases from now on freeze the record with the questionnaire. Releases already
published are unchanged (the 9.0.0 drift test rebuilds it without the
records). Devices check a release's hash over the raw file before reading it
and ignore fields they do not know, so an older copy of the app still accepts
a newer release.

**For the team.** Check each record in the Studio (or in
`packages/library/src/provenance.ts`) and tick "Checked by the team"; add
Youth Advisory Group or other involvement where it happened. "AoW" is Age of
Wonder, the Born in Bradford adolescent cohort (confirmed 2026-10-21; the
`ybm_social_media` record names it); a citation for its questionnaire is still
to be added.

**Literature check for the D-67 questions (October 2026).** Asked: "do a double
check that there aren't any surveys out there duplicating some of this stuff."
A search of the published measures (unverified by the team; DOIs as found):
- Pattern across the day (times used, peak time, sessions vs checks): no
  validated measure. Related: night-time use, Scott & Woods (2018), J
  Adolescence 68:61-65, doi:10.1016/j.adolescence.2018.07.009; ABCD bedtime
  screen use, Nagata et al. (2023), doi:10.1016/j.sleh.2023.02.005; brief
  checking habits, Oulasvirta et al. (2012), doi:10.1007/s00779-011-0412-2.
  Our night checks and morning latency (ybm_social_media) already cover part.
- Checking frequency: estimates agree poorly with logged use (Andrews et al.
  2015; Ellis et al. 2019; Parry et al. 2021, Nature Human Behaviour; Ohme et
  al. 2021 on Screen Time screenshots). Keep the estimate, and make the
  phone's own count the main measure where the phone is in hand (the break
  study), as built.
- Attention to content: nothing validated measures scrolling past or speeding
  up videos (the short-video scales are all addiction scales). "I open a social
  media app without really meaning to" and "…without really taking anything
  in" overlap the Smartphone Use Questionnaire – Absent-Minded (SUQ-A,
  Marty-Dugas et al. 2018, doi:10.1037/cns0000131; 10 items, 1–7, adults
  only). "I do other things while I scroll" overlaps media multitasking (MMM-S,
  Baumgartner et al. 2017, doi:10.1027/1864-1105/a000167, adolescents).
- Already in the library and not duplicated: addiction-style scales (SAS-SV,
  BSMAS, Social Media Disorder Scale) overlap our screen dependence and
  doomscrolling items, not these; active/passive use (PAUM) overlaps the AoW
  item.

Recommendation, for the team to decide: keep the time-of-day and engagement
questions as exploratory study-written items; consider replacing the two
absent-minded statements with adapted SUQ-A items (cite it, note adult
validation) and the multitasking statement with MMM-S items; pilot the
wording with young people (cognitive interviews, 8–11 especially). The
records in `ybm_sm_patterns` and `ybm_phone_pickups` cite these.

### "Notre Dame" out of titles and labels (2026-10-21, D-69)

**Asked.** "Remove any reference to Notre Dame please on titles and labels.
That is Yorkshire Brain Map."

**Changed.** The survey's title is "Yorkshire Brain Map — standard
questionnaire" (it was "…NotreDame 2026 standard questionnaire"); the consent
module's form label is "YBM introduction + consent"; the KSS change note, the
Studio's example welcome label ("e.g. Leeds schools · 2026") and the headings of
docs/01 and docs/02 no longer name Notre Dame. A form's label is a name for
researchers that participants never see, so renaming it is now a patch and needs
no unlock (it used to count as a change of wording).

**Kept.** The survey's ID `ybm_nd2026_standard` (in every participant link,
stored sitting and release key, so renaming it would break them), the names of
the original Qualtrics files in source-materials, and releases already published,
which stay exactly as frozen. The live survey takes the new title and label in
its next published version: `studio-ops` `retitle` and `form-label` set them in
the draft, and the team publishes from the Studio.

### Taking too long: reassurance, and a researcher's wrap-up (2026-10-30, D-70)

**Asked.** "Participants completing the survey in time… add in some prompts if
people are taking too long on an item… an emergency exit for the research team
to execute when participants have taken too long and the session is over…
where the researcher takes the iPad off and wraps it up." Chosen: a hidden tap
and the staff PIN; reassure and offer to skip; participants are never shown a
time limit.

**Stuck on a question.** Someone still on an unanswered question, without
touching the screen, for several times as long as it takes to read (the
existing dwell wait: 20 to 90 seconds by length) sees, once per question:
"Take your time. If you're not sure, choose the answer that fits best." with
"Skip this one" (not on a hard-required question) and "OK". Any touch restarts
the wait. Never on text, consent or information screens. Logged as
`effort.stuck_prompt_shown` and `effort.stuck_skip`; a skip from it is an
ordinary `item.skipped`. Studio: Survey settings › Pacing, two switches
(`effort.stuckPrompt`, `effort.stuckPromptOffersSkip`); absent means on, so
every survey has it from the next app update without republishing, and
releases already published read back unchanged.

**The researcher's wrap-up.** Five quick taps on the progress bar, then the
staff PIN (the same one as the handover panel; set there if the iPad has none),
open "End this sitting?": how many questions were answered, and why it is
ending (time's up; the participant asked to stop; upset or unwell; technical
problem; something else). "Back to the survey" leaves everything as it was.
"End the sitting" keeps every answer, records the rest as not reached, writes
`session.ended_by_staff` with the reason and counts, completes the sitting so
it uploads like any other, and shows the participant "That's all for today —
thank you!", nothing about time. "Ready for the next person" readies the iPad.
Ending is not withdrawal: answers are kept, and the panel says so where the
participant asked to stop or was upset. The store's replay and assessment
carry `endedByStaff {reason, at}`; such a sitting counts as finished
(complete or incomplete as its required answers decide), and the dashboard
marks it as ended by a researcher.

### No staff PIN; the home address is hard to leave blank (2026-10-30, D-71)

**Asked.** "Just remove the pin option." And: people "shouldn't be able to skip
the home address question without quite a few prompts stopping them… this is
important for our UPRNs."

**Changed.** The staff PIN is gone from the iPad: five taps on the build line
open the handover panel, and five on the progress bar the wrap-up (D-70). What
it guarded is still guarded otherwise: the export needs the study passphrase,
Clear removes only sittings the study has confirmed, and the gestures are not
shown anywhere. A PIN already set on an iPad is left in its database, unread.
The fielding runbook (docs/15) says so.

Leaving the home address blank is asked about three times, each with a reason:
"Your address really matters to this study…", then "Not sure of your postcode?
… Your house number and street on their own help a lot.", then "Last check:
leave your address blank?". "I'll fill it in" goes back and the asking starts
again. It is still a choice — the third "Yes, skip it" lets them go — and a
partial address counts as an answer, as the question already says. Each ask is
logged (`skip.prompted`, ask n of 3). Other questions still ask once. This is
in the app, for the question with the postcode check, so no survey needs
republishing.

### YBM: the phenotype questions in a sensible order, and views on AI (2026-11-02, D-72)

**Asked.** The phenotype feedback (D-67) "was for YBM"; "think about ordering of
the questions, they should move smoothly… make sure new questions don't
duplicate others. And perhaps we could have a question or two on how they use AI
and perceptions towards it."

**Changed.** `ybm_sm_patterns` is in the YBM draft (not `ybm_phone_pickups`:
no phones in school). The social-media section is reordered to run from what
to how much to when to how to how it feels: apps used and time on each; time on
school and non-school days; times of day, most-used time, sessions or checks,
first check after waking, night checks; estimated pickups; account, active or
passive, reasons; the six attention statements with "I lose track of time";
too much time, limit features, abstaining, family; screen attitudes; the
doomscrolling items (licensed, kept whole) last. `ybm_ai_views` (two
study-written questions: trust in what chatbots say, with "I've never used
one"; good or bad for young people, with "not sure") follows the AI-use
questions in Phones. `studio-ops reorder` and `reorderSection` put a section in
a given order; checked against 13.0.0 with no publish problems.

**Duplication.** None outright. Close: "when I wake up in the night" (times of
day) and the night-checks count; "I realise I've been scrolling without taking
anything in" and "I lose track of how much time I spend" (attention vs time,
placed together); "really paying attention" and active/passive use.

### Pausing for headsets, carrying on after a timeout, and "don't use it" (2026-11-02, D-73)

**Asked.** "Add a resume option onto the survey? It keeps timing out when we are
applying the headsets so we have to ask them to start again and lose time." And
the daily social-media time question "needs a 'don't use it at all' option".

**Why it happened.** A question waits ten minutes untouched, then a minute's
countdown, then the iPad goes back to the start. Typing the same code carries a
sitting on only once it holds a date of birth (checked again, lib/dob.ts); a
sitting stopped before that question started afresh — the case when headsets go
on early.

**Changed.**
- *Pause.* The researcher panel (five taps on the progress bar) offers "Pause the
  survey" above ending it. The screen shows only "Paused" and "Carry on"; the
  answer timing stops; it waits an hour before the usual countdown, and the
  sitting stays resumable after. Logged `session.paused` / `session.unpaused`.
- *Carry on from the panel.* The start screen's staff panel lists this survey's
  unfinished sittings on the iPad from the last twelve hours, "Carry on <code>
  (started …, last …)". It resumes at the question it stopped on with no date of
  birth asked — the researcher vouches for who holds the iPad — logged
  `session.resumed_by_staff`. Typing the code still works as before.
- The start screen scrolls rather than hiding its Start button when the panel is
  taller than the screen.
- *"I don't use it at all"* is added to the daily-time list (code 10, shown
  first) on the YBM draft, so both the school-day and non-school-day questions
  have it. Code 10 means none: it is not above 9 ("7 hours or more") on the scale,
  so recode it to 0 minutes (or as its own group) before treating the bands as
  ordered. `studio-ops add-option` adds an option with a new code.

### No timeout in a sitting's first 90 minutes (2026-11-02, D-74)

**Asked.** "Maybe people shouldn't time out — perhaps they have 90 minutes to
complete from beginning."

**Changed.** From the moment a sitting starts (its first start, also when it is
carried on later), nothing on its screens times out for 90 minutes, however long
they are left — a question, a check-in, or "Paused". After that the usual rule
applies: ten quiet minutes, then "Are you still there?" for a minute, then the
start screen, the sitting kept and resumable. A screen left untouched through the
90-minute mark is asked straight away, with the full minute's countdown. The
finish and review screens keep their two minutes: the sitting is saved there, and
they show the participant's name and answers. `lib/idle.ts` `sittingIdle`,
`SITTING_WINDOW_MS`.

### Twins: the first name with the date of birth (2026-11-03, D-75)

**Reported.** Resuming worked, but because it checks the date of birth, one
student carried on her twin's sitting, and nothing said whose it was until the
end. Asked: "include initials or the ability to choose their name"; then, of a
first version that asked for initials, "first name would be better" (twins can
share initials).

**Changed.** A code that matches an unfinished sitting holding a first name now
asks for the **first name and the date of birth** on one screen. Both must match
the sitting, and a wrong try never says which part was wrong; it counts towards
the same three tries. The name is matched whole, ignoring case, accents, spaces,
hyphens and apostrophes ("Mary Jane" = "Mary-Jane"), but never a part of it
("Mary" does not open Mary-Jane's or Mary-Kate's sitting). A sitting with no first
name asks for the date alone, as before. The staff "Carry on" list shows each
code's initials ("NDC0042 · S.K."), never the name; a staff resume shows the
first name, **"Welcome back, Sam! Is this you?"**, before anything of the
sitting, and "No, that's not me" opens nothing. `session.resumed_by_staff` is
logged on the yes. `lib/dob.ts` (`whoOf`, `firstNameMatches`, `nameKeys`),
`IsThisYouScreen`.

**Not chosen.** A list of names to pick from: it would show the names of everyone
with unfinished sittings to whoever typed a code. Typing the name shows nothing
to someone who does not already know it.

### Versions download as Word and PDF (2026-11-03, D-76)

**Asked.** "In versions for the studio it should be possible to export as a Word
file and a PDF."

**Changed.** Each version's menu on the Studio's Versions page now has
**Download questionnaire (Word)** and **Download questionnaire (PDF)**, beside
the manifest. Both hold what the archive's questionnaire holds (D-60): every
section, block and question in order, answer options with their codes, the
variable each answer is stored under, required or not, and when it is shown,
in words. `questionnaireDocument` (packages/studio) says what the document
holds; the archive's HTML and the Studio's Word (`docx`) and PDF (`pdfmake`)
files are all laid out from it, so they cannot disagree. The files are made in
the browser from the release already loaded; nothing is sent anywhere, and the
libraries load only when a file is asked for. The PDF's font has no emoji, so
emoji are left out of the PDF; the Word file keeps them.

### Field feedback, 4 November: dates, a shared code, timeouts and wording (2026-11-04, D-77)

**Reported** by the YBM fieldwork team: birthdays are hard to pick; a new child
meets *Welcome back* and cannot get past it; the survey times out too soon;
younger children don't know "abstinence", "optimistic" or "appetite", or what
"nothing is much fun anymore", "bad news" or "waking" mean; "which other
language" should say apart from English; children ask whether YouTube and
Pinterest count as social media; homes with a name and no street.

**Changed in the app.**
- A date is chosen from three dropdowns, day, month and year, instead of the
  browser's date picker. The years offered are the ones the survey's ages
  allow, newest first; a day the month does not have is refused; the age is
  read back as before. `DateControl`.
- *Welcome back* has **I'm new — start a new survey**: a code shared for the
  day matched someone else's unfinished sitting. A new sitting starts under the
  code; the other is left as it is and still uploads. Nothing of it is shown,
  so this needs no check. A code locked after three wrong tries still lets
  someone new start.
- Nothing in a sitting times out for its first two hours (was 90 minutes);
  after that, twenty quiet minutes (was ten). `lib/idle.ts`.

**Changed in the surveys** (YBM and the break study drafts, via studio-ops
`set-text` and `add-info`, for the team to publish): plainer wording for
"abstaining", "apart from English", YouTube and Pinterest as examples of social
media, the whole school day counted, "waking up", and a home with a name and no
street. The words in licensed questionnaires (SWEMWBS's "optimistic", RCADS-25's
"appetite" and "Nothing is much fun anymore", the doomscrolling items' "bad
news") cannot be reworded without breaking their validation, so a short screen
before each questionnaire explains them instead; the items are unchanged.

### The date picker back first, dropdowns as an option (2026-11-04, D-78)

**Asked.** "I'm not so happy about the date picker change as the normal one is
an iOS default and useful for most. Could we have both?"

**Changed.** A date question shows the device's own date picker again (the iOS
wheel), as before D-77. Under it, **Choose day, month and year separately**
switches to the three dropdowns, and **Use the calendar instead** switches back;
whichever is used, the answer and its checks are the same, and the date chosen
in one shows in the other. `DateControl`.

**Also from the same feedback.** The "words explained" screens D-77 put before
the licensed questionnaires were taken out of both drafts again: the team does
not want extra screens. Hard words are to be explained by tapping them instead
(D-79).

### Tap a word for its meaning (2026-11-04, D-79)

**Asked.** Younger children don't know "optimistic", "appetite", what "Nothing
is much fun anymore" or "bad news" mean. Not extra screens ("we can't add extra
screens"); "they could highlight and click on a word or something for an
explanation." Chosen over putting explanations in brackets in the items,
because those items are in licensed, validated questionnaires (SWEMWBS,
RCADS-25, the doomscrolling items) and must stay word for word.

**Changed.**
- A survey has **word explanations** (`composition.glossary`: a word or phrase
  and what it means, up to 100). Kept on the survey, not the questions, so a
  licensed questionnaire's items are unchanged and its licence and locks hold.
  Optional, not defaulted: releases published before it read back and hash
  exactly as they were.
- On the iPad, an explained word in a question or the line under it has a
  dotted underline; tapping it shows its meaning under the question, with OK
  to close; tapping again closes it too. Whole words only, any capitalisation,
  the longest phrase first, once per piece of text. Punctuation after the word
  stays on its line. Each tap is logged as `glossary.opened` with the word, so
  analysis can see who needed which explanation. `components/Glossed.tsx`,
  `lib/glossary.ts`.
- In the Studio, **Survey settings → Word explanations** adds, edits and
  removes them; a change shows in what changed when publishing ("Changed the
  word explanations", minor). studio-ops `glossary` does the same from the
  repository.
- The Studio's pacing note no longer mentions a staff PIN (removed in D-71).

### The address screen starts with the street (2026-11-05, D-80)

**Asked.** Children are struggling to give their postcode. "One where they just
start typing their address and then options are restricted to only Yorkshire
possibilities is really useful."

**Changed.** The home address screen opens on a single box, **Start typing your
address**. The suggestions are West Yorkshire's named roads only (the release's
street list, D-53), each with its area and postcode district, so a child picks
the street they recognise. Choosing one fills in the house number they typed,
the street and its area; the postcode is asked for last, only from those who
know it. Nothing a child types leaves the iPad: the search runs on the list the
release carries, as before. `streetCheck.searchFirst`,
`FormFieldsControl`, `splitHouse`.

**Considered.** Full addresses, house by house, as an address finder such as
Ideal Postcodes gives. Not taken here: it needs a network the schools do not
reliably have, it would send what children type to a third party, and the open
alternative (HM Land Registry's addresses) is licensed for non-commercial use
only and would have to ship publicly with the app. The street and its area are
enough for the team to complete the address, and its postcode, at linkage.

**Release.** The r9.0.0 candidate was re-cut with the change (item revision 2,
the fields reordered house, street, postcode, the postcode's label "Postcode, if
you know it"), and nothing else; its hash changed. r8.0.0, as fielded, is
untouched.

### Whole addresses from Ideal Postcodes when online (2026-11-05, D-81)

**Asked.** The team has an Ideal Postcodes account and wants it used: children
typing their address should be offered whole addresses, still only in
Yorkshire. "There is no issue with privacy: we send data to Firebase too."

**Changed.** When the iPad is online, "Start typing your address" (D-80) also
asks a new function, `findAddress`, which asks Ideal Postcodes with the key
held in Secret Manager. Suggestions are limited to West Yorkshire's postcode
districts, nearer addresses first. Choosing one fills in the house, street and
postcode and records the UPRN. The street list stays as the fallback: offline,
before the key is stored, past a limit, or when Ideal Postcodes fails, the
screen behaves exactly as D-80, and the iPad stops asking for the rest of the
sitting once the finder has failed. The iPad sends its own credential, as for
MyStory (D-55), and is capped per day, as is the study.
`apps/functions/src/address.ts`, `address-policy.ts`;
`apps/participant/src/lib/addresses.ts`; `streetCheck.addressFinder`;
`infra/firebase/set-address-key.sh`; docs/13 §5.1.1.

**What this changes from D-52.** D-52 kept every postcode on the device. With
the finder on, what a child types into the address box while online goes, via
the study's function, to Ideal Postcodes. It is another processor beside
Firebase and needs naming in the DPIA; its usage log should be set to redact
after 0 days.

**Release.** The r9.0.0 candidate was re-cut again with
`addressFinder: { uprnKey: "uprn" }` on the address item; its hash changed.

### Signposting support around the questions about feelings (2026-11-05, D-82)

**Asked.** The fieldwork team, of RCADS-25's "I think about death": what is our
safeguarding protocol, and do we have to report answers to teachers? The PI:
"No — we can't identify individuals. We should flag to respondents that they
can reach out."

**Decided.** Answers are not reported to schools: researchers work with codes,
not names, and the survey says so. Instead participants are told, before and
after, where to turn.

**Changed.**
- *Why your answers matter* (both surveys) gains a paragraph: some questions
  are about difficult feelings; answers are private and teachers and family
  won't see them; any question can be skipped; they can talk to the research
  team at any time; support is listed at the end.
- The break study's finish screen gains the support list YBM's already has
  (the research team, a teacher or someone trusted; Childline, Shout,
  Samaritans, Papyrus, NHS 111; 999 in danger).
- A sitting a researcher ends early (D-70) never reached the finish screen, so
  it missed that list. *That's all for today* now shows the finish screen's
  text after its thanks. `EndedScreen`, `supportFrom`.
- studio-ops: `set-text --append`, and `set-screen` for the finish screen.

**For the team.** Check the wording against the ethics approval's
safeguarding section: it promises privacy from teachers and family.

### Addresses across Yorkshire and the Humber (2026-11-05, D-83)

**Reported.** Pupils at GSAL (a Leeds school) who live in Harrogate couldn't
put their address in: the postcode list and street list held only West
Yorkshire's five councils, so an HG postcode was met with "We can't find it in
West Yorkshire" and two confirmations, and street search found nothing. The
PI chose Yorkshire and the Humber, the ONS region (which Connected Yorkshire's
linkage area matches), over the Yorkshire counties alone.

**Changed.**
- Two new lists, built by the same scripts with a new region,
  `yorkshire-humber`: every council in the region — West Yorkshire's five,
  Barnsley, Doncaster, Rotherham, Sheffield, North Yorkshire, York, East Riding
  of Yorkshire, Hull, North Lincolnshire and North East Lincolnshire.
  - `postcodes-yorkshire-humber-2026-09-07.txt`: 153,297 postcodes in use, in
    411 wards (ONSPD via doogal.co.uk; Barnsley and Sheffield under their 2023
    codes, E08000038 and E08000039).
  - `streets-yorkshire-humber-2026-10.txt`: 91,790 named roads (OS Open Names,
    October 2026; unitary councils read from COUNTY_UNITARY).
  West Yorkshire's lists stay, unchanged, for the releases that pin them; the
  script rebuilds West Yorkshire's postcode list byte for byte.
- The address question checks against them, and says "Yorkshire" where it said
  "West Yorkshire" ("Is your home outside Yorkshire?"). A postcode outside the
  region is still questioned once, then kept.
- The address finder (D-81) suggests from the region's 240 postcode districts
  (generated: `apps/functions/src/address-outwards.ts`), or its core postcode
  areas if Ideal Postcodes refuses the list, biased towards York.
- On the iPad the region's postcode list (681 KB) is a separate chunk, loaded
  when an address question first needs it and precached for offline use; West
  Yorkshire's stays in the app as before.
- Street names repeat across a region ("Church Lane" is in 241 places, "Main
  Street" in 242), more than the six matches the screen shows. So the search
  now takes the town, village or postcode district typed after the street
  ("church lane harrogate", "woodhouse ln ls2"), and when a name is in more
  places than are shown the screen says "Lots of places have a Church Lane. Add
  your town or village after it". `StreetList.sameName`.
- The r9.0.0 candidate is re-cut with the new lists and D-83 (its hash
  changes). Studio-published surveys switch with studio-ops `address-area`
  (Studio op `setAddressLists`: only on an unlocked identity module, and it
  pins the lists from the repository, which the publish check accepts).

### The surveys take the new address screen (2026-11-05, D-84)

**Asked.** With the Ideal Postcodes key stored, the PI asked for both drafts
(YBM and the break study) to use the new address screen (D-80, D-81).

**Changed.** The drafts' address question was the library's revision 1
(postcode first, West Yorkshire's lists until D-83). The Studio can update a
module saved in its own library, but not take a newer revision of a
repository module's question, so: Studio op `adoptLibraryItem` replaces one
question with the library's version of the same question — same ID, variable
and kind of answer, so answers stay joined up (they are looked up by module
and ID, not revision) — only on an unlocked module. studio-ops
`address-screen` applies it to the home address, pins the lists it names, and
keeps the drafts' "a home with a name and no street" sentence (D-77).

### When a disclosure means telling the school (2026-11-06, D-85)

**Asked.** The PI: the opening screens should say that a disclosure needing
safeguarding means alerting the school, and that other responses stay private.
A pupil had disclosed something to a researcher during a session.

**Changed.** *Why your answers matter* (both surveys) replaces D-82's
paragraph, which promised that teachers and family would not see answers, with
one that keeps that promise and states its one limit: if a participant tells
the team something that makes them worried that someone could be harmed, the
team must tell the school's safeguarding lead, and will talk to the participant
first whenever it can. "Private", not "anonymous": names are kept, apart, for
linkage. "If you tell us", not "if you write": nobody reads answers during a
session and researchers see codes, so the survey does not promise to act on a
written answer it cannot see. studio-ops `set-text --replace` swaps one passage.

**Also (same day).** The PI asked for the same limit as a consent statement, so
it is agreed to, not only read: YBM's consent gains `safeguarding`, after
`no_identification` — "I understand that my answers are private and that my
teachers and family will not see them. The only exception is safety: if I tell
the research team something that makes them worried that I, or someone else,
could be harmed, they will need to tell my school's safeguarding lead so that
I can get support." studio-ops `add-statement`. Not the break study's: its
participants are adults (its consent asks them to confirm they are 18 or
over), for whom teachers, family and a school safeguarding lead do not apply.

### Taking an answer back, longer social media days, and "jittery" (2026-11-07, D-86)

**Asked.** After a pass through the school survey: from the summary, a pupil
could change an answer but not remove it (a choice cannot be unticked);
"7 hours or more" was the top band for a day's social media, when many pupils
likely spend ten or more on a weekend; pupils asked what "jittery" means, and
researchers explained it differently.

**Changed.** An answered question that may be skipped now offers *Leave this
blank instead*, asked once ("Take back your answer and leave this one
blank?"), and recorded as a skip after the answer — the way the data already
treats a skip that follows an answer, so the dataset shows it blank and the
raw log keeps both. Not offered on required questions, consent screens, typed
answers (emptying the box already does it) or the home address, whose skip
asks three times (D-71).

The daily-time list (`scale.sm_daily_time_9pt`, school and non-school days)
loses "7 hours or more" and gains "7 hours to just under 8 hours", "8 hours to
just under 10 hours", "10 hours to just under 12 hours" and "12 hours or
more". The old value is retired, never reused: in sittings before this change
it still means 7 hours or more, so analysis across versions combines the new
top bands back into it. studio-ops `remove-option` (by label) and
`add-option`.

"Jittery" (STAI-5, a validated questionnaire that cannot be reworded) gets a
tap-a-word explanation (D-79) rather than new wording, so every pupil gets the
same meaning.

### One definition of social media, and phones (2026-11-09, D-87)

**Asked.** The PI: the survey must define social media one way, and focus on
phone use. It said three things: "Do you use social media?" named apps and
websites like YouTube, TikTok, Instagram, Snapchat and Pinterest; the
"just to check" screen said messaging apps count too; "How long could you go
without social media?" said they don't. The app question asked which apps
pupils *use*, but sorted them into "I have these apps on my phone".

**Decided.** Messaging apps (WhatsApp, iMessage) are not social media, as the
app list already assumed; Snapchat and Discord stay. The phone focus goes into
the definition and the app question only: the app question asks which apps
pupils use on their phone, and its groups say so. The daily-time and other
social media questions keep their wording, so they measure what earlier
sittings measured. Pinterest and BeReal, named on the "just to check" screen,
join the app list with the same "in one go" follow-up as the others
(studio-ops `copy-question`). studio-ops `replace-text` now reaches a sorting
question's group labels.

### AI chatbots, benchmarked against Pew (2026-11-09, D-88)

**Asked.** The PI: the survey under-explores AI use; a draft list covered
awareness and frequency, tools, purposes, schoolwork and cheating, emotional
support and companionship, and safety, trust and adult guidance — preferably
from "a more reliable and consistent source" to benchmark answers against.

**Decided.** Pew Research Center's 2025 teen survey (US 13-17s, n = 1,458,
25 Sept-9 Oct 2025) publishes its exact questions, answer options and results,
and covers most of the list. Its questions are used word for word as two
library modules:

- `ybm_ai_chatbots`: heard of chatbots (TCHATAWARE), use (TCHATUSE), how often
  (TCHATFREQ), which chatbots (TCHATSPEC, plus Snapchat's My AI, which Pew did
  not list), what for (TCHATWHY: information, news, schoolwork, fun, images,
  emotional support or advice, summaries, casual conversation), and, for
  schoolwork users, how much and how helpful (TCHATFREQ2, TCHATHELPFUL) and
  for what (TCHATSCH1); how often students at their school cheat with
  chatbots (TCHATSCH2). Two study-written questions follow the purposes: has
  a chatbot felt like a friend or someone to talk to (Ofcom's category; the
  draft's "romantic interest" left out for 11-year-olds), and why talk to one
  about feelings rather than a person.
- `ybm_ai_outlook`, asked of everyone: AI's impact on society and on them over
  20 years (TAIIMP, TAIIMPSELF, with Pew's definition of AI), then three
  study-written questions: what worries them (options following Pew's coded
  reasons), confidence spotting AI-made content, and whether parents, carers
  or teachers have talked to them about using AI.

Pew's conditions are kept: use only of those who have heard of chatbots;
frequency, tools and purposes only of users; the schoolwork questions only of
those who use chatbots for schoolwork. The changes from Pew are recorded per
question: grids become one screen per row, in a fixed order; rotated answer
orders are fixed; British spelling ("maths", "summarise").

**Provenance.** Every question carries its own record: Pew's question ID and
exact wording, both toplines, what changed and Pew's result, or, for the
study's own questions, that they are the team's and why there is no
benchmark. Compare only this study's 13-17 year olds with Pew's figures, and
allow for country, setting (in class, on an iPad) and date. UK figures to set
alongside, without shared wording: Ofcom 2026 (56% of 8-17s have used AI),
National Literacy Trust 2025 (66.5% of 13-18s), Internet Matters 2025 (64% of
9-17s).

**Replaces.** `ybm_ai_use` frequency and purposes (D-59) are archived; their
answers stay readable. "How do you feel after using AI chatbots" (D-59) and
`ybm_ai_views` (D-72) stay, the first now shown when the Pew use question is
yes (studio-ops `show-if`). New questions: part of the ethics amendment.

### Shopping apps, YouTube Kids, and the under-16 plans (2026-11-10, D-89)

**Asked.** The PI: the government may extend its planned under-16 ban to
selling and shopping apps such as Vinted and eBay, so the app list should
include them, with YouTube Kids beside YouTube. The app list is about what
pupils use on their phone, which is wider than the survey's definition of
social media (D-87). Also: a question on online shopping habits, and one
question on the planned ban, with a sentence of context and a rating scale.

**Decided.** "Which of these apps do you use on your phone?" gains YouTube
Kids, Vinted and eBay, each with the same "in one go" follow-up as the other
apps (studio-ops `copy-question`). A new study-written module,
`ybm_online_life`, at the end of the social media section: how often pupils
use shopping apps or websites, to look, buy or sell (examples Vinted, eBay,
Depop, Amazon); what they do there (asked unless never); and how much they
agree that stopping under-16s from using apps like Snapchat, TikTok, YouTube,
Instagram, Facebook and X is a good idea, with the context as the line under
it (messaging apps like WhatsApp would still be allowed). The ban question
uses the survey's agree-first scale with "Don't know", asked of every pupil.
No start date is given on screen: reports differ (spring or March 2027) and
the full list had not been published.

**Provenance.** A question made with `copy-question` now records itself as
the team's copy (what it was copied from and what changed), rather than
inheriting the source module's record; `set-provenance` gave Pinterest's and
BeReal's follow-ups (D-87) the same record.

### Publishing the school survey after the Chair's clearance (2026-11-10, D-90)

**Cleared.** The PI cleared with the Chair of the School of Psychology Research
Ethics Committee (SoPREC) that she can issue approval for these changes as
minor, so the school survey draft (revision 110) may be published before the
full amendment (SoPREC - 2026 4202-7027) is decided. It carries, since live
20.0.0: the safeguarding consent statement and wording (D-85); withdrawal
within one month, Dr Sarmad Ali as contact, Connected West Yorkshire and the
SoPREC reference; the camera and microphone statement removed; the opening
screen without the peer-recording sentence; RCADS-25 removed; "jittery"
explained (D-79, D-86); the longer daily-time bands (D-86); one definition of
social media and the phone focus (D-87); Pinterest, BeReal, YouTube Kids,
Vinted and eBay with their follow-ups (D-87, D-89); the Pew-benchmarked AI
questions (D-88); and the shopping and under-16 plans questions (D-89). The
same changes are described in the amendment's cover letter and Appendix D, so
the committee's record and the fielded survey agree.

**The publish dialog's three "breaking" changes**, checked before publishing
(Hannah Meek asked): (1) and (2) the school-day and non-school-day social media
time questions, whose "7 hours or more" (value 9) was retired for four longer
bands (D-86): retired, never reused, so answers given before keep their
meaning and analysis across versions combines the new values 11-14 back into
9; (3) the consent screen, whose number of statements changed from seven to
eight with `safeguarding` (D-85): each statement is stored by its key, so
consent records already collected are unaffected. None needs changing.

### Hearing (2026-11-10, D-91)

**Asked.** The PI: add two hearing questions to the school survey, "at an
appropriate place".

**Decided.** A module, `ybm_hearing`, in "About you" after the mental health
medication question and before the EEG hair question: self-rated hearing
without aids (Excellent / Good / A little trouble / Moderate trouble / A lot
of trouble / Deaf) and difficulty following a conversation in background noise
(Yes, all or most of the time / Yes, sometimes / No / Do not know), both asked
of everyone, in the PI's wording.

**Provenance.** The first is NHANES's AUQ054 ("General condition of hearing"),
with its options read out in the question as an interviewer would, and
"Moderate trouble" for NHANES's "Moderate hearing trouble"; NHANES uses a
proxy under 16, here pupils answer themselves. The second is UK Biobank
data-field 2257 word for word, with Biobank's "Yes" split by how often and its
"Prefer not to answer" left out; where the split comes from is not recorded,
to confirm with the PI. Each question's record says so.

### The under-16 ban, asked as the parents are asked (2026-11-11, D-92)

**Asked.** The PI: pupil versions of the two questions on the planned ban that
the study asks parents, where they do not duplicate what the survey already
asks: "How much do you support or oppose the planned ban on social media for
under-16s?" (strongly oppose to strongly support, plus I don't know) and "If
the ban goes ahead, what effect do you think it will have on [child's name]?"
(a very bad effect, through no real effect, to a very good effect, plus I don't
know).

**Decided.** The first covers the same ground as D-89's agree-disagree
question, live in 21.0.0; the PI chose the parents' wording, so a child's view
can be set beside their parent's. A module, `ybm_under16_ban`, replaces it in
the same place: support or oppose, with D-89's line of context (the apps
covered; messaging apps not), then "If the ban goes ahead, what effect do you
think it will have on you?". Both are asked of everyone; pupils of 16 or over
can answer "No real effect". `ybm_online_life.under16_ban` is archived: its
answers stay in 21.0.0's data, under its own variable.

**Provenance.** Each question's record names the parents' question it mirrors.
The in-between answer labels (Oppose / Neither support nor oppose / Support;
A fairly bad effect / A fairly good effect) are the team's: to match to the
parents' version, which the record says.

### Which AI chatbots, as one list (2026-11-11, D-93)

**Asked.** The PI: seven Yes/No screens, one per chatbot, are laborious; ask it
as one select-all list, with an option for others.

**Decided.** A module, `ybm_ai_tools`: Pew's TCHATSPEC question ("Which of the
following artificial intelligence (AI) chatbots do you ever use?") with Pew's
six chatbots in Pew's order, Snapchat's My AI and "Something else", named in a
box; asked of users, straight after how often they use them. The seven
`ybm_ai_chatbots.tool_*` questions (D-88) are archived: their answers stay in
21.0.0 and 22.0.0's data. A select-all list tends to give lower percentages
than Pew's Yes/No per chatbot, so comparisons with Pew's chatbot figures are
made with care; the provenance record says so. The other Pew grids (what
chatbots are used for, school tasks) stay one screen per row, as Pew asks them.

### What AI chatbots are used for, as one list; "No" (2026-11-11, D-94)

**Asked.** The PI: the eight Yes/No screens on what chatbots are used for
should be one list to tick, with an option for something else, like D-93's
chatbots; and "No, not really" is a poor answer on whether adults have talked
to them about AI: "No" is better.

**Decided.** A module, `ybm_ai_uses`: Pew's TCHATWHY question in Pew's words
("Have you ever used artificial intelligence (AI) chatbots for the
following?"), its eight uses in Pew's order as one select-all list, and
"Something else", described in a box; asked of users, after which chatbots.
The schoolwork questions now follow "Get help with schoolwork" in that list,
and "why talk to a chatbot rather than a person" follows "Get emotional support
or advice" in it or a chatbot having felt like a friend (studio-ops `show-if`,
now able to take any of several answers). The eight `ybm_ai_chatbots.for_*`
questions are archived; their answers stay in 21.0.0-23.0.0's data. As with
D-93, select-all figures may run below Pew's Yes/No ones. The adults question's
last answer reads "No" (studio-ops `relabel-option`): same value, so answers
before and after combine.

### Record linkage, as the pupil reads it (2026-11-12, D-95)

**Asked.** A review of the linkage process (passed on by the PI) found the
school survey's consent screen did not say which records are linked, what study
information goes with them, how the matching keeps names from researchers, that
pupils of 16 or over decide for themselves, what stopping means, or their
rights; that the ban question's context and the safeguarding wording should be
the parents' and the website's own; and that participants should read
"survey", not "questionnaire".

**Changed (school survey).**
- The consent screen's explanation names the records (GP, hospital, community
  and mental health services including CAMHS, and Department for Education
  records on attendance, results and special educational needs) and the study
  information linked (EEG, the attention task, survey answers and, where shared,
  a parent's answers and screen-time screenshots); says the University keeps
  names apart and an independent organisation does the matching; that under 16
  linking is part of taking part unless a parent or carer opted the child out,
  and at 16 or over the young person decides; and that stopping means no
  further linking, while results already worked out are about large groups.
- `record_linkage` becomes "I understand…" for everyone, adding that pupils of
  16 or over are asked separately. A module, `ybm_linkage_choice`, asks them,
  after the identity questions and only if their date of birth makes them 16 or
  over: "Yes, link my records" / "No, don't link my records", required. A no,
  or a sitting that ends before the question, leaves the pupil out of the
  linkage list. The "kept separately… not identifiable" statement
  (`no_identification`) already sat before the identity questions and covers
  reports, so it stays as it is.
- The information panel gains YOUR RIGHTS (see, correct or delete; the ICO) and
  says who decides about linking at which age.
- "Why your answers matter" says the website's words: answers aren't read
  straight away; tell a researcher, a teacher or an adult you trust; Childline
  0800 1111.
- The ban support question carries the parents' line above it, word for word
  (the answer labels already matched the parents').
- The survey's title reads "survey", not "questionnaire".

**Not added.** A Yes/No statement on being contacted if linkage changes: the
survey holds no contact details for pupils, so a yes could not be acted on.
Contact for linkage stays Dr Sarmad Ali, as elsewhere in the survey and the
amendment.

**For the linkage procedure.** Before names go to Connected West Yorkshire,
leave out pupils with `linkage_agree_16` = 2, and 16+ pupils with no answer.

### RCADS-25 back (2026-11-15, D-96)

**Asked.** The PI: approval has been given to bring RCADS-25 back into the
school survey.

**Changed.** The 25 questions archived on 6 November 2026 (after a pupil's
disclosure, D-85) are restored where they were: in "How you've been feeling",
straight after SWEMWBS, with the same IDs, variables and answer codes, so
answers join up with sittings from 18.0.0 and earlier. Restoring one restores
its whole block (studio-ops `restore --items rcads25.q1`). The tap-a-word
explanation of "Nothing is much fun anymore" (D-79) comes back with it. Since
it was removed, the safeguarding wording has changed (D-85, D-95): pupils are
told answers aren't read straight away, to tell a researcher, a teacher or an
adult they trust, and are given Childline; nobody reviews RCADS answers during
a session (D-11). The amendment documents say RCADS-25 is reinstated with
approval.

### Start is always new; carrying on is its own button (2026-11-16, D-97)

**Asked.** The PI: the code typed at the start is a group code, yet typing it
put pupils into "Welcome back" whenever anyone in the group had left a survey
unfinished on that iPad. Only a matching name and date of birth should mark
someone as returning; better still, the start screen should offer carrying on
separately from starting.

**Changed (participant app).** Start always starts a new sitting: a code no
longer looks for unfinished ones. Under it, "Carry on a survey I started" asks
for the first name and date of birth, then checks every unfinished sitting
under that code on this iPad (newest first, each drawn with its own release)
and opens the one whose date of birth, and first name where it holds one,
match. Nothing of any sitting is shown before that. No match counts as a wrong
try against the code on this iPad; the third locks carrying on under it until
staff allow it in the panel, as before (D-74). A locked code never stops
anyone starting. The "I'm new — start a new survey" button (D-77) is gone from
that screen, since pupils who are new press Start.

**Consequences.** A sitting stopped before the date of birth (or holding no
date of birth) cannot be carried on by a pupil; staff can still carry it on
from the panel (D-73), or the pupil starts again. Resuming under the
release a sitting started with is unchanged (`sittingsToResume`).

### Hairstyle on the day, after hair type (2026-11-16, D-98)

**Asked.** The EEG team: hair type records the hair's own texture, not how it
is worn, so braids, cornrows, extensions and weaves, which change how the EEG
cap fits and the recording's quality, were not captured. The PI asked if the
hair type options came from a standard scale.

**Decided.** A new question straight after `ybm_eeg_practical.hair_type`, in the
module `ybm_hairstyle` (study-written, provenance recorded): "How is your hair
today?", choose all that apply: loose or down; tied up or back; braids or
cornrows; twists or locs; extensions, a weave or a wig; very short or shaved;
something else. (Replaced by picture options before it was published: D-99.) Hair type's own lede now says to pick the hair's own
texture if it is braided or has extensions. Head coverings are not asked about
(they could reveal religion); staff note them on the day if needed.

**On the hair type options.** They follow the 1a-4c (Andre Walker) hair typing
system, a hairdressing classification,
not a validated research measure.

**Ethics.** A minor change, covered by the chair's clearance (D-90).

### Hairstyle as pictures, one per style (2026-11-17, D-99)

**Asked.** The PI: D-98 did not do the job. Thick cornrows, a weave and
extensions were folded into shared text options ("braids or cornrows";
"extensions, a weave or a wig"), and they should simply be picture options.

**Decided.** "How is your hair today?" is now a grid of picture tiles, any
number of which can be ticked, each drawn from behind (no face or skin shown):
loose or out; tied up; thick cornrows; thin cornrows; braids; twists; locs;
a weave; extensions; a wig; very short or shaved; and "Something else" with
no picture. Thick and thin cornrows are separate because row width changes how
far the electrodes are from the scalp; a weave, extensions and a wig are
separate because each sits differently under the cap. Each tile has a short
description below its label (e.g. "Hair sewn or woven in"), and the screen
reader reads label and description; the pictures are decorative, as the hair
type pictures are. A ticked tile shows a tick as well as its colour.

**Data.** New option list `scale.hairstyle_worn` and new variable
`hairstyle_today` (instrument `ybm_hairstyle`). The D-98 question
(`hairstyle`, `scale.hairstyle`) was in the YBM draft only, never published,
so no answers exist under it; it is archived in the draft rather than reused,
so its name can never hold answers to a different list of options.

**Code.** Multi-choice questions whose options carry pictures are shown as
tiles (`apps/participant/src/components/controls/MultiChoice.tsx`); the
drawings are in `apps/participant/src/components/illustrations.tsx`.

**Ethics.** A minor change, covered by the chair's clearance (D-90).

### A quicker start on the iPad: no scrolling, just Next (2026-11-17, D-100)

**Asked.** The PI, from participants finding the survey tedious: drop the
screen that explains why answers matter, and make the start of the survey
something a child can get through by tapping Next, with no scrolling on the
iPad.

**Found.** On an iPad (810×1080 and 820×1180, either way up) the welcome
screen ran 470–740 px past the bottom and the consent screen 1,400–1,700 px:
both had to be scrolled before anyone reached a question.

**Decided.**
- "Why your answers matter" (`ybm_intro_consent.why_it_matters`, D-30) is
  archived in the YBM draft. Its last paragraph is not lost: the support
  message (questions about feelings can be skipped, Childline 0800 1111,
  answers are private, the safety exception) moves to the new "The questions"
  screen. The rest (no right or wrong answers; rushed answers make the
  research less true) is dropped.
- The welcome text and the explanation above the consent statements are split,
  word for word, into short information screens, each one tap of Next:
  welcome and EEG; the questions (with the support message); keeping your
  answers private; taking part is your choice (with the ethics reference);
  linking your records; how linking works; your choice about linking; how long
  linking lasts. Two phrases change to fit: "we explain this on the consent
  screen" becomes "on the next few screens", and "as the statements below say"
  becomes "as the consent statements say". The line under the consent heading
  is now "These cover the linking on the last few screens."
- A consent set of more than three statements is shown one statement at a
  time ("Statement 2 of 8"), larger; ticking one moves straight to the next,
  and the screen moves on once all are ticked, as before. "Previous statement"
  goes back. The answer recorded is unchanged: the same statements, the same
  variable. This applies to every survey's long consent set.

**Checked.** With the draft as revision 148, every screen from the welcome to
the first name fits without scrolling on a 10.2" and a 10.9" iPad in both
orientations, and on an iPad mini upright. On an iPad mini held sideways the
first welcome screen and the consent screen still run a few lines over. The
start screen's study-code page is unchanged: the browser-only "Add to Home
Screen" note can push it a few lines over in landscape, and the installed app
does not show that note.

**Ethics.** No consent wording, statement or procedure changes; the same
approved text is shown on more, shorter screens. A minor change, covered by
the chair's clearance (D-90).

### A swipe anywhere on the iPad scrolls (2026-11-18, D-101)

**Reported.** The research team: on the iPads a page only scrolls if you swipe
in the middle of the screen; swiping on either side does nothing. Many
children struggle with this, and some keep trying without asking for help.

**Cause.** The app was a 720px column centred on the screen, and each screen
scrolled inside that column. An iPad is wider than 720px either way up (810 to
1180px), so the strips either side of the column, 45px each upright and up to
230px each sideways, belonged to nothing that scrolls.

**Decided.** The app now spans the whole screen and each screen scrolls edge
to edge; a side gutter keeps the text, buttons and headings exactly where the
column put them (`.app`, `.screen` and `.status-strip` in
`apps/participant/src/styles.css`). Checked on 810×1080, 1080×810 and
1180×820: before, a swipe 12px from either edge did not scroll and one in the
middle did; after, all three scroll, and screenshots of the screens are
otherwise unchanged. Phones are unaffected (the gutter is the same 1.75rem
there). `e2e/ipad-swipe.spec.ts` checks it, and fails on the old layout.

**Ethics.** No change to what participants are asked or told.

### The under-16 ban: what should happen, and getting round it (2026-11-19, D-102)

**Asked.** The PI: two more questions among the pupils' ban questions (D-92):
after "How much do you support or oppose…", which one of a set of rules is
closest to what they think should happen for under-16s; after "If the ban goes
ahead, what effect…", how many people their age would find a way round it.

**Decided.** A module of its own, `ybm_under16_ban_views`, so the two
published D-92 questions keep their IDs and columns, placed in the draft so
the four read: support, should happen, effect, get round.
- `under16_ban_should_happen` (`scale.ban_should_happen`): no new rules; only
  for a set time each day; some apps but not others; not at all; something
  else; I don't know. The PI's "other (type in)" is "Something else", followed
  by "What do you think should happen?" (`under16_ban_should_happen_other`,
  free text, only when it is chosen), as the survey asks for other typed
  answers. Unordered: a time limit and an app limit are different rules.
- `under16_ban_get_round` (`scale.ban_get_round_5_dk`): none, a few, about
  half, most, almost all (1-5); 6 = I don't know.
Wording otherwise as the PI gave it. Asked of everyone.

**Ethics.** A minor change, covered by the chair's clearance (D-90).

### The Short Grit Scale in the social media break study (2026-11-21, D-103)

**Asked.** The PI: add the 8-item grit scale to the social media break study,
in the right place.

**Decided.** The Short Grit Scale (Grit-S; Duckworth & Quinn, 2009) is added to
the library as a validated questionnaire, `grit_s`, from Duckworth's own 8-item
sheet ("8-item Grit 4.pdf", © 2013 Angela Duckworth, linked from
angeladuckworth.com), read on 2026-11-21: her directions, the eight items in
order and the five answers (very much like me … not like me at all) word for
word, one statement per screen. Variables `grit_s_q1` … `grit_s_q8`, coded
1 = very much like me … 5 = not like me at all.

**Scoring** (`score.grit_s`, as the sheet): items 2, 4, 7, 8 reversed so
"very much like me" scores 5; items 1, 3, 5, 6 as coded; grit = the mean of
all eight (1 = not at all gritty, 5 = extremely gritty), and only with all
eight answered, as the sheet divides by 8. Consistency of interest (1, 3, 5,
6) and perseverance of effort (2, 4, 7, 8) means as Duckworth & Quinn's two
factors. Marked unverified, like every scoring rule, until the team checks it.

**Licence.** Duckworth's site: no restrictions on non-commercial use for
research, translation or education; not for reproduction in books, magazines
or other outlets, or commercial use. She also says it is for research and
self-reflection, not for decisions about individuals.

**Where.** In the break study's last section ("Right now"), straight after
the 12-item BIS/BAS, the survey's other trait questionnaire.

**Ethics.** Adding a questionnaire to the break study is a change to its
materials; whether it needs an amendment for that study is for the PI to
confirm.

### ADHD and neurodevelopmental conditions, and the ASRS-5, for the break study (2026-11-24, D-104)

**Asked.** Michelle (break study), via the PI: two self-report questions,
"Do you have ADHD?" and "Do you have any other neurodevelopmental condition,
other than ADHD (e.g. autism, dyslexia, dyspraxia)?" (formally diagnosed /
self-identified / seeking or awaiting assessment / no / prefer not to say),
with "If you're happy to, please say which:" after a yes to the second; the
ASRS-5 (adult ADHD screener, supplied as a PDF); and a check that ADHD
medication is accounted for.

**Decided.**
- `ybm_neurodevelopment` (study-written): her two questions word for word
  (`nd_adhd`, `nd_other_condition`, `scale.condition_status_5`); "please say
  which" (`nd_other_condition_which`, free text, optional) after formally
  diagnosed or self-identified. For medication: "Are you currently
  prescribed medication for ADHD?" (with common examples), asked after any
  yes or awaiting assessment, and "Have you taken your ADHD medication today,
  before this session?", since stimulant medication can change performance on
  the lab tasks (`nd_adhd_medication`, `nd_adhd_medication_today`, Yes / No /
  Prefer not to say). None is required: special-category health data.
- The existing medication question's example becomes "For example,
  antidepressants or ADHD medication." in the break study draft, so ADHD
  medication is not left out of it.
- In the break study draft: after the medication question in "About you".
- `asrs5` (ASRS-5; Ustun et al., 2017) is in the library: the six questions
  and the five answers (Never 0 … Very often 4) word for word from the
  supplied form; the form's clinician-facing instructions become a plain line
  for the participant. **Not yet in the draft**, for two reasons:
  1. Terms of use: © NYU and Harvard (CIDI-5.0); Harvard's ASRS page could
     not be read (unavailable), so it is marked `permission_required`, which
     would stop the whole draft being published.
  2. Scoring: the paper says the scale was built with "optimal integer
     weights" (RiskSLIM), so its screening score is a weighted sum with a
     cut-point, not the plain 0-24 total. `score.asrs5` is a provisional plain
     total, unverified, until the weights are taken from the paper or the
     Harvard/NYU scoring sheet.
  Once both are confirmed it can go into the "How you've been feeling"
  section after the PHQ-4. The break study is for 18-24 year olds, so the
  adult-only ASRS-5 fits.

**Access.** Michelle could not open the survey in the Studio. Both people on
the break study's Studio list are admins and project owners, so she is most
likely signed in with an account not on the list; an admin adds her address
in the Studio.

**Ethics.** New health questions (special-category data) in the break study:
for the PI to confirm with its ethics approval and data protection
assessment.

### Generative AI questions from Born in Bradford's Age of Wonder (2026-11-26, D-105)

**Asked.** The PI, after comparing YBM's AI questions with Yap et al. (2026),
Wellcome Open Research 11:525 (Age of Wonder 2024/25, Bradford, ages 12-15):
add Age of Wonder's trust and verification questions and the purposes YBM's
list lacks, for AI users only, in the quickest way to get through them.

**Source.** The Age of Wonder 2024/25 Young People's questionnaire on OSF
(doi.org/10.17605/OSF.IO/SQMDR), items 433-446. YBM already covers getting
information, schoolwork, advice, social reasons and images as "ever used"
(ybm_ai_uses); it lacks checking work (434), generating new ideas (435) and
writing code (437), trust (441) and verifying answers (442). The four
usefulness-by-subject items (443-446) were not chosen.

**Decided.** A module, `ybm_ai_aow`, straight after "Have you ever used AI
chatbots for the following?" (and its "something else"), asked only when
ai_use = yes:
- "How often do you use generative AI tools (e.g. ChatGPT) to check your
  work?" / "… to generate new ideas?" / "… to write code?" (Daily … Never,
  1-5, `ai_aow_check_work`, `ai_aow_new_ideas`, `ai_aow_write_code`). Age of
  Wonder asks these as rows under one heading; on the iPad each row becomes
  the question, and the heading's definition of generative AI is shown once,
  above the first (spelling corrected).
- "How much do you trust generative AI (e.g. ChatGPT)?" (Entirely …
  Not at all, `ai_aow_trust`) and "When using generative AI (e.g. ChatGPT),
  how often do you verify the answers it provides you?" (Almost always …
  Never, `ai_aow_verify`), word for word.
Codes as Age of Wonder's, so answers line up with Bradford's. Each is one
tap and moves on by itself: five taps for a chatbot user, nothing for anyone
else.

**Note.** YBM's own trust question (`ai_trust`, D-72, 4 points) stays, later
in the section; the two differ in wording and scale. Dropping it is the PI's
call.

**Ethics.** A minor change, covered by the chair's clearance (D-90).

### Hairstyle in the break study; linkage consent deferred in YBM (2026-11-26, D-106)

**Hairstyle.** The PI: the break study, which also records EEG, asks the
hairstyle question too. `ybm_hairstyle` (the picture tiles, D-99) goes in its
draft straight after hair type, and its hair type line becomes YBM's ("Pick
the one closest to your own hair, even if it is braided or has extensions
today — it helps us fit the EEG cap. Choose just one."). Break study draft
revision 324, not yet published.

**Linkage (recorded, done by the team in the Studio).** YBM 26.0.0 makes
clear that consent for record linkage will be asked for later, not now: the
welcome has one "Linking your records: not now" screen; the other linking
screens (D-100) and the 16+ linkage question (`linkage_agree_16`, D-95) are
archived, restorable. For the dashboard's identifying-information export, the
`linkage_choice_16_plus` column is therefore blank for sittings under 26.0.0
on; answers given under earlier releases keep theirs. The record linkage
consent, when it is asked, will need its own procedure for the linkage list.

### Hairstyle: cornrows into twists (2026-12-01, D-107)

**Asked.** The PI, with a photo: flat cornrows over the front and top of the
head running into twists that hang at the back. Is it covered, and if not, add
a picture in the style of the rest.

**Found.** Only by ticking two tiles ("Thin cornrows" and "Twists"); nothing
showed the combined style, so a participant may tick one, or neither.

**Decided.** A thirteenth option, "Cornrows into twists" ("Flat rows at the
front, twists or braids at the back"), code 13, shown after "Thin cornrows";
drawn like the others, from behind: rows over the top of the head, twists
hanging below. `scale.hairstyle_worn` 1.1.0; codes 1-12 unchanged. Ticking it
with or without the separate cornrows and twists tiles are all valid answers:
analysis should treat 13 as implying both. studio-ops `add-option` now takes
the line under the label (text), a picture (field) and where it goes (after).
In the YBM and break study drafts.

**Ethics.** A minor change, covered by the chair's clearance (D-90).

### Hairstyle: the fuller set, in families (2026-12-01, D-108)

**Asked.** The PI: the list still misses common styles; add them all, make the
pictures smaller if needed, and put them in an order that makes sense.

**Decided.** Six more picture tiles, codes 14-19: afro; half up, half down;
high bun or top knot; puffs or two buns; one or two plaits; bantu knots. With
D-107's "Cornrows into twists" that is 18 pictured styles and "Something
else". Shown least hair to most, in families: very short; loose or down, afro,
half up; ponytail, high bun, puffs, plaits, bantu knots; thick cornrows, thin
cornrows, cornrows into twists; box braids, twists, locs; a weave, extensions,
a wig; something else. Codes stay in the order options were added, so the
order shown is not the order of the codes.

**Three options are narrower from this version, and the data must be read
that way.** Under 26.0.0 (pictures first live): 1 "Loose or out" included an
afro, now 14, and reads "Loose or down"; 2 "Tied up" (ponytail, bun or puff)
now reads "Ponytail", with high buns 16 and puffs 17; 5 "Braids" included
plaits, now 18, and reads "Box braids". The "tied" picture is redrawn as a
ponytail. `scale.hairstyle_worn` 1.1.0 records this in its scoring note.

**Beads and clips.** A separate yes/no straight after, `hair_accessories`
(module `ybm_hair_accessories`): "Do you have beads, clips or other hard
accessories in your hair today?"

**Fit.** A pictured set of more than 12 is laid out denser (46px pictures,
smaller type) and wider than the text column, and an option with no picture
is a slim bar beneath. All 19 fit without scrolling on 10.2" and 10.9" iPads
either way up and an iPad mini upright; an iPad mini sideways runs about 60px
over, and phones scroll, as before. Head coverings are still not asked (D-98).

**Tools.** studio-ops: `relabel-option` takes the line under an option
(label); `reorder` with item orders a question's options by value.

**Ethics.** A minor change, covered by the chair's clearance (D-90).

### Withdrawal on the day: a researcher deletes a sitting from the iPad (2026-12-03, D-109)

**Asked.** The research team: some children get half way, decide they do not
want to carry on, and want what they have completed deleted. The PI: true
deletion, staff only; and bear in mind that the same child may come back later
that day or another day and complete the survey then.

**Before.** A researcher could end a sitting from the staff panel, which keeps
the answers; removing them was an email to the team and nothing in the
platform performed it (docs/14 §2.1). And a half-finished sitting is not only
on the iPad: a copy is uploaded as the child goes (checkpoints), so deleting on
the iPad alone would leave the study's copy.

**Decided.**
- **On the iPad.** The staff panel (five taps on the progress bar) gains
  "Delete their answers…", below "End the sitting". A second screen says what
  is deleted and that it cannot be undone, and the researcher types DELETE.
  The sitting, its whole log, and its upload records are then deleted in one
  write, leaving only a notice for the study: the sitting's id, the study
  code, the survey, how far it had got and the time. The participant sees
  "Your answers have been deleted", with a line for the researcher saying
  whether the study's copy has gone yet.
- **To the study.** The notice goes to the same address as sittings, at once
  and then whenever the iPad is online, until the study confirms. Only the
  iPad a sitting was answered on can withdraw it.
- **In the study's database** (`apps/functions/src/withdrawals.ts`). In one
  transaction the sitting and its chunks are deleted and a stub is written at
  `studies/{study}/withdrawals/{sessionId}`; then its MyStory run and
  recordings, any quarantined copy and its twin assignment are deleted. The
  stub holds no answers: study code, survey, counts, times, device. While it
  exists nothing is stored under that sitting's id again, so a copy still in
  flight, or in a handover file, is refused and not kept.
- **Taking part again.** Everything is keyed by the sitting, never the
  participant or the code. Starting with the same code afterwards is a new
  sitting from the first question, stored and counted as any other.
- **Dashboard** (its docs/02). The summary, review and notes for the sitting
  are removed and the removal audited; the Overview shows how many sittings
  were withdrawn on the day. Withdrawn sittings are in no other figure or
  export.

**Not undone by this.** An export already downloaded keeps what it held. A
dashboard server that had the study in memory may hold the sitting for up to
five minutes more. A build with no study configured (the public preview)
deletes locally and keeps the notice.

**The one-month email route** (consent statement) is unchanged, and still
done by hand for sittings already handed over.

**Ethics.** This performs, on the day, the withdrawal the consent wording
already promises; no change to what participants are told or asked.

### The DAFI, and an online survey of name, date of birth and the DAFI (2026-12-14, D-110)

**Asked.** A new survey to be done online: the name and date of birth as in
YBM, then the Digital Activities and Feelings Instrument (DAFI) from the DIORA
study (KCL IoPPN and LSE).

**Licence.** CC BY-NC-SA, research use only, under DIORA's terms of 23 October
2024. The PI holds permission through collaboration with the DIORA team. The
terms the study takes on: acknowledge the DAFI with the citation DIORA give;
send diora@kcl.ac.uk the DAFI subscale results when the research is done;
**publish nothing using the DAFI before DIORA's validation paper is
published**; consider pooling anonymous data. The library records it as
permission held, not modifiable.

**Decided.**
- **Two library questionnaires**, because the DAFI is two sections with their
  own instructions: `dafi_activity` (20 statements, "My online activity") and
  `dafi_feelings` (24 feelings, "How it made me feel"), with one answer scale
  `scale.dafi_frequency_5`, coded 0 (never) to 4 (at least every day) as the
  user guide codes it. The words are the sheet's. The survey shows one
  statement per screen, as it shows every questionnaire, so each screen
  repeats the section's question above the statement (on the sheet, the
  question heads the grid). A feeling such as "Calm" on its own would
  otherwise mean nothing.
- **Scoring** (`score.dafi_activity`, `score.dafi_feelings`): each subscale
  is the mean of its items, as the guide says. Activity: risky content (3, 4,
  8, 12, 13, 19, 20), risky interactions (9, 11, 17, 18), leisure (1, 10, 14),
  social engagement (2, 5, 7), social comparisons (6, 15, 16). Feelings:
  positive (1, 2, 3, 6, 8, 9, 13, 15, 17, 19, 21, 23), negative self (5, 7,
  10, 11, 12, 16, 20), negative stress (4, 14, 18, 22, 24). The guide gives no
  rule for missing answers, so a subscale needs all its items.
- **A discrepancy in the guide, to raise with DIORA.** Its bullet list says
  negative stress has five items but lists four (4, 14, 18, 24), and says the
  feelings section has 20 items when it has 24. Its table puts Upset (22) in
  negative stress. The scoring follows the table.
- **The survey.** A new survey in the `ybm` study space, so a participant's
  ID (from name and date of birth, D-52) joins their YBM sittings: the YBM
  identity module with its home address archived, then the two DAFI
  sections. Opened by its participant link on the person's own phone or
  computer. A new command, `new-survey` in the Studio housekeeping workflow,
  makes it as the Studio's "New survey" button does: an empty draft and
  nothing published.
- **For the team before publishing.** The welcome screen's words, any
  consent or information screen for someone doing it alone at home (the YBM
  workshop consent is written for a classroom with a researcher there), the
  participant code on the start screen, and the age limits.

**Ethics.** The DAFI is a new measure, and the survey is a new route
(unsupervised, online). Both go to the ethics chair before it is fielded.

**Update (2026-12-14): its own study space, no code, and a fix to links.**
- **Its own study space**, at the PI's request, rather than a second survey
  beside the standard YBM one: study `ybm_online_dafi`, survey `online_dafi`.
  The participant ID is made from name and date of birth the same way in
  every study (D-52), so sittings still join to YBM's. A new workflow
  command, `new-study`, makes a study space as the Studio does and copies the
  default study's Studio list onto it.
- **No participant code.** People open the link on their own phone or
  computer, and nobody hands out a code. A survey whose code rule is removed
  (`no-code`) starts straight away: the start screen has no code box, and the
  sitting carries the study code `ONLINE`. "Carry on a survey I started"
  still works, by name and date of birth. The Studio's check now warns about
  a survey with no code rather than refusing to publish it. Surveys with a
  code rule (every iPad survey) behave exactly as before.
- **A fix: links to a second survey in the default study.** The app asked
  for a registry document for any survey other than the default, but the
  default study (`ybm`) has none (docs/16 §11.3 says it needs none), so such
  a link was refused as "no such study in this project". The registry is now
  optional for every survey in the default study.

**Update (2026-12-14): welcome and consent, as built.** The survey
(`ybm_online_dafi` / `online_dafi`) is a copy of live YBM 28.0.0
(`new-survey` from a published version), so the welcome, information and
consent screens are the approved ones, with every other questionnaire
removed and the DAFI added in a section titled "Being online". Only what is
untrue online was changed, each with `replace-text`, recorded in the draft's
history:
- Welcome: "Yorkshire Brain Map School Workshop" becomes "Yorkshire Brain
  Map: online questions", and the EEG paragraph is replaced by a line saying
  the questions are about being online, answered on their own device.
- "How we look after your information": no EEG recording, iPad or home
  address; answers go securely to University of Leeds storage; withdrawal
  "within one month of doing this survey" (was "of the workshop").
- The questions screen loses "In addition to EEG…"; "Keeping your answers
  private" asks for name and date of birth only; "Taking part is your
  choice" says to close the page to stop, about 10 minutes (was 20), and
  questions go to Dr Sarmad Ali by email.
- Consent statements: word for word except "name, date of birth and address"
  becomes "name and date of birth", and "within one month of the workshop"
  becomes "within one month of completing this survey".
- The YBM identity module is unlocked with its reason recorded (the address
  is archived; name and date of birth, which make the participant ID, are
  unchanged). No participant code. The draft passes the Studio's checks.
- An earlier draft, `ybm` / `ybm_dafi_online`, made before the move to its
  own study space, is unpublished and unused.

**Ethics.** These are factual changes to approved consent for a new,
unsupervised route; they go to the ethics chair with the DAFI before the
survey is fielded.

### Two young people with the same name and date of birth (2026-12-22, D-111)

**The gap.** From r8.0.0 the participant ID is made from first name, last
name and date of birth (D-52). Two different young people who share all three
get the same ID, and their answers were merged without any warning. The
existing clash check compared first names under one secret code, which an ID
made from the name can never trip.

**Decided.**
- **The ID stays as it is.** Changing how it is made would break every link
  already made between sittings.
- **Clashes are found from the sittings** (`sittingClashes` in
  `packages/store/src/ingest.ts`), reported in the same list as the twin check
  (`collisions`, now with `reasons`), so the export's log, the researcher
  tool and the dashboard all see them:
  - `overlapping_sittings`: two of the young person's own sittings under one
    ID were being answered at the same time (overlapping by more than two
    minutes, to allow for iPad clocks). Nobody answers two at once.
  - `different_sites_same_day`: sittings under one ID at two different sites
    (the letters of the study code) on the same day. Online sittings (study
    code `ONLINE`, D-110) are not a site.
  - A parent's or teacher's report about the young person is not compared:
    it is filed under their ID and may be answered at the same time.
- **A person decides.** The researcher tool lists each flagged ID with why.
  "Separate them" gives the sittings their own IDs, as for twins. "They're the
  same person" assigns each sitting back to that ID, and a clash between
  sittings all assigned to their own ID is not reported again.
- **Considered and not used:** the home address, which differs for the same
  person who moves or has two homes (why it was left out of the ID, D-52),
  and is not asked in the online survey. A tie-breaker question (such as a
  parent's initial) would make clashes rarer still but adds a question and
  needs ethics approval; not added.

**Ethics.** No change to what participants are asked or told.
