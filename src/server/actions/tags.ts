"use server";

import { requireAdmin } from "@/server/better-auth/server";
import { createTag as insertTag, getAllTags } from "@/server/problem-labels";
import type { ProblemTag } from "@/lib/problem-labels";

/** Every tag, for the editor's tag picker. */
export async function getTags(): Promise<ProblemTag[]> {
  await requireAdmin();
  return (await getAllTags()).map(({ slug, name }) => ({ slug, name }));
}

/** Adds a tag (or returns the existing one with the same slug). */
export async function createTag(
  name: string,
): Promise<{ success: true; tag: ProblemTag } | { success: false; error: string }> {
  try {
    await requireAdmin();
    const { slug, name: saved } = await insertTag(name);
    return { success: true, tag: { slug, name: saved } };
  } catch (e) {
    return { success: false, error: e instanceof Error ? e.message : "Unknown error" };
  }
}
