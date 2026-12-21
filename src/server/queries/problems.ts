import { and, asc, desc, eq } from "drizzle-orm";

import { db } from "@/server/db";
import { competition, problem } from "@/server/db/schemas/core-schema";
import { fetchTextContent } from "@/lib/fetch-text";
import { getProblemImages } from "@/server/problem-images";
import { getProblemTagSlugs, getTagsForProblems } from "@/server/problem-labels";

// Read-only queries shared by public and admin pages. They live outside the
// "use server" action files so they can't be called from the browser.

/**
 * Fetches only problems (and their competitions) that are both enabled.
 * Intended for the public-facing problems list.
 */
export async function getEnabledProblems() {
  const rows = await db
    .select({
      id: problem.id,
      name: problem.name,
      number: problem.number,
      enabled: problem.enabled,
      createdAt: problem.createdAt,
      updatedAt: problem.updatedAt,
      difficulty: problem.difficulty,
      competitionId: competition.id,
      competitionLevel: competition.level,
      competitionYear: competition.year,
    })
    .from(problem)
    .innerJoin(competition, eq(problem.competition, competition.id))
    .where(and(eq(problem.enabled, true), eq(competition.enabled, true)))
    .orderBy(desc(competition.year), asc(problem.number));
  const tags = await getTagsForProblems(rows.map((r) => r.id));
  return rows.map((r) => ({ ...r, tags: tags.get(r.id) ?? [] }));
}

/**
 * Fetches a single problem by its ID, joined with its parent competition.
 * Returns `null` when no matching row is found.
 */
export async function getProblemById(id: number) {
  const rows = await db
    .select({
      id: problem.id,
      name: problem.name,
      number: problem.number,
      problemTextUrl: problem.problem_text_url,
      studentDataUrl: problem.student_data_url,
      studentOutputUrl: problem.student_output_url,
      testDataUrl: problem.test_data_url,
      testOutputUrl: problem.test_output_url,
      solution: problem.solution,
      enabled: problem.enabled,
      createdAt: problem.createdAt,
      updatedAt: problem.updatedAt,
      verificationStatus: problem.verification_status,
      verificationMessage: problem.verification_message,
      verifiedAt: problem.verified_at,
      difficulty: problem.difficulty,
      labelsSource: problem.labels_source,
      competitionId: competition.id,
      competitionLevel: competition.level,
      competitionYear: competition.year,
      competitionEnabled: competition.enabled,
    })
    .from(problem)
    .innerJoin(competition, eq(problem.competition, competition.id))
    .where(eq(problem.id, id))
    .limit(1);

  const row = rows[0];
  if (!row) return null;

  const [
    markdown,
    studentData,
    studentOutput,
    testData,
    testOutput,
    images,
    tags,
  ] = await Promise.all([
      fetchTextContent(row.problemTextUrl),
      fetchTextContent(row.studentDataUrl),
      fetchTextContent(row.studentOutputUrl),
      fetchTextContent(row.testDataUrl),
      fetchTextContent(row.testOutputUrl),
      getProblemImages(row.id),
      getProblemTagSlugs(row.id),
    ]);

  return {
    ...row,
    tags,
    markdown,
    studentData,
    studentOutput,
    testData,
    testOutput,
    images,
  };
}

/** Full detail shape returned by {@link getProblemById}. */
export type ProblemDetail = NonNullable<
  Awaited<ReturnType<typeof getProblemById>>
>;
