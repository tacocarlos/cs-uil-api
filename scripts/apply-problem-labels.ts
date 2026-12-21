/**
 * Applies difficulty and tag labels from a JSON file to problems in the
 * database. Dry run unless COMMIT=1.
 *
 *   [COMMIT=1] [FORCE=1] bun run scripts/apply-problem-labels.ts <labels.json>
 *
 * The file maps problem IDs to labels:
 *
 *   {
 *     "135": { "difficulty": "trivial", "tags": ["string", "formatting"] },
 *     "136": { "difficulty": "medium", "tags": ["hash-table"] }
 *   }
 *
 * Problems whose labels an admin set are skipped unless FORCE=1. Labels are
 * recorded as "ai", so an admin's later edit still takes precedence. Every
 * entry is validated before anything is written.
 */
import { readFileSync } from "node:fs";
import { inArray } from "drizzle-orm";

import { db } from "@/server/db";
import { problem } from "@/server/db/schemas/core-schema";
import { getAllTags, getTagsForProblems, setProblemLabels } from "@/server/problem-labels";
import { DIFFICULTIES, type Difficulty, TRIVIAL_PROBLEM_NUMBER } from "@/lib/problem-labels";

const COMMIT = process.env.COMMIT === "1";
const FORCE = process.env.FORCE === "1";

const file = process.argv[2];
if (!file) {
	console.error("Usage: [COMMIT=1] bun run scripts/apply-problem-labels.ts <labels.json>");
	process.exit(1);
}

type Entry = { difficulty: Difficulty | null; tags: string[] };
const raw = JSON.parse(readFileSync(file, "utf8")) as Record<string, Entry>;

const knownTags = new Set((await getAllTags()).map((t) => t.slug));
const ids = Object.keys(raw).map(Number);
const rows = await db
	.select({
		id: problem.id,
		name: problem.name,
		number: problem.number,
		difficulty: problem.difficulty,
		source: problem.labels_source,
	})
	.from(problem)
	.where(inArray(problem.id, ids));
const byId = new Map(rows.map((r) => [r.id, r]));
const currentTags = await getTagsForProblems(ids);

const errors: string[] = [];
for (const [key, entry] of Object.entries(raw)) {
	const id = Number(key);
	const row = byId.get(id);
	if (!row) errors.push(`${key}: no such problem`);
	if (entry.difficulty !== null && !DIFFICULTIES.includes(entry.difficulty)) {
		errors.push(`${key}: unknown difficulty "${entry.difficulty}"`);
	}
	if (row && row.number === TRIVIAL_PROBLEM_NUMBER && entry.difficulty !== "trivial") {
		errors.push(`${key}: problem #1 must be trivial`);
	}
	for (const slug of entry.tags) {
		if (!knownTags.has(slug)) errors.push(`${key}: unknown tag "${slug}"`);
	}
	if (entry.tags.length === 0) errors.push(`${key}: no tags`);
}
if (errors.length > 0) {
	console.error(`${errors.length} problem(s) in ${file}:\n  ${errors.join("\n  ")}`);
	process.exit(1);
}

let written = 0;
let skipped = 0;
for (const [key, entry] of Object.entries(raw)) {
	const row = byId.get(Number(key))!;
	const before = `${row.difficulty ?? "-"} [${(currentTags.get(row.id) ?? []).map((t) => t.slug).join(", ")}]`;
	const after = `${entry.difficulty ?? "-"} [${entry.tags.join(", ")}]`;
	if (row.source === "admin" && !FORCE) {
		console.log(`skip  #${row.id} ${row.name}: set by an admin (${before})`);
		skipped++;
		continue;
	}
	console.log(`${COMMIT ? "write" : "would"} #${row.id} ${row.name}: ${before} -> ${after}`);
	if (COMMIT) {
		await setProblemLabels(row.id, { ...entry, source: "ai" });
	}
	written++;
}

console.log(
	`\n${COMMIT ? "Wrote" : "Would write"} ${written} problem(s); skipped ${skipped}.` +
		(COMMIT ? "" : " Dry run; set COMMIT=1 to write."),
);
process.exit(0);
