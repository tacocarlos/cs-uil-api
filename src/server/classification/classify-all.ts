import { verifyAll } from "@/server/judge0/verify";
import { getAllTags } from "@/server/problem-labels";
import { TRIVIAL_PROBLEM_NUMBER } from "@/lib/problem-labels";
import type { ExtractedProblem } from "@/server/extraction/types";
import { classifyProblem } from "./classify";

/**
 * Fills in `difficulty` and `tags` on each extracted problem, a few at a
 * time. A problem whose classification fails keeps empty labels (problem #1
 * still becomes trivial) and is logged; it never fails the batch.
 */
export async function classifyAll(
  problems: ExtractedProblem[],
  context: { level?: string | null } = {},
  concurrency = 4,
): Promise<void> {
  const tags = await getAllTags();

  await verifyAll(
    problems,
    async (p) => {
      if (p.number === TRIVIAL_PROBLEM_NUMBER) p.difficulty = "trivial";
      if (!p.solution.trim() && !p.markdown.trim()) return;

      try {
        const result = await classifyProblem(
          {
            number: p.number,
            name: p.name,
            markdown: p.markdown,
            solution: p.solution,
            level: context.level,
          },
          tags,
        );
        p.difficulty = result.difficulty;
        p.tags = result.tags;
      } catch (error) {
        console.error(
          `[classify] problem ${p.number} (${p.name}) failed:`,
          error instanceof Error ? error.message : error,
        );
      }
    },
    concurrency,
  );
}
