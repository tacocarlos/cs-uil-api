import { asc, eq, inArray } from "drizzle-orm";

import { db } from "@/server/db";
import { problem, problemTag, tag } from "@/server/db/schemas/core-schema";
import {
  type Difficulty,
  type LabelSource,
  type ProblemTag,
  tagSlug,
} from "@/lib/problem-labels";

/** A tag with the classifier guidance stored alongside it. */
export interface TagRow extends ProblemTag {
  id: number;
  description: string;
}

/** Every tag, alphabetically by name. */
export async function getAllTags(): Promise<TagRow[]> {
  return db
    .select({
      id: tag.id,
      slug: tag.slug,
      name: tag.name,
      description: tag.description,
    })
    .from(tag)
    .orderBy(asc(tag.name));
}

/**
 * Tags for each of `problemIds`, alphabetically by name. Problems without
 * tags map to an empty array, so every requested ID is present.
 */
export async function getTagsForProblems(
  problemIds: readonly number[],
): Promise<Map<number, ProblemTag[]>> {
  const result = new Map<number, ProblemTag[]>(
    problemIds.map((id) => [id, []]),
  );
  if (problemIds.length === 0) return result;

  // SQLite caps bound parameters per statement; chunk large lists.
  const CHUNK = 500;
  for (let i = 0; i < problemIds.length; i += CHUNK) {
    const rows = await db
      .select({ problem: problemTag.problem, slug: tag.slug, name: tag.name })
      .from(problemTag)
      .innerJoin(tag, eq(problemTag.tag, tag.id))
      .where(inArray(problemTag.problem, problemIds.slice(i, i + CHUNK)))
      .orderBy(asc(tag.name));
    for (const row of rows) {
      result.get(row.problem)?.push({ slug: row.slug, name: row.name });
    }
  }
  return result;
}

/** Tag slugs for one problem. */
export async function getProblemTagSlugs(problemId: number): Promise<string[]> {
  const tags = await getTagsForProblems([problemId]);
  return (tags.get(problemId) ?? []).map((t) => t.slug);
}

export interface ProblemLabels {
  difficulty: Difficulty | null;
  /** Tag slugs; each must already exist. */
  tags: readonly string[];
  source: LabelSource;
}

/**
 * Sets a problem's difficulty and makes `tags` its complete set of tags.
 * Throws on an unknown slug rather than dropping it, so a typo never
 * silently loses a label.
 */
export async function setProblemLabels(
  problemId: number,
  labels: ProblemLabels,
): Promise<void> {
  const slugs = [...new Set(labels.tags)];
  const tagRows =
    slugs.length === 0
      ? []
      : await db
          .select({ id: tag.id, slug: tag.slug })
          .from(tag)
          .where(inArray(tag.slug, slugs));
  const unknown = slugs.filter((s) => !tagRows.some((r) => r.slug === s));
  if (unknown.length > 0) {
    throw new Error(`Unknown tag${unknown.length > 1 ? "s" : ""}: ${unknown.join(", ")}`);
  }

  await db.batch([
    db
      .update(problem)
      .set({ difficulty: labels.difficulty, labels_source: labels.source })
      .where(eq(problem.id, problemId)),
    db.delete(problemTag).where(eq(problemTag.problem, problemId)),
    ...tagRows.map((r) =>
      db.insert(problemTag).values({ problem: problemId, tag: r.id }),
    ),
  ]);
}

/**
 * Creates a tag, or returns the existing one with the same slug, so two
 * admins adding "Hash Table" at once end up with one tag.
 */
export async function createTag(
  name: string,
  description = "",
): Promise<TagRow> {
  const trimmed = name.trim().replace(/\s+/g, " ");
  const slug = tagSlug(trimmed);
  if (!slug) throw new Error("Tag name must contain a letter or digit.");
  if (trimmed.length > 64) throw new Error("Tag name must be 64 characters or fewer.");

  await db
    .insert(tag)
    .values({ slug, name: trimmed, description: description.trim() })
    .onConflictDoNothing({ target: tag.slug });

  const [row] = await db
    .select({
      id: tag.id,
      slug: tag.slug,
      name: tag.name,
      description: tag.description,
    })
    .from(tag)
    .where(eq(tag.slug, slug));
  if (!row) throw new Error(`Failed to create tag "${trimmed}".`);
  return row;
}
