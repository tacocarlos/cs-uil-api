import { z } from "zod";

import {
  generateObjectWithFallback,
  LARGE_OUTPUT_MODEL,
} from "@/server/ai/fallback";
import {
  type Difficulty,
  TRIVIAL_PROBLEM_NUMBER,
} from "@/lib/problem-labels";

/**
 * Suggests a difficulty and tags for a problem from its statement and
 * reference solution. Admins review the suggestion in the editor, the same
 * way they review the rest of an extraction.
 *
 * Difficulty is a judgment call, so this uses the stronger model; the
 * request and response are both small.
 */
const CLASSIFY_MODEL = LARGE_OUTPUT_MODEL;

/** Most problems need two to four tags; more stops being useful for search. */
const MAX_TAGS = 5;

/** Long judge data or figures add nothing to the judgment. */
const MAX_STATEMENT_CHARS = 20_000;
const MAX_SOLUTION_CHARS = 20_000;

export interface ClassifyInput {
  number: number;
  name: string;
  /** Problem statement markdown */
  markdown: string;
  /** Reference solution source */
  solution: string;
  /** Competition level, e.g. "district"; later levels run harder. */
  level?: string | null;
}

export interface ClassifyTag {
  slug: string;
  name: string;
  description: string;
}

export interface Classification {
  difficulty: Difficulty;
  /** Tag slugs, most central first */
  tags: string[];
}

const SYSTEM_PROMPT = `\
You label UIL Computer Science programming problems the way LeetCode labels \
its problems: one difficulty and a few topic tags. Students use the labels to \
find practice problems, so they should describe what solving the problem \
actually takes.

UIL contests give teams of high-school students about two hours for twelve \
problems, solved in Java. Problem 1 is always a warm-up.

Difficulty, judged against other UIL problems (not against LeetCode):
- easy: a direct translation of the statement into code. One loop or a \
  little string handling; no insight needed.
- medium: needs a standard technique, careful case handling, or a fair amount \
  of code (a simulation with several rules, a sort with a custom comparator, \
  a BFS over a grid).
- hard: needs an algorithmic insight or a less common technique (dynamic \
  programming, shortest paths, clever math), or has subtle edge cases that \
  most teams would get wrong.
Contest level is context: State problems run harder than Invitational ones, \
but rate each problem on its own merits.

Tags:
- Choose only from the provided list, using the slugs exactly.
- Tag what the intended solution relies on, not every construct it happens \
  to use. Almost every solution loops over input; "array" means array \
  handling is central, not that an array appears.
- Read the reference solution to see the intended approach, but tag the \
  problem, not quirks of that particular code.
- Give 1 to ${MAX_TAGS} tags, most central first.`;

function tagList(tags: readonly ClassifyTag[]): string {
  return tags
    .map((t) => `- ${t.slug}: ${t.name}${t.description ? ` (${t.description})` : ""}`)
    .join("\n");
}

function clip(text: string, max: number): string {
  return text.length <= max ? text : `${text.slice(0, max)}\n[…truncated]`;
}

/**
 * Classifies one problem. Problem #1 is always trivial; the model then only
 * picks its tags. Throws if the model call fails, so callers decide whether
 * a missing label should block anything.
 */
export async function classifyProblem(
  input: ClassifyInput,
  tags: readonly ClassifyTag[],
): Promise<Classification> {
  if (tags.length === 0) throw new Error("No tags to choose from.");

  const slugs = tags.map((t) => t.slug) as [string, ...string[]];
  const schema = z.object({
    reasoning: z
      .string()
      .describe("Two or three sentences on what solving the problem takes. Written before choosing labels."),
    difficulty: z.enum(["easy", "medium", "hard"]),
    tags: z.array(z.enum(slugs)).min(1).max(MAX_TAGS),
  });

  const warmUp = input.number === TRIVIAL_PROBLEM_NUMBER;
  const content = [
    `Problem ${input.number}: ${input.name}`,
    input.level ? `Contest level: ${input.level}` : null,
    warmUp
      ? "This is the warm-up problem; its difficulty is fixed, so choose difficulty \"easy\" and focus on the tags."
      : null,
    "",
    "Available tags:",
    tagList(tags),
    "",
    "Statement:",
    clip(input.markdown, MAX_STATEMENT_CHARS),
    "",
    "Reference solution:",
    clip(input.solution, MAX_SOLUTION_CHARS),
  ]
    .filter((line) => line !== null)
    .join("\n");

  const { object } = await generateObjectWithFallback({
    model: CLASSIFY_MODEL,
    schema,
    system: SYSTEM_PROMPT,
    temperature: 0,
    maxOutputTokens: 1_000,
    messages: [{ role: "user", content }],
  });

  return {
    difficulty: warmUp ? "trivial" : object.difficulty,
    tags: [...new Set(object.tags)],
  };
}
