"use server";

import { and, asc, count, desc, eq } from "drizzle-orm";

import { db } from "@/server/db";
import { competition, problem } from "@/server/db/schemas/core-schema";
import { deleteUploadThingFiles } from "@/lib/upload-text";
import { fetchTextContent } from "@/lib/fetch-text";
import type { TextRef } from "@/lib/text-ref";
import { uploadTextFile } from "@/lib/upload-text";
import type { ProblemImage } from "@/lib/problem-images";
import {
  deleteImagesForProblems,
  getProblemImages,
  setProblemImages,
} from "@/server/problem-images";
import {
  getProblemTagSlugs,
  getTagsForProblems,
  setProblemLabels,
} from "@/server/problem-labels";
import type { Difficulty } from "@/lib/problem-labels";

/**
 * Fetches all problems joined with their parent competition, returning a
 * flat projection suitable for the admin problems table.
 */
export async function getProblems() {
  const rows = await db
    .select({
      id: problem.id,
      name: problem.name,
      number: problem.number,
      enabled: problem.enabled,
      createdAt: problem.createdAt,
      updatedAt: problem.updatedAt,
      verificationStatus: problem.verification_status,
      verifiedAt: problem.verified_at,
      difficulty: problem.difficulty,
      labelsSource: problem.labels_source,
      competitionId: competition.id,
      competitionLevel: competition.level,
      competitionYear: competition.year,
    })
    .from(problem)
    .innerJoin(competition, eq(problem.competition, competition.id))
    .orderBy(desc(competition.year), asc(problem.number));
  const tags = await getTagsForProblems(rows.map((r) => r.id));
  return rows.map((r) => ({ ...r, tags: tags.get(r.id) ?? [] }));
}

/**
 * Returns aggregate statistics about the problems table:
 * - `total`    – total number of problems
 * - `enabled`  – number of enabled problems
 * - `disabled` – number of disabled problems
 * - `byLevel`  – problem count keyed by competition level
 */
export async function getProblemStats(): Promise<{
  total: number;
  enabled: number;
  disabled: number;
  byLevel: Record<string, number>;
}> {
  // Run the total and enabled counts in parallel.
  const [totalResult, enabledResult, levelResult] = await Promise.all([
    db.select({ count: count() }).from(problem),

    db
      .select({ count: count() })
      .from(problem)
      .where(eq(problem.enabled, true)),

    db
      .select({
        level: competition.level,
        count: count(problem.id),
      })
      .from(problem)
      .innerJoin(competition, eq(problem.competition, competition.id))
      .groupBy(competition.level),
  ]);

  const total = totalResult[0]?.count ?? 0;
  const enabled = enabledResult[0]?.count ?? 0;
  const disabled = total - enabled;

  const byLevel: Record<string, number> = {};
  for (const row of levelResult) {
    // level is nullable in the schema (no .notNull()), guard defensively.
    if (row.level !== null && row.level !== undefined) {
      byLevel[row.level] = row.count;
    }
  }

  return { total, enabled, disabled, byLevel };
}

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

/**
 * Fields accepted by {@link updateProblem}. Text fields are {@link TextRef}s:
 * judge data can exceed the server-action body limit, so large or unchanged
 * fields arrive as UploadThing URLs rather than inline text.
 */
export interface UpdateProblemData {
  name: string;
  number: number;
  markdown: TextRef;
  studentData: TextRef;
  studentOutput: TextRef;
  testData: TextRef;
  testOutput: TextRef;
  solution: string;
  enabled: boolean;
  /** The problem's complete set of figures; any others are deleted */
  images: ProblemImage[];
  /**
   * New difficulty and tag slugs, present only when the admin changed them.
   * Saving them marks the labels as admin-set.
   */
  labels?: { difficulty: Difficulty | null; tags: string[] };
}

/**
 * Updates an existing problem row by ID.
 * Returns `{ success: true }` on success or `{ success: false, error }` on failure.
 */
export async function updateProblem(
  id: number,
  data: UpdateProblemData,
): Promise<{ success: true } | { success: false; error: string }> {
  try {
    // A URL ref is already stored (unchanged field) or was uploaded by the
    // browser, so it is used as-is. Inline text is uploaded here;
    // uploadTextFile returns null for empty content, which the DB stores as
    // null (column is nullable).
    const store = (ref: TextRef, filename: string) =>
      "url" in ref
        ? Promise.resolve(ref.url)
        : uploadTextFile(ref.text, filename);

    const [
      problemTextUrl,
      studentDataUrl,
      studentOutputUrl,
      testDataUrl,
      testOutputUrl,
    ] = await Promise.all([
      store(data.markdown, `problem-${id}-markdown.md`),
      store(data.studentData, `problem-${id}-student-data.txt`),
      store(data.studentOutput, `problem-${id}-student-output.txt`),
      store(data.testData, `problem-${id}-test-data.txt`),
      store(data.testOutput, `problem-${id}-test-output.txt`),
    ]);

    await db
      .update(problem)
      .set({
        name: data.name.slice(0, 128),
        number: data.number,
        problem_text_url: problemTextUrl,
        student_data_url: studentDataUrl,
        student_output_url: studentOutputUrl,
        test_data_url: testDataUrl,
        test_output_url: testOutputUrl,
        solution: data.solution,
        enabled: data.enabled,
      })
      .where(eq(problem.id, id));
    await setProblemImages(id, data.images);
    if (data.labels) {
      await setProblemLabels(id, { ...data.labels, source: "admin" });
    }
    return { success: true };
  } catch (e) {
    return {
      success: false,
      error: e instanceof Error ? e.message : "Unknown error",
    };
  }
}

/**
 * Deletes a problem row by ID and removes its associated UploadThing files.
 *
 * The DB row is deleted first so that a UploadThing failure never blocks
 * the record from being removed.  File cleanup is best-effort.
 */
export async function deleteProblem(
  id: number,
): Promise<{ success: true } | { success: false; error: string }> {
  try {
    // Fetch the URL fields before deletion so we know what to clean up.
    const rows = await db
      .select({
        problemTextUrl: problem.problem_text_url,
        studentDataUrl: problem.student_data_url,
        studentOutputUrl: problem.student_output_url,
        testDataUrl: problem.test_data_url,
        testOutputUrl: problem.test_output_url,
      })
      .from(problem)
      .where(eq(problem.id, id))
      .limit(1);

    // Delete the DB rows first; figures reference the problem.
    await deleteImagesForProblems([id]);
    await db.delete(problem).where(eq(problem.id, id));

    // Best-effort UploadThing cleanup — errors are logged, not re-thrown.
    const row = rows[0];
    if (row) {
      await deleteUploadThingFiles([
        row.problemTextUrl,
        row.studentDataUrl,
        row.studentOutputUrl,
        row.testDataUrl,
        row.testOutputUrl,
      ]);
    }

    return { success: true };
  } catch (e) {
    return {
      success: false,
      error: e instanceof Error ? e.message : "Unknown error",
    };
  }
}
