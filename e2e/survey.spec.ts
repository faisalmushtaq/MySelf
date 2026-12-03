import { expect, test, type Page } from "@playwright/test";
import { openStaffPanel } from "./support/staff.js";
import { accepted, advance, chooseDate, DATE_DAY, installClock, position, settle } from "./support/walker.js";
import { hasStatementToTick, tickEveryStatement } from "./support/consent.js";

/**
 * A sitting, from the start screen to a file a researcher can read.
 *
 * WHAT THIS IS FOR. The unit suite proves the engine walks, the manifest parses
 * and the sync protocol verifies. None of it touches a rendered screen, a real
 * IndexedDB, the AES round trip through it, the service worker, or resuming after
 * a reload — and those are where a lost morning actually comes from.
 *
 * THE WALKER IS DELIBERATELY GENERIC. It answers whatever control the screen
 * happens to present rather than knowing the YBM questionnaire, so a change to
 * the composition, a new response type, or a reordered section does not break it.
 * A test that had to be edited every time an instrument changed would be deleted
 * within a month, and the point of this one is that it keeps running. How it reads
 * where it is and moves on is shared with the other suites, in `support/walker.ts`.
 */

const CODE = "NDC0042";
/** Long rather than fiddly, which is what the app asks for. */
const PASSPHRASE = "six brown otters reading";

/** The status line is the app's own claim about connectivity. */
const statusText = (page: Page) => page.locator(".status-text");

async function startSitting(page: Page, code = CODE): Promise<void> {
  await page.goto("./");
  await expect(page.locator("h1.brand")).toHaveText("MySelf");
  await page.locator("input.code").fill(code);
  await page.locator("button.next.big").click();
  await expect(page.locator(".survey, .screen.checkin")).toBeVisible();
}

/**
 * Answer one screen, whatever kind it is.
 *
 * Returns false when there is nothing here to answer — a consent or information
 * screen — which is not a failure, just a screen that only needs Next.
 */
async function answerCurrentScreen(page: Page): Promise<boolean> {
  // A consent statement set needs EVERY statement ticked — each one is required —
  // so it comes first, and the count is re-read rather than assumed.
  if (await hasStatementToTick(page)) {
    await tickEveryStatement(page);
    return true;
  }

  // Single choice, in any of its presentations: tiles, spectrum, chips, cards.
  if (await chooseAnOption(page, '[role="radiogroup"] button:visible')) return true;

  /**
   * A multi-select of options — "tap everything that applies".
   *
   * Several, not one: some of these items hold a second step that only opens for
   * the options chosen in the first, and a walk that ticked a single box would
   * never see it. Three is enough to exercise that without labouring the point.
   */
  // `.card` and `.chip` are two presentations of the same thing: the app-grid item
  // uses chips, the option list uses cards, and a walker that knew only one of
  // them stopped dead on section seven.
  const cards = page.locator('[role="group"] button.card:visible, [role="group"] button.chip:visible');
  const cardCount = await cards.count();
  if (cardCount > 0) {
    for (let i = 0; i < Math.min(3, cardCount); i += 1) {
      const card = cards.nth(i);
      if (await card.isEnabled({ timeout: 1_000 }).catch(() => false)) await card.click({ timeout: 5_000 });
    }
    return true;
  }

  const slider = await usable(page, '.survey-body input[type="range"]:visible');
  if (slider) {
    await slider.fill("5");
    return true;
  }

  // The social-ladder item is an SVG with role="slider", driven by pointer events
  // rather than being an input — so it needs a click on the shape itself. The
  // centre lands on a middle rung, which is the answer a real participant is
  // most likely to give anyway.
  const ladder = await usable(page, ".survey-body .ladder-svg:visible");
  if (ladder) {
    await ladder.click({ timeout: 5_000 });
    return true;
  }

  const select = await usable(page, ".survey-body select.picker:visible");
  if (select) {
    const values = await select.locator("option").evaluateAll((options) =>
      options.map((o) => (o as HTMLOptionElement).value).filter((v) => v !== ""),
    );
    if (values[0] !== undefined) await select.selectOption(values[0]);
    return true;
  }

  // A date, before the generic text branch: it is rendered as an `input[type=date]`
  // which reports as a textbox, and filling prose into one silently does nothing
  // while leaving Next disabled. A plausible participant year, not today's.
  if ((await page.locator(`.survey-body ${DATE_DAY}`).count()) > 0) {
    await chooseDate(page.locator(".survey-body"), "2012-05-14");
    return true;
  }

  const text = await usable(page, ".survey-body textarea:visible, .survey-body input.text-input:visible");
  if (text) {
    /**
     * Try values until the app accepts one.
     *
     * Some fields have their own validation — a postcode must look like one
     * (D-52) — and a sentence typed into one is truncated and rejected. Rather
     * than encoding which question wants which kind of value, which would make
     * this test a second copy of the questionnaire, offer a digit, a letter, a
     * West Yorkshire postcode and a sentence, and keep whichever clears the error.
     */
    for (const candidate of ["1", "A", "LS2 9JT", "Something I would say about this."]) {
      await text.fill(candidate);
      if (await accepted(page)) return true;
    }
    // Leave the last attempt in place; `step` will report that nothing moved,
    // which is a more useful failure than a silent skip.
    return true;
  }

  const number = await usable(page, '.survey-body input[type="number"]:visible, .survey-body input[inputmode="numeric"]:visible');
  if (number) {
    await number.fill("1");
    return true;
  }

  return false;
}

/**
 * The first element matching `selector` that can actually be interacted with.
 *
 * Presence is not usability. The survey renders controls that are in the DOM but
 * hidden or disabled — inside a collapsed panel, or waiting on another answer —
 * and acting on one of those spends a timeout and reports a failure that looks
 * like a broken app rather than a walker that picked the wrong element.
 */
async function usable(page: Page, selector: string) {
  const element = page.locator(selector).first();
  if ((await element.count()) === 0) return null;
  if (!(await element.isVisible().catch(() => false))) return null;
  if (!(await element.isEnabled({ timeout: 1_000 }).catch(() => false))) return null;
  return element;
}

/**
 * Pick an option, and if the app objects, pick a different one.
 *
 * Some items are checked against earlier answers rather than on their own: "the
 * month you were born" (to r7.3.0) had to agree with the date of birth given two screens
 * back, and the engine refuses the sitting until it does. That consistency check
 * is a feature, and a walker that always took the first option would be stopped
 * by it every run.
 *
 * So the app's own verdict drives the choice here, exactly as it does for the
 * text fields. Encoding "pick May because the date was in May" would make this
 * test a second implementation of the questionnaire's logic, and the second
 * implementation is the one that goes stale.
 */
async function chooseAnOption(page: Page, selector: string): Promise<boolean> {
  const options = page.locator(selector);
  const total = await options.count();
  if (total === 0) return false;

  for (let i = 0; i < total; i += 1) {
    const option = options.nth(i);
    if (!(await option.isVisible().catch(() => false))) continue;
    if (!(await option.isEnabled({ timeout: 1_000 }).catch(() => false))) continue;
    await option.click({ timeout: 5_000 });
    if (await accepted(page)) return true;
  }
  // Every option refused. Leave the last one selected: `step` will report that
  // the survey did not move on, which names the screen that is stuck.
  return true;
}

/**
 * Answer, advance, and insist that the screen actually changed.
 *
 * SOME CONTROLS ADVANCE THEMSELVES. Tapping a tile or a card can move the survey
 * on without Next being touched — which is right for a child answering a battery
 * of single-choice items, and it means the screen may already have changed by the
 * time this would have clicked anything. Clicking anyway lands on the NEXT
 * screen's Next button, skipping an item; on the last item it lands on the finish
 * screen, where there is no Next at all and the walk reported being stuck one
 * screen short of the end.
 *
 * So the move is checked for before it is asked for.
 */
async function step(page: Page): Promise<void> {
  const before = await position(page);
  await answerCurrentScreen(page);

  // A short grace period for a control that advances itself, and none for a
  // screen that cannot: see `settle`.
  if (await settle(page, before)) return;

  await advance(page);
  await expect
    .poll(() => position(page), { timeout: 10_000, message: `the survey did not move on from ${before}` })
    .not.toBe(before);
}

/** Walk until the finish screen, or until `limit` screens have gone by. */
async function walkToEnd(page: Page, limit = 400): Promise<number> {
  for (let screens = 0; screens < limit; screens += 1) {
    if ((await position(page)) === "finished") return screens;
    await step(page);
  }
  throw new Error(`did not reach the end of the sitting within ${limit} screens`);
}

/** The date `answerCurrentScreen` gives for a date of birth. */
const DOB = "2012-05-14";

/** Walk until the date-of-birth screen has been answered and left. */
async function walkPastDateOfBirth(page: Page, limit = 30): Promise<void> {
  const onDob = async () => (await page.locator(`.survey-body ${DATE_DAY}`).count()) > 0;
  let seen = false;
  for (let screens = 0; screens < limit; screens += 1) {
    // `step` counts the date being read back ("that makes you 14") as moving
    // on, so the screen is only left once the date input itself has gone.
    seen ||= await onDob();
    await step(page);
    if (seen && !(await onDob())) return;
  }
  throw new Error(`did not get past the date of birth within ${limit} screens`);
}

/** As `walkPastDateOfBirth`, giving a real name, so the sitting has initials to check (D-75). */
async function walkPastDateOfBirthAs(page: Page, first: string, last: string, limit = 30): Promise<void> {
  const onDob = async () => (await page.locator(`.survey-body ${DATE_DAY}`).count()) > 0;
  let seen = false;
  for (let screens = 0; screens < limit; screens += 1) {
    seen ||= await onDob();
    const body = (await page.locator(".survey-body").textContent()) ?? "";
    const name = /first name/i.test(body) ? first : /last name/i.test(body) ? last : null;
    if (name) {
      const before = await position(page);
      await page.locator(".survey-body input.text-input:visible").fill(name);
      await advance(page);
      await expect.poll(() => position(page)).not.toBe(before);
    } else {
      await step(page);
    }
    if (seen && !(await onDob())) return;
  }
  throw new Error(`did not get past the date of birth within ${limit} screens`);
}

/** "Carry on a survey I started" with the code (D-97): Start always starts a new survey. */
async function chooseCarryOn(page: Page, code = CODE): Promise<void> {
  // Straight after a reload WebKit can still be mounting the start screen, which
  // clears the box: type the code again until the button takes it.
  const button = page.locator("button.resume-start");
  await expect(async () => {
    await page.locator("input.code").fill(code);
    await expect(button).toBeEnabled({ timeout: 1000 });
  }).toPass({ timeout: 15000 });
  await button.click();
}

/** The check carrying on meets: the first name and date of birth. */
async function carryOnWith(page: Page, dob: string, name = "1"): Promise<void> {
  const check = page.locator(".screen.dob-check");
  await expect(check).toContainText("To carry on, enter your first name and your date of birth");
  await chooseDate(check, dob);
  // The walk gives "1" for the first name, so that is what is typed back (D-75).
  await check.locator("input.first-name").fill(name);
  await check.getByRole("button", { name: "Carry on" }).click();
  await expect(check).toHaveCount(0);
}

/** "Welcome back, … — is this you?" on a staff resume (D-75): yes. */
async function saysItsThem(page: Page): Promise<void> {
  const confirm = page.locator(".screen.is-this-you");
  await expect(confirm).toContainText("Is this you?");
  await confirm.getByRole("button", { name: "Yes, that's me" }).click();
  await expect(confirm).toHaveCount(0);
}

test.describe("a sitting on a device with no study configured", () => {
  test("starts, records answers, and says everything is saved locally", async ({ page }) => {
    await startSitting(page);

    // Four screens in, the app should have written something and said so.
    for (let i = 0; i < 4; i += 1) await step(page);

    const stored = await countStoredEvents(page);
    expect(stored).toBeGreaterThan(0);
  });

  test("survives a reload mid-sitting and resumes where it was", async ({ page }) => {
    // The failure this guards against is the worst one available: a child is
    // halfway through, Safari discards the page or somebody closes the lid, and
    // the sitting starts again from question one.
    await startSitting(page);

    // Past the date of birth, so carrying on needs it (lib/dob.ts).
    await walkPastDateOfBirth(page);
    const where = await position(page);
    const before = await countStoredEvents(page);
    expect(before).toBeGreaterThan(0);

    await page.reload();
    await chooseCarryOn(page);
    await carryOnWith(page, DOB);

    // Resumed, not restarted: the same screen, one sitting, and the log still
    // holds everything from before.
    await expect(page.locator(".survey, .screen.checkin")).toBeVisible();
    expect(await position(page)).toBe(where);
    expect(await countRows(page, "sessions")).toBe(1);
    const after = await countStoredEvents(page);
    expect(after).toBeGreaterThanOrEqual(before);
  });

  test("keeps working with the network cut, which is the normal case in a school", async ({ page, context }) => {
    await startSitting(page);
    for (let i = 0; i < 3; i += 1) await step(page);

    await context.setOffline(true);
    await expect(statusText(page)).toContainText("Offline");

    // Still answerable offline, and still saving.
    const before = await countStoredEvents(page);
    for (let i = 0; i < 3; i += 1) await step(page);
    expect(await countStoredEvents(page)).toBeGreaterThan(before);

    await context.setOffline(false);
    await expect(statusText(page)).toContainText("Online");
  });

  test("reaches the end and hands the whole sitting over as an encrypted file", async ({ page }) => {
    // The one route that has always worked, and the one a researcher relies on
    // when a hall has no usable wifi. If this breaks, a day's fieldwork is
    // stranded on a device.
    test.slow();
    await startSitting(page);
    await walkToEnd(page);

    await expect(page.locator(".screen.finished, .finish")).toBeVisible();

    // Back to a neutral start screen, so the next participant sees nothing of
    // the last one.
    const done = page.locator("button.next.big").first();
    if (await done.count() > 0) await done.click();
    await expect(page.locator("h1.brand")).toBeVisible();

    // The handover panel sits behind five taps on the build line, so a
    // participant cannot wander into it.
    await openStaffPanel(page);

    const exportButton = page.locator("button", { hasText: "Export completed sessions" });
    // Nothing can be written before a passphrase is given: the plaintext file
    // this used to produce is the thing that must not be reachable.
    await expect(exportButton).toBeDisabled();
    await page.locator('.handover input[type="password"]').fill(PASSPHRASE);
    await expect(exportButton).toBeEnabled();

    const download = page.waitForEvent("download");
    await exportButton.click();
    const file = await download;
    const path = await file.path();
    expect(path).toBeTruthy();

    const text = await (await import("node:fs/promises")).readFile(path!, "utf8");
    const envelope = JSON.parse(text) as {
      format: string;
      sittings: number;
      kdf: { name: string; iterations: number; salt: string };
      iv: string;
      data: string;
    };

    expect(envelope.format).toBe("myself.device.export.v1.encrypted");
    // Openable, and carrying the device that wrote it — the whole reason an iPad issues
    // itself an identity at first launch rather than on first upload. Without it a file
    // from a device that never reached the network could not say where it came from, and
    // the same sitting arriving later over wifi would look like a second device.
    const opened = (await (await import("@myself/store")).openExport(envelope as never, PASSPHRASE)) as {
      deviceId?: string;
      sessions: { sessionId: string }[];
    };
    expect(opened.deviceId).toMatch(/^ipad_[A-Z0-9]+$/);
    expect(opened.sessions).toHaveLength(1);
    expect(envelope.sittings).toBe(1);
    expect(envelope.kdf.name).toBe("PBKDF2");
    expect(envelope.kdf.iterations).toBeGreaterThanOrEqual(600_000);

    // Nothing identifying in the clear. The participant code is the obvious
    // thing to check for, because it is what a stray file would be searched for.
    expect(text).not.toContain(CODE);
    expect(text).not.toContain("response.recorded");
    expect(text).not.toContain("session.completed");
    // And it is big enough to actually be the sitting rather than an empty seal.
    expect(envelope.data.length).toBeGreaterThan(2_000);
  });

  /**
   * The worker that lets the survey open in a hall with no signal is registered
   * by the app's own code, not the build plugin's (docs/16 R11: the plugin's
   * registration reloaded the page by itself). A registration that silently
   * stopped happening would look fine online and fail the first offline morning.
   */
  test("registers the service worker that keeps it working offline", async ({ page }) => {
    await page.goto("./");
    const registration = await page.evaluate(async () => {
      const ready = await navigator.serviceWorker.ready;
      return { scope: ready.scope, script: ready.active?.scriptURL ?? "" };
    });
    expect(registration.scope).toMatch(/\/MySelf\/$/);
    expect(registration.script).toMatch(/\/MySelf\/sw\.js$/);
  });

  test("asks the operator to set nothing up, and says where the data stays", async ({ page }) => {
    // Nothing is registered: an iPad with the URL collects and files sittings by
    // itself. So the handover panel must not present a setup step, and on a build
    // with no study behind it — which is what this suite runs — it must say
    // plainly that everything stays on the device rather than implying an upload
    // that cannot happen.
    await page.goto("./");
    await openStaffPanel(page);

    const handover = page.locator(".handover");
    await expect(handover).toBeVisible();
    await expect(handover).toContainText("no study configured");
    await expect(handover).toContainText("stays on this device");

    // No token to paste, and no enrolment to perform. The only password field
    // here is the study passphrase that encrypts the handover file.
    await expect(handover.getByRole("button", { name: /enrol/i })).toHaveCount(0);
    await expect(handover.locator('input[type="password"]')).toHaveCount(1);
  });

  /**
   * The one setup step there is, and the only protection against the loss that
   * would take a whole morning without anybody noticing.
   *
   * WebKit deletes a site's IndexedDB after seven days of the site not being
   * opened. A fielded iPad holding unsynced sittings in a cupboard between school
   * visits is precisely that, and an iOS web app on the Home Screen is exempt.
   * So the app has to ask for it, on the screen the person setting the device up is
   * looking at, and has to stop asking once the data is safe.
   *
   * The browser's answer is stubbed rather than taken as found, because the whole
   * point is the behaviour on a browser that will not promise — which is every
   * iPad, and is not the browser this test runs in.
   */
  test("asks for the Home Screen on a browser that will not promise to keep the data", async ({ page }) => {
    await page.addInitScript(() => {
      // Safari's shape: `estimate()` and nothing else. There is no persistence to
      // be had, so the Home Screen is the only answer and the app must say so.
      Object.defineProperty(navigator, "storage", {
        value: { estimate: async () => ({ usage: 1_000, quota: 500_000_000 }) },
        configurable: true,
      });
    });
    await page.goto("./");

    const note = page.locator("p.setup-note");
    await expect(note).toBeVisible();
    await expect(note).toContainText("Add to Home Screen");
    await expect(note).toContainText("7 days");

    // And the handover panel carries the same warning for the researcher deciding
    // whether this device can be put away.
    await openStaffPanel(page);
    await expect(page.locator(".handover")).toContainText("deleted after 7 days");
  });

  test("says nothing about the Home Screen once the browser has promised to keep the data", async ({ page }) => {
    await page.addInitScript(() => {
      Object.defineProperty(navigator, "storage", {
        value: {
          estimate: async () => ({ usage: 1_000, quota: 500_000_000 }),
          persisted: async () => false,
          persist: async () => true,
        },
        configurable: true,
      });
    });
    await page.goto("./");

    // A warning that is always there is a warning nobody reads, so a granted
    // promise has to actually remove it. The build line is still present, which is
    // what makes this a check on the note and not on the page having rendered.
    await expect(page.locator("p.demo-note")).toBeVisible();
    await expect(page.locator("p.setup-note")).toHaveCount(0);
  });

  /**
   * Correcting one answer at the end must land back at the end.
   *
   * THE BUG: a participant who finished, opened the summary and tapped a question
   * to change it could not get back to the finish screen without walking every
   * remaining question again — pressing Back dropped them out of review mode into
   * the ordinary survey. This drives the real path: both "Back to summary" and the
   * primary button must return to the summary, and the summary must return to the
   * end, ready to hand over.
   */
  test("editing an answer from the summary returns to the summary, not the middle of the survey", async ({ page }) => {
    await installClock(page);
    await startSitting(page);
    await walkToEnd(page);
    await expect(page.locator(".screen.finish")).toBeVisible();

    await page.getByRole("button", { name: /go back to my answers/i }).click();
    const review = page.locator(".screen.review");
    const survey = page.locator(".screen.survey");
    await expect(review).toBeVisible();

    // Tap a question to correct it, then press Back: this is exactly the move that
    // used to strand the participant mid-survey. It must return to the summary.
    await review.locator("button.review-row").first().click();
    await expect(survey).toBeVisible();
    await survey.getByRole("button", { name: /back to summary/i }).click();
    await expect(review).toBeVisible();

    // Saving an edit returns to the summary too — the other way out of an item.
    await review.locator("button.review-row").first().click();
    await expect(survey).toBeVisible();
    await survey.getByRole("button", { name: /^save$/i }).click();
    await expect(review).toBeVisible();

    // And the summary hands back to the finish screen in one step, not a re-walk.
    await review.getByRole("button", { name: /back to the end/i }).click();
    await expect(page.locator(".screen.finish")).toBeVisible();
    await expect(page.getByRole("button", { name: /hand back to the researcher/i })).toBeVisible();
  });

  /**
   * Taking an answer back. A choice cannot be unticked, so a participant who
   * answered and then decided to leave a question blank had no way to: the
   * summary let them change the answer, never remove it. Now an answered
   * question that may be skipped offers "Leave this blank instead", asks once,
   * and records a skip, so the summary shows it as blank.
   */
  test("takes an answer back from the summary, leaving the question blank", async ({ page }) => {
    await installClock(page);
    await startSitting(page);
    await walkToEnd(page);
    await page.getByRole("button", { name: /go back to my answers/i }).click();
    const review = page.locator(".screen.review");
    const survey = page.locator(".screen.survey");
    await expect(review).toBeVisible();

    const rows = review.locator("button.review-row");
    const count = await rows.count();
    let cleared = -1;
    for (let i = 0; i < Math.min(count, 60) && cleared < 0; i++) {
      if (/left blank/i.test((await rows.nth(i).textContent()) ?? "")) continue;
      await rows.nth(i).click();
      await expect(survey).toBeVisible();
      const take = survey.getByRole("button", { name: /leave this blank instead/i });
      if (await take.isVisible()) {
        await take.click();
        // Asked once, with keeping the answer as the other choice.
        await expect(survey.getByText(/take back your answer and leave this one blank/i)).toBeVisible();
        await survey.getByRole("button", { name: /keep my answer/i }).click();
        await expect(take).toBeVisible();
        await take.click();
        await survey.getByRole("button", { name: /^leave it blank$/i }).click();
        cleared = i;
      } else {
        await survey.getByRole("button", { name: /back to summary/i }).click();
      }
      await expect(review).toBeVisible();
    }
    expect(cleared).toBeGreaterThanOrEqual(0);
    await expect(rows.nth(cleared)).toContainText(/left blank/i);
  });
});

/**
 * A shared iPad: one child must not be able to see another's answers by typing
 * their code, by picking up an iPad somebody walked away from, or by finding
 * the staff panel.
 */
test.describe("a shared iPad", () => {
  test("shows no real-looking code on the start screen", async ({ page }) => {
    await page.goto("./");
    const input = page.locator("input.code");
    await expect(input).toHaveAttribute("placeholder", "Type your code here");
    // The format hint's example is not one the study could have issued.
    await input.fill("NDC12");
    await page.locator("button.next.big").click();
    await expect(page.locator(".code-field .error")).toContainText("ABC1234");
    await expect(page.locator(".code-field .error")).not.toContainText("NDC0042");
  });

  test("carries a sitting on only with the date of birth it holds", async ({ page }) => {
    await startSitting(page);
    await walkPastDateOfBirth(page);
    const where = await position(page);

    // Carrying on asks for the first name and date of birth, and shows nothing until they match.
    await page.reload();
    await chooseCarryOn(page);
    const check = page.locator(".screen.dob-check");
    await expect(check).toContainText("To carry on, enter your first name and your date of birth");
    await expect(page.locator(".survey")).toHaveCount(0);

    // "Back" goes back to the start with nothing carried on.
    await check.getByRole("button", { name: "Back", exact: true }).click();
    await expect(page.locator("h1.brand")).toBeVisible();
    await expect(page.locator("input.code")).toHaveValue("");

    // The right date carries on, where it stopped, and Back reaches the answers given.
    await chooseCarryOn(page);
    await carryOnWith(page, DOB);
    await expect(page.locator(".survey")).toBeVisible();
    expect(await position(page)).toBe(where);
    expect(await countRows(page, "sessions")).toBe(1);
  });

  test("tells twins apart: the first name with the date of birth (D-75)", async ({ page }) => {
    await startSitting(page);
    await walkPastDateOfBirthAs(page, "Sam", "Khan");
    const where = await position(page);

    // Her twin: the same code (swapped cards), the same birthday, her own name. Refused, and nothing shown.
    await page.reload();
    await chooseCarryOn(page);
    const check = page.locator(".screen.dob-check");
    await expect(check).toContainText("enter your first name and your date of birth");
    await check.locator("input.first-name").fill("Sara");
    await chooseDate(check, DOB);
    await check.getByRole("button", { name: "Carry on" }).click();
    await expect(check.locator(".error")).toContainText("couldn't find");
    await expect(page.locator(".survey")).toHaveCount(0);
    await expect(page.locator("body")).not.toContainText("Sam");

    // Sam: her name, and her sitting carries on where it stopped.
    await check.locator("input.first-name").fill("sam");
    await check.getByRole("button", { name: "Carry on" }).click();
    await expect(page.locator(".survey")).toBeVisible();
    expect(await position(page)).toBe(where);

    // The staff list shows initials beside the code, and a staff resume asks "is this you?".
    await page.reload();
    await openStaffPanel(page);
    const carryOn = page.locator(".handover").getByRole("button", { name: new RegExp(`Carry on ${CODE}`) });
    await expect(carryOn).toContainText("S.K.");
    await expect(carryOn).not.toContainText("Sam");
    await carryOn.click();
    const confirm = page.locator(".screen.is-this-you");
    await expect(confirm).toContainText("Welcome back, Sam!");
    await expect(page.locator(".survey")).toHaveCount(0);

    // "No, that's not me" opens nothing, and says to check the code.
    await confirm.getByRole("button", { name: "No, that's not me" }).click();
    await expect(page.locator(".code-field .error")).toContainText("check your code");
    await openStaffPanel(page);
    await carryOn.click();
    await saysItsThem(page);
    expect(await position(page)).toBe(where);
    expect(await countRows(page, "sessions")).toBe(1);
  });

  test("offers day, month and year dropdowns as well as the date picker (D-78)", async ({ page }) => {
    await startSitting(page);
    for (let i = 0; i < 30 && (await page.locator('.survey-body input[type="date"]:visible').count()) === 0; i += 1) await step(page);
    const body = page.locator(".survey-body");
    // The picker first; the dropdowns on request; and back.
    await expect(body.locator('input[type="date"]')).toBeVisible();
    await body.getByRole("button", { name: "Choose day, month and year separately" }).click();
    await expect(body.locator('input[type="date"]')).toHaveCount(0);
    // A day the month does not have is refused.
    await body.locator("select.date-year").selectOption("2013");
    await body.locator("select.date-month").selectOption("2");
    await body.locator("select.date-day").selectOption("30");
    await expect(body.locator(".error")).toContainText("has no day 30");
    await body.locator("select.date-day").selectOption("14");
    await expect(body.locator(".date-age")).toContainText("that makes you");
    // Back to the picker, which shows the same date.
    await body.getByRole("button", { name: "Use the calendar instead" }).click();
    await expect(body.locator('input[type="date"]')).toHaveValue("2013-02-14");
  });

  test("lets someone new start their own survey with a code another child left unfinished (D-77)", async ({ page }) => {
    await startSitting(page);
    await walkPastDateOfBirth(page);

    // The next child, with the same code for the day: Start starts their own survey, asking nothing (D-97).
    await page.reload();
    await page.locator("input.code").fill(CODE);
    await page.locator("button.next.big").click();
    await expect(page.locator(".screen.dob-check")).toHaveCount(0);

    // A new survey, and the unfinished one kept beside it.
    await expect(page.locator(".survey")).toBeVisible();
    expect(await countRows(page, "sessions")).toBe(2);
  });

  test("a code shared by a group: each carries on their own unfinished survey, by name and date of birth (D-97)", async ({ page }) => {
    // Two children with the group's code each leave a survey unfinished: Sam
    // several screens further on than Ali.
    await startSitting(page);
    await walkPastDateOfBirthAs(page, "Sam", "Khan");
    const before = await position(page);
    for (let i = 0; i < 6 && (await position(page)) === before; i += 1) await step(page);
    for (let i = 0; i < 4; i += 1) await step(page);
    const saved = await countStoredEvents(page);
    await expect.poll(() => countStoredEvents(page)).toBeGreaterThanOrEqual(saved);
    await page.reload();
    await chooseCarryOn(page);
    await carryOnWith(page, DOB, "Sam");
    const samAt = await position(page);
    expect(samAt).not.toBe(before);
    await page.reload();
    await page.locator("input.code").fill(CODE);
    await page.locator("button.next.big").click();
    await walkPastDateOfBirthAs(page, "Ali", "Shah");
    const aliAt = await position(page);
    expect(aliAt).not.toBe(samAt);
    expect(await countRows(page, "sessions")).toBe(2);

    // Sam carries on hers, though Ali's is newer.
    await page.reload();
    await chooseCarryOn(page);
    await carryOnWith(page, DOB, "Sam");
    expect(await position(page)).toBe(samAt);

    // Ali carries on his.
    await page.reload();
    await chooseCarryOn(page);
    await carryOnWith(page, DOB, "ali");
    expect(await position(page)).toBe(aliAt);
    expect(await countRows(page, "sessions")).toBe(2);
  });

  test("refuses a wrong date of birth, and after three needs staff", async ({ page }) => {
    await startSitting(page);
    await walkPastDateOfBirth(page);

    await page.reload();
    const events = await countStoredEvents(page);
    const check = page.locator(".screen.dob-check");
    await chooseCarryOn(page);
    // The right first name (the walk's "1"), the wrong dates.
    await check.locator("input.first-name").fill("1");
    for (const [wrong, left] of [["2011-01-01", 2], ["2012-05-15", 1]] as const) {
      await chooseDate(check, wrong);
      await check.getByRole("button", { name: "Carry on" }).click();
      await expect(check.locator(".error")).toContainText(`couldn't find`);
      await expect(check.locator(".error")).toContainText(`${left} ${left === 1 ? "try" : "tries"} left`);
      await expect(page.locator(".survey")).toHaveCount(0);
    }
    await chooseDate(check, "2010-02-02");
    await check.getByRole("button", { name: "Carry on" }).click();
    await expect(check).toContainText("can't be carried on with on this iPad");
    await check.getByRole("button", { name: "OK" }).click();
    // Nothing was added to the sitting by any of that.
    expect(await countStoredEvents(page)).toBe(events);

    // Locked on this iPad, even with the right date, and across a reload.
    await page.reload();
    await chooseCarryOn(page);
    await expect(check).toContainText("can't be carried on with on this iPad");
    await check.getByRole("button", { name: "OK" }).click();

    // Staff allow it again; then the right date carries on.
    await openStaffPanel(page);
    await page.getByRole("button", { name: `Allow ${CODE} to carry on` }).click();
    await expect(page.locator(".handover")).toContainText(`${CODE} can carry on its unfinished sitting again`);
    await chooseCarryOn(page);
    // Carrying on closed the panel.
    await expect(page.locator(".handover")).toHaveCount(0);
    await carryOnWith(page, DOB);
    await expect(page.locator(".survey")).toBeVisible();
    expect(await countRows(page, "sessions")).toBe(1);
  });

  test("never times out in a sitting's first two hours, then goes back after twenty idle minutes, keeping the sitting (D-74, D-77)", async ({ page }) => {
    await page.clock.install();
    await startSitting(page);
    await walkPastDateOfBirth(page);
    const where = await position(page);

    // Left alone for most of the two hours (a headset going on, say): still there, no warning.
    await page.clock.fastForward("01:55:00");
    await expect(page.locator(".idle-notice")).toHaveCount(0);
    await expect(page.locator(".survey")).toBeVisible();
    // Untouched through the end of the window: asked at once, with the full countdown.
    await page.clock.fastForward("05:30");
    const notice = page.locator(".idle-notice");
    await expect(notice).toContainText("Are you still there?");
    await expect(notice).toContainText(/back to the start in \d+ seconds/);

    // "I'm still here" puts it away, and the quiet period starts again.
    await notice.getByRole("button", { name: "I'm still here" }).click();
    await expect(notice).toHaveCount(0);
    await expect(page.locator(".survey")).toBeVisible();

    await page.clock.fastForward("20:00");
    await expect(notice).toBeVisible();
    await page.clock.fastForward("01:01");
    await expect(page.locator(".screen.start")).toBeVisible();
    await expect(page.locator(".survey")).toHaveCount(0);

    // Recorded as suspended, and carried on only with the date of birth.
    await chooseCarryOn(page);
    await carryOnWith(page, DOB);
    await expect(page.locator(".survey")).toBeVisible();
    expect(await position(page)).toBe(where);
  });

  test("reassures someone stuck on a question, once, and lets them skip it (D-70)", async ({ page }) => {
    await page.clock.install();
    await startSitting(page);
    await walkPastDateOfBirth(page);
    // On to a choice question, where a long pause means stuck rather than writing.
    for (let i = 0; i < 40 && (await page.locator('.survey [role="radiogroup"]:visible').count()) === 0; i += 1) await step(page);
    const where = await position(page);
    await expect(page.locator(".stuck-prompt")).toHaveCount(0);

    const prompt = page.locator(".stuck-prompt");
    const skip = prompt.getByRole("button", { name: "Skip this one" });
    let skipped = false;
    for (let screens = 0; screens < 15 && !skipped; screens += 1) {
      if ((await page.locator('.survey [role="radiogroup"]:visible').count()) === 0) {
        await step(page);
        continue;
      }
      const here = await position(page);
      await page.clock.fastForward("01:35");
      await expect(prompt).toContainText("Take your time");
      if ((await skip.count()) > 0) {
        await skip.click();
        await expect.poll(() => position(page)).not.toBe(here);
        await expect(prompt).toHaveCount(0);
        skipped = true;
        break;
      }
      // A hard-required question offers no skip. OK puts the reassurance away,
      // and it is not shown again on this question.
      await prompt.getByRole("button", { name: "OK" }).click();
      await expect(prompt).toHaveCount(0);
      await page.clock.fastForward("01:35");
      await expect(prompt).toHaveCount(0);
      await step(page);
    }
    expect(skipped, `no skippable choice question reached after ${where}`).toBe(true);
  });

  test("asks three times, with reasons, before the home address is left blank (D-71)", async ({ page }) => {
    await startSitting(page);
    const address = page.locator(".survey-body").getByLabel("Postcode");
    for (let i = 0; i < 40 && (await address.count()) === 0; i += 1) await step(page);
    await expect(address).toBeVisible();
    const where = await position(page);
    const strip = page.locator(".skip-confirm");

    await page.locator("button.next").click();
    await expect(strip).toContainText("Your address really matters to this study.");
    // "I'll fill it in" goes back to the question, and the asking starts again.
    await strip.getByRole("button", { name: "I'll fill it in" }).click();
    await expect(strip).toHaveCount(0);
    await page.locator("button.next").click();
    await expect(strip).toContainText("Your address really matters");
    await strip.getByRole("button", { name: "Skip anyway" }).click();
    await expect(strip).toContainText("Not sure of your postcode?");
    await strip.getByRole("button", { name: "Skip anyway" }).click();
    await expect(strip).toContainText("Last check: leave your address blank?");
    expect(await position(page)).toBe(where);
    await strip.getByRole("button", { name: "Yes, skip it" }).click();
    await expect.poll(() => position(page)).not.toBe(where);
  });

  test("a researcher pauses a sitting for the headset, and it carries on where it was (D-73)", async ({ page }) => {
    await page.clock.install();
    await startSitting(page);
    for (let i = 0; i < 3; i += 1) await step(page);
    const where = await position(page);

    const bar = page.locator(".survey .segments");
    for (let i = 0; i < 5; i += 1) await bar.click();
    await page.locator(".wrapup-card").getByRole("button", { name: "Pause the survey" }).click();
    const paused = page.locator(".screen.paused");
    await expect(paused).toContainText("Paused");
    await expect(page.locator(".survey")).toHaveCount(0);

    // Fitting a headset takes longer than the ten minutes a question waits: a pause does not time out.
    await page.clock.fastForward("15:00");
    await expect(paused).toBeVisible();
    await paused.getByRole("button", { name: "Carry on" }).click();
    await expect(page.locator(".survey")).toBeVisible();
    expect(await position(page)).toBe(where);
  });

  test("staff carry on a sitting that timed out before the date of birth, from the panel (D-73)", async ({ page }) => {
    await page.clock.install();
    await startSitting(page);
    for (let i = 0; i < 2; i += 1) await step(page);
    const where = await position(page);

    // Past the two hours a sitting is given, untouched: back to the start (D-74, D-77).
    await page.clock.fastForward("02:01:05");
    await expect(page.locator(".screen.start")).toBeVisible();
    await openStaffPanel(page);
    await page.locator(".handover").getByRole("button", { name: new RegExp(`Carry on ${CODE}`) }).click();
    await expect(page.locator(".survey")).toBeVisible();
    expect(await position(page)).toBe(where);
    expect(await countRows(page, "sessions")).toBe(1);
  });

  test("a researcher ends a sitting that has run out of time, keeping what was answered (D-70)", async ({ page }) => {
    await startSitting(page);
    for (let i = 0; i < 4; i += 1) await step(page);

    // Five taps on the progress bar open it; four do nothing.
    const bar = page.locator(".survey .segments");
    for (let i = 0; i < 4; i += 1) await bar.click();
    await expect(page.locator(".wrapup-card")).toHaveCount(0);
    await bar.click();

    // Backing out leaves the survey exactly where it was.
    const card = page.locator(".wrapup-card");
    await expect(card).toContainText("End this sitting?");
    const where = await position(page);
    await card.getByRole("button", { name: "Back to the survey" }).click();
    await expect(card).toHaveCount(0);
    expect(await position(page)).toBe(where);

    // Then for real: "Time's up", and the participant is thanked.
    for (let i = 0; i < 5; i += 1) await bar.click();
    await expect(card.getByRole("radio", { name: "Time's up" })).toBeChecked();
    await card.getByRole("button", { name: "End the sitting" }).click();
    await expect(page.locator(".screen.finish")).toContainText("That's all for today");
    expect(await sessionStates(page)).toEqual(["awaiting_sync"]);

    await page.getByRole("button", { name: "Ready for the next person" }).click();
    await expect(page.locator(".screen.start")).toBeVisible();
  });

  test("a researcher deletes a sitting at the participant's request: nothing of it is left, and the code can start again (D-109)", async ({ page }) => {
    test.slow();
    await startSitting(page);
    await walkPastDateOfBirth(page);
    expect(await countRows(page, "events")).toBeGreaterThan(0);
    expect(await sessionStates(page)).toEqual(["in_progress"]);

    const bar = page.locator(".survey .segments");
    for (let i = 0; i < 5; i += 1) await bar.click();
    const card = page.locator(".wrapup-card");
    await card.getByRole("button", { name: "Delete their answers…" }).click();
    await expect(card).toContainText("This cannot be undone.");

    // Nothing is deleted until the word is typed; backing out keeps the sitting.
    const confirm = card.getByRole("button", { name: "Delete their answers" });
    await expect(confirm).toBeDisabled();
    await card.getByRole("textbox").fill("delet");
    await expect(confirm).toBeDisabled();
    await card.getByRole("button", { name: "Go back, keep the answers" }).click();
    await expect(card).toContainText("End this sitting?");
    expect(await sessionStates(page)).toEqual(["in_progress"]);

    await card.getByRole("button", { name: "Delete their answers…" }).click();
    await card.getByRole("textbox").fill("DELETE");
    await confirm.click();
    await expect(page.locator(".screen.finish")).toContainText("Your answers have been deleted");

    // Gone from the iPad: the sitting, every answer, and its upload bookkeeping.
    // What is left is one notice for the study, which holds no answers.
    for (const table of ["sessions", "events", "sync_state", "checkpoints", "receipts"]) expect(await countRows(page, table), table).toBe(0);
    expect(await countRows(page, "withdrawals")).toBe(1);
    // Screens that were closing as it was deleted have not written it back.
    await page.waitForTimeout(1_500);
    expect(await countRows(page, "sessions")).toBe(0);
    expect(await countRows(page, "events")).toBe(0);

    await page.getByRole("button", { name: "Ready for the next person" }).click();
    await expect(page.locator(".screen.start")).toBeVisible();

    // There is nothing to carry on…
    await chooseCarryOn(page);
    const check = page.locator(".screen.dob-check");
    await expect(check).toContainText("To carry on, enter your first name and your date of birth");
    await check.locator("input.first-name").fill("1");
    await chooseDate(check, "2012-05-14");
    await check.getByRole("button", { name: "Carry on" }).click();
    await expect(check.locator(".error")).toContainText("couldn't find");
    await expect(page.locator(".survey")).toHaveCount(0);

    // …and the same code starts a new survey from the first screen.
    await startSitting(page);
    await expect(page.locator(".survey-body h1")).toContainText("Yorkshire Brain Map School Workshop");
    expect(await sessionStates(page)).toEqual(["in_progress"]);
  });

  test("hands a finished sitting back after two idle minutes, and the review list goes with it", async ({ page }) => {
    test.slow();
    await installClock(page);
    await startSitting(page);
    await walkToEnd(page);
    await expect(page.locator(".screen.finish")).toBeVisible();

    // The review list, left: a countdown in the last twenty seconds…
    await page.getByRole("button", { name: /go back to my answers/i }).click();
    await expect(page.locator(".screen.review")).toBeVisible();
    await page.clock.fastForward("01:41");
    const notice = page.locator(".idle-notice");
    await expect(notice).toContainText("Still there?");
    await expect(notice).toContainText(/close in \d+ seconds/);
    // …then the start screen, with nothing of the sitting reachable.
    await page.clock.fastForward("00:21");
    await expect(page.locator(".screen.start")).toBeVisible();
    await expect(page.locator(".screen.review, .screen.finish")).toHaveCount(0);

    // Its code starts a new sitting: a finished one is never reopened.
    await page.locator("input.code").fill(CODE);
    await page.locator("button.next.big").click();
    await expect(page.locator(".screen.dob-check")).toHaveCount(0);
    await expect(page.locator(".survey")).toBeVisible();
    await expect(page.locator(".screen.review")).toHaveCount(0);
    expect(await countRows(page, "sessions")).toBe(2);
  });

  test("opens the staff panel with five taps, and closes it when left untouched", async ({ page }) => {
    await page.clock.install();
    await page.goto("./");
    const buildLine = page.locator("p.demo-note");
    for (let i = 0; i < 4; i += 1) await buildLine.click();
    await expect(page.locator(".handover")).toHaveCount(0);
    await buildLine.click();
    await expect(page.locator(".handover")).toBeVisible();
    await expect(page.getByRole("button", { name: "Export completed sessions" })).toBeVisible();

    // Left open and untouched, it closes itself (lib/idle.ts).
    await page.clock.fastForward("02:01");
    await expect(page.locator(".handover")).toHaveCount(0);
  });
});

/** How many rows a table of the device database holds. */
async function countRows(page: Page, table: string): Promise<number> {
  return page.evaluate(
    (name) =>
      new Promise<number>((resolve, reject) => {
        const open = indexedDB.open("myself");
        open.onerror = () => reject(new Error("could not open the device database"));
        open.onsuccess = () => {
          const database = open.result;
          if (!database.objectStoreNames.contains(name)) return resolve(0);
          const count = database.transaction(name, "readonly").objectStore(name).count();
          count.onsuccess = () => resolve(count.result);
          count.onerror = () => reject(new Error(`could not count ${name}`));
        };
      }),
    table,
  );
}

/**
 * How many events this device has actually written.
 *
 * Read out of IndexedDB rather than inferred from the screen, because the screen
 * is exactly the thing that could be lying. The payloads are sealed, so this
 * counts rows; the export test is what proves they can be opened again.
 */
async function countStoredEvents(page: Page): Promise<number> {
  return page.evaluate(
    () =>
      new Promise<number>((resolve, reject) => {
        const open = indexedDB.open("myself");
        open.onerror = () => reject(new Error("could not open the device database"));
        open.onsuccess = () => {
          const database = open.result;
          if (!database.objectStoreNames.contains("events")) {
            resolve(0);
            return;
          }
          const count = database.transaction("events", "readonly").objectStore("events").count();
          count.onsuccess = () => resolve(count.result);
          count.onerror = () => reject(new Error("could not count events"));
        };
      }),
  );
}

/** The state of every sitting on the device: finished ones wait for upload (`awaiting_sync`). */
async function sessionStates(page: Page): Promise<string[]> {
  return page.evaluate(
    () =>
      new Promise<string[]>((resolve, reject) => {
        const open = indexedDB.open("myself");
        open.onerror = () => reject(new Error("could not open the device database"));
        open.onsuccess = () => {
          const all = open.result.transaction("sessions", "readonly").objectStore("sessions").getAll();
          all.onsuccess = () => resolve((all.result as { state?: string }[]).map((r) => String(r.state)));
          all.onerror = () => reject(new Error("could not read sessions"));
        };
      }),
  );
}
