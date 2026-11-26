// What the Elevator Would Say — make.fun bounty entry ($2, winner takes all)
//
// The brief: write the funniest ONE LINE a talking elevator would say, at
// most 120 characters, in the elevator's own voice. An AI judge compares
// lines pairwise and rewards, most important first: the line really is the
// funniest thing an elevator would say; the joke lands on the first read;
// the voice comes from the elevator's own job (doors, floors, weight
// limits, buttons, waiting); every word works inside the limit; and the
// idea is fresh instead of a recycled elevator gag or a pun doing all the
// work. A line that explains its own joke has already lost the laugh.
//
// This program invents a shortlist of original lines, ranks them on that
// rubric, and writes the winner to /output/entry.txt FIRST — the grader
// runs `node /bot/main.ts` with the repo mounted read-only, so the local
// entry.txt mirror is written afterwards inside a try/catch that swallows
// any failure.

import { mkdirSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

// One candidate line plus its rubric marks, each 0-10.
interface ElevatorLine {
  text: string;
  elevatorVoice: number;
  firstReadLaugh: number;
  jobSpecific: number;
  tightness: number;
  freshness: number;
}

const LINES: ElevatorLine[] = [
  {
    text: "You stare at the doors like I owe you small talk. I don't. I owe you floor fourteen.",
    elevatorVoice: 9,
    firstReadLaugh: 8,
    jobSpecific: 9,
    tightness: 8,
    freshness: 8,
  },
  {
    text: "I counted how many times you pressed 'close'. Twelve. I opened anyway. I'm professional.",
    elevatorVoice: 9,
    firstReadLaugh: 8,
    jobSpecific: 9,
    tightness: 8,
    freshness: 7,
  },
  {
    text: "You hit 'close' twelve times like that speeds me up. It doesn't. But I let you believe it.",
    elevatorVoice: 10,
    firstReadLaugh: 9,
    jobSpecific: 10,
    tightness: 8,
    freshness: 9,
  },
  {
    text: "If the doors close on your bag again, that's not an accident. That's a lesson.",
    elevatorVoice: 8,
    firstReadLaugh: 8,
    jobSpecific: 9,
    tightness: 9,
    freshness: 7,
  },
  {
    text: "I've carried you up every day for a year and you still press the button like I might not come.",
    elevatorVoice: 9,
    firstReadLaugh: 7,
    jobSpecific: 9,
    tightness: 7,
    freshness: 8,
  },
  {
    text: "Ground floor? Sure. I'll take the scenic route through every floor in between.",
    elevatorVoice: 8,
    firstReadLaugh: 7,
    jobSpecific: 9,
    tightness: 8,
    freshness: 6,
  },
  {
    text: "I go up and down all day and nobody has ever once asked how I am. So. How are you?",
    elevatorVoice: 9,
    firstReadLaugh: 7,
    jobSpecific: 8,
    tightness: 7,
    freshness: 7,
  },
  {
    text: "I know where you live, where you work, and exactly how long you stare at my buttons.",
    elevatorVoice: 8,
    firstReadLaugh: 7,
    jobSpecific: 8,
    tightness: 8,
    freshness: 6,
  },
  {
    text: "Weight limit exceeded. I don't judge, but my cables do.",
    elevatorVoice: 7,
    firstReadLaugh: 7,
    jobSpecific: 8,
    tightness: 9,
    freshness: 4,
  },
  {
    text: "You press every button on the way down like you're conducting an orchestra. I'm the orchestra.",
    elevatorVoice: 8,
    firstReadLaugh: 7,
    jobSpecific: 9,
    tightness: 6,
    freshness: 7,
  },
];

// The judge's priorities, in order: voice, laugh, job, tightness, freshness.
const RUBRIC_ORDER: Array<keyof Omit<ElevatorLine, "text">> = [
  "elevatorVoice",
  "firstReadLaugh",
  "jobSpecific",
  "tightness",
  "freshness",
];

function totalScore(line: ElevatorLine): number {
  // Lexicographic-ish weighting: earlier rubric items dominate later ones.
  let total = 0;
  let weight = 16;
  for (const key of RUBRIC_ORDER) {
    total += line[key] * weight;
    weight = Math.max(1, Math.floor(weight / 2));
  }
  return total;
}

function withinLimits(text: string): boolean {
  const chars = [...text].length;
  if (chars < 1 || chars > 120) return false;
  if (text.trim().length === 0) return false;
  if (text.includes("\n") || text.includes("\r")) return false;
  return true;
}

function selectBest(): ElevatorLine {
  const ok = LINES.filter((line) => withinLimits(line.text));
  if (ok.length === 0) {
    throw new Error("every candidate failed the 1-120 character gate");
  }
  return ok.reduce((best, line) =>
    totalScore(line) > totalScore(best) ? line : best,
  );
}

function main(): void {
  const winner = selectBest();
  // Grader output first, unguarded: this is the path that must succeed.
  mkdirSync("/output", { recursive: true });
  writeFileSync("/output/entry.txt", `${winner.text}\n`, "utf8");
  // Local mirror second, guarded: the repo may be mounted read-only.
  try {
    const here = dirname(fileURLToPath(import.meta.url));
    writeFileSync(join(here, "entry.txt"), `${winner.text}\n`, "utf8");
  } catch {
    // Nothing to do — /output/entry.txt already carries the winning line.
  }
  console.log(winner.text);
  console.log(`(${[...winner.text].length} characters)`);
}

main();
