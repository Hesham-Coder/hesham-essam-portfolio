/** One thing the visitor did. Kept on their device only, once per thing, with how often. */
export type Step = { key: string; at: number; last: number; times: number; title?: string };

export const JOURNEY_KEY = "idea-os:journey";

export function readJourney(raw: string): Step[] {
  try {
    const value: unknown = JSON.parse(raw);
    if (Array.isArray(value)) return value.filter((step) =>
      step && typeof step.key === "string" && typeof step.at === "number" && typeof step.last === "number" && typeof step.times === "number");
  } catch { /* A broken note starts the journey again. */ }
  return [];
}

export function addStep(steps: Step[], key: string, now: number, title?: string): Step[] {
  const known = steps.find((step) => step.key === key);
  if (!known) return [...steps, { key, at: now, last: now, times: 1, title }].slice(-60);
  // Two calls a moment apart are one visit (a link and its hash, a double mount).
  const times = now - known.last < 3000 ? known.times : known.times + 1;
  return steps.map((step) => step === known ? { ...step, last: now, times, title: title ?? step.title } : step);
}

export const stages = ["explore", "idea", "try", "talk"] as const;
export type Stage = (typeof stages)[number];

export function reached(steps: Step[], savedIds: string[]): Record<Stage, boolean> {
  const has = (test: (key: string) => boolean) => steps.some((step) => test(step.key));
  return {
    explore: has((key) => key.startsWith("project:") || key === "app:work" || key === "app:about"),
    idea: has((key) => key.startsWith("draw:") || (key.startsWith("save:") && !key.startsWith("save:playground-")))
      || savedIds.some((id) => !id.startsWith("playground-")),
    try: has((key) => key === "app:lab" || key.startsWith("save:playground-")),
    talk: has((key) => key === "app:contact"),
  };
}
