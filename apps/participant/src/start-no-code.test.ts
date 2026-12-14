import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { StartScreen, type StartScreenProps } from "./screens/StartScreen.js";

// D-110: a survey people open by its link on their own device asks for no
// code. With no code rule the start screen has no code box, Start can be
// pressed at once, and the iPad set-up note is not shown.
const base = {
  studyLabel: "Online",
  contact: undefined,
  releaseVersion: "1.0.0",
  releaseHash: "sha256:0123456789abcdef0123",
  releaseBuiltIn: false,
  code: "",
  codeError: null,
  onCodeChange: () => {},
  onCodeErrorClear: () => {},
  busy: false,
  onStart: async () => {},
  onResume: async () => {},
  accessibility: { textSize: "default", contrast: "standard", dyslexiaFriendly: false },
  onAccessibilityChange: () => {},
  durability: { atRisk: true },
  counts: { awaitingSync: 0, syncFailed: 0, syncedVerified: 0 },
  onBuildLineTap: () => {},
} as unknown as Omit<StartScreenProps, "codeRule">;

const render = (codeRule: StartScreenProps["codeRule"]) => renderToStaticMarkup(createElement(StartScreen, { ...base, codeRule }));

describe("start screen without a participant code", () => {
  it("has no code box, and Start and Carry on can be pressed", () => {
    const html = render(undefined);
    expect(html).not.toContain("code-field");
    expect(html).not.toMatch(/<button[^>]*disabled[^>]*>Start</);
    expect(html).not.toMatch(/<button[^>]*disabled[^>]*>Carry on/);
    expect(html).not.toContain("Add to Home Screen");
  });

  it("with a code rule, still asks for the code and waits for it", () => {
    const html = render({ pattern: "^[A-Z0-9]{3,16}$", hint: "Letters and numbers", label: "Your participant code" });
    expect(html).toContain("code-field");
    expect(html).toMatch(/<button[^>]*disabled[^>]*>Start</);
  });
});
