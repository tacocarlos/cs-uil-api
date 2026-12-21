import { asc, count, eq } from "drizzle-orm";
import { cache } from "react";

import { db } from "@/server/db";
import { competition, problem } from "@/server/db/schemas/core-schema";

// Read-only queries shared by public and admin pages. They live outside the
// "use server" action files so they can't be called from the browser.

/**
 * Fetches a single competition row by its ID.
 * Returns `null` when no matching row is found.
 */
export async function getCompetitionById(id: number) {
  const rows = await db
    .select()
    .from(competition)
    .where(eq(competition.id, id))
    .limit(1);
  return rows[0] ?? null;
}

/**
 * Fetches a competition by ID together with all of its associated problems,
 * ordered by problem number ascending.
 */
export const getCompetitionWithProblems = cache(async (id: number) => {
  const [comp, problems] = await Promise.all([
    getCompetitionById(id),
    db
      .select({
        id: problem.id,
        name: problem.name,
        number: problem.number,
        enabled: problem.enabled,
      })
      .from(problem)
      .where(eq(problem.competition, id))
      .orderBy(asc(problem.number)),
  ]);
  return { competition: comp, problems };
});

/** Shape returned by {@link getCompetitionWithProblems}. */
export type CompetitionWithProblems = Awaited<
  ReturnType<typeof getCompetitionWithProblems>
>;

/**
 * Returns every competition row enriched with two problem-count fields.
 * Results are ordered newest-first (year DESC).
 */
export async function getCompetitionsWithCounts() {
  const [comps, totalCounts, enabledCounts] = await Promise.all([
    db.select().from(competition).orderBy(asc(competition.year)),
    db
      .select({ competitionId: problem.competition, n: count(problem.id) })
      .from(problem)
      .groupBy(problem.competition),
    db
      .select({ competitionId: problem.competition, n: count(problem.id) })
      .from(problem)
      .where(eq(problem.enabled, true))
      .groupBy(problem.competition),
  ]);

  const totalMap = new Map(totalCounts.map((r) => [r.competitionId, r.n]));
  const enabledMap = new Map(enabledCounts.map((r) => [r.competitionId, r.n]));

  return comps.map((c) => ({
    ...c,
    totalProblems: totalMap.get(c.id) ?? 0,
    enabledProblems: enabledMap.get(c.id) ?? 0,
  }));
}

export type CompetitionWithCounts = Awaited<
  ReturnType<typeof getCompetitionsWithCounts>
>[number];
