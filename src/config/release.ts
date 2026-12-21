// Every site feature that leads into the apps, switched in one place. The defaults are what
// production ships; a build overrides one with `<KEY>=on` or `<KEY>=off` (the stand, a test
// build). Any other value fails the build instead of silently leaving a feature off.
import { z } from "zod";

const releaseSwitch = (shipped: "on" | "off") =>
  z.preprocess(
    (value) => (value === "" ? undefined : value),
    z.enum(["on", "off"]).default(shipped),
  ).transform((value) => value === "on");

const releaseEnvSchema = z.object({
  // "Save to Fluxo" on a deck page: the web app's /open/<code> puts the whole deck into a space.
  DECK_SAVES: releaseSwitch("on"),
  // "Save to Fluxo" under a generator result: the quiz or the cards go into the account.
  TOOL_SAVES: releaseSwitch("on"),
});

export type ReleaseSwitches = {
  readonly deckSaves: boolean;
  readonly toolSaves: boolean;
};

export const readRelease = (env: Readonly<Record<string, string | undefined>>): ReleaseSwitches => {
  const parsed = releaseEnvSchema.parse(env);
  return { deckSaves: parsed.DECK_SAVES, toolSaves: parsed.TOOL_SAVES };
};

export const RELEASE: ReleaseSwitches = readRelease(process.env);
