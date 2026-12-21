import { Elysia, status, t, type TSchema } from "elysia";
import { createSelectSchema } from "drizzle-typebox";
import { and, eq, exists, inArray, type SQL } from "drizzle-orm";
import { competition, problem, problemTag, tag } from "@db/schemas/core-schema";
import { db } from "@/server/db";
import { DIFFICULTIES, type Difficulty } from "@/lib/problem-labels";
import { getTagsForProblems } from "@/server/problem-labels";
import type { SQLiteTableWithColumns } from "drizzle-orm/sqlite-core";
import type { SQLWrapper, TableConfig } from "drizzle-orm";

type CompetitionSelectType = typeof competition.$inferSelect;
type ProblemSelectType = typeof problem.$inferSelect;

const _problemSelectSchema = createSelectSchema(problem);
const _competitionSelectSchema = createSelectSchema(competition);

/**
 * Columns that must never be exposed through the public API.
 *
 * `TProblemSchema` is derived from `createSelectSchema(problem)`, so any column
 * added to the `problem` table is published automatically unless it is listed
 * here. Keep this in sync with `publicProblemSelect` / `getPublicProblemData`.
 */
const PROBLEM_PRIVATE_FIELDS = [
  "enabled",
  "verification_status",
  "verification_message",
  "verified_at",
  "labels_source",
] as const;

export const TTagSchema = t.Object({
  slug: t.String({ description: 'Stable identifier, used in the `tag` filter, e.g. "hash-table"' }),
  name: t.String({ description: 'Display name, e.g. "Hash Table"' }),
});
export const TTagWithCountSchema = t.Composite([
  TTagSchema,
  t.Object({
    problem_count: t.Integer({ description: "Number of published problems with this tag" }),
  }),
]);

const TDifficulty = t.UnionEnum(DIFFICULTIES, {
  description:
    "How hard the problem is. `trivial` is reserved for each packet's warm-up problem (#1).",
});
// UnionEnum defaults to its first member, which generated SDKs would then
// fill in for a missing value; a problem's difficulty has no default.
delete (TDifficulty as { default?: unknown }).default;
const TProblemLabels = t.Object({
  difficulty: t.Union([t.Ref("Difficulty"), t.Null()]),
  tags: t.Array(t.Ref("Tag"), {
    description: "Topics and techniques the problem involves, alphabetically by name",
  }),
});

export const TProblemSchema = t.Composite([
  t.Omit(_problemSelectSchema, [...PROBLEM_PRIVATE_FIELDS, "difficulty"]),
  TProblemLabels,
]);
export const TCompetitionSchema = t.Omit(_competitionSelectSchema, ["enabled"]);
export const TShortProblemSchema = t.Composite([
  t.Object({
    id: t.Integer(),
    competition_id: t.Integer(),
    name: t.String(),
    number: t.Integer(),
  }),
  TProblemLabels,
]);
export const TProblemMarkdownSchema = t.Object({
  markdown: t.String({
    description:
      "Problem statement as GitHub-flavoured markdown. Figures appear as image " +
      "links whose target is a placeholder, e.g. `![Figure 1](uil-cs-api-figure:1)`; " +
      "look the placeholder up in `images` to get the URL.",
  }),
  images: t.Record(t.String(), t.String(), {
    description:
      "Figure placeholder → current image URL. Resolve placeholders at render " +
      "time rather than caching URLs, since they change if storage moves.",
  }),
});
export const TApiErrorSchema = t.Object({
  message: t.String(),
});

/**
 * Named response schemas. Registering them as models puts them under
 * `components/schemas` in the OpenAPI spec, so generated SDKs get classes named
 * `Problem`, `Competition`, etc. instead of per-endpoint inline types. Model
 * names become public class names in those SDKs, so avoid renaming them.
 */
export const ApiModels = new Elysia({ name: "uil-api-models" }).model({
  Difficulty: TDifficulty,
  Tag: TTagSchema,
  TagWithCount: TTagWithCountSchema,
  Problem: TProblemSchema,
  ShortProblem: TShortProblemSchema,
  Competition: TCompetitionSchema,
  ProblemMarkdown: TProblemMarkdownSchema,
  ApiError: TApiErrorSchema,
});

export function notFound(message: string) {
  return status(404, { message });
}

function getFields<T extends TableConfig>(table: SQLiteTableWithColumns<T>) {
  const {
    _,
    $inferSelect,
    $inferInsert,
    shouldOmitSQLParens,
    getSQL,
    ...fields
  } = table;

  return fields;
}

export function getPublicCompetitionData(c: typeof competition.$inferSelect) {
  const { enabled, ...VisibleData } = c;
  return VisibleData;
}

export function publicProblemSelect() {
  const {
    enabled,
    verification_status,
    verification_message,
    verified_at,
    labels_source,
    ...allowedFields
  } = getFields(problem);
  return allowedFields;
}

export function getPublicProblemData(p: typeof problem.$inferSelect) {
  const {
    enabled,
    verification_status,
    verification_message,
    verified_at,
    labels_source,
    ...VisibleData
  } = p;
  return VisibleData;
}

export function shortProblemSelect() {
  return {
    id: problem.id,
    competition_id: problem.competition,
    name: problem.name,
    number: problem.number,
    difficulty: problem.difficulty,
  };
}

export function getShortProblemData(p: ProblemSelectType) {
  return {
    id: p.id,
    competition_id: p.competition,
    name: p.name,
    number: p.number,
  };
}

/**
 * An optional integer query parameter that tolerates empty-string values.
 *
 * Query params always arrive as strings, and OpenAPI doc UIs (plus some HTTP
 * clients) serialize omitted optional params as empty strings (e.g.
 * `?limit=&offset=`). `t.Optional(t.Integer())` rejects those with a 422
 * because the property is present but cannot coerce to an integer. This
 * coerces at the schema level, so it runs identically in local dev and in
 * Vercel's AOT-compiled serverless build (unlike a `transform` hook that
 * mutates `context.query`).
 */
export function OptionalInt(defaultValue?: number) {
  return t.Optional(
    t
      .Transform(t.Union([t.String(), t.Integer()]))
      .Decode((value): number | undefined => {
        if (value === "" || value === undefined) return defaultValue;
        const parsed = typeof value === "number" ? value : Number(value);
        if (!Number.isInteger(parsed)) {
          throw new Error("Expected integer");
        }
        return parsed;
      })
      .Encode((value) => value ?? defaultValue ?? 0),
  );
}

export function IdParam() {
  return t.Object({ id: t.Integer() });
}

export function ParamsWithId<T extends TSchema>(otherParams: T) {
  const idObject = t.Object({ id: t.Integer() });
  return t.Composite([idObject, otherParams]);
}

export function ProblemEnabled() {
  return eq(problem.enabled, true);
}

export function WithProblemEnabled<T extends SQLWrapper>(op: T) {
  return and(eq(problem.enabled, true), op);
}

/**
 * Query parameters for filtering problem lists by label.
 *
 * Both accept comma-separated lists. `difficulty` matches any of the given
 * levels; `tag` matches problems that have every given tag, as on LeetCode.
 */
export const LabelFilterQuery = {
  difficulty: t.Optional(
    t.String({
      description:
        "Comma-separated difficulties; returns problems with any of them, e.g. `easy,medium`",
    }),
  ),
  tag: t.Optional(
    t.String({
      description:
        "Comma-separated tag slugs; returns problems with all of them, e.g. `graph,breadth-first-search`",
    }),
  ),
};

function splitList(value: string | undefined): string[] {
  return (value ?? "")
    .split(",")
    .map((v) => v.trim().toLowerCase())
    .filter((v) => v.length > 0);
}

/**
 * SQL conditions for `LabelFilterQuery`, or an error message naming the
 * first unknown difficulty.
 */
export function labelFilterConditions(query: {
  difficulty?: string;
  tag?: string;
}): { conditions: SQL[] } | { error: string } {
  const conditions: SQL[] = [];

  const difficulties = splitList(query.difficulty);
  const unknown = difficulties.find(
    (d) => !(DIFFICULTIES as readonly string[]).includes(d),
  );
  if (unknown !== undefined) {
    return {
      error: `Unknown difficulty "${unknown}"; expected one of ${DIFFICULTIES.join(", ")}`,
    };
  }
  if (difficulties.length > 0) {
    conditions.push(inArray(problem.difficulty, difficulties as Difficulty[]));
  }

  for (const slug of new Set(splitList(query.tag))) {
    conditions.push(
      exists(
        db
          .select({ one: problemTag.problem })
          .from(problemTag)
          .innerJoin(tag, eq(problemTag.tag, tag.id))
          .where(and(eq(problemTag.problem, problem.id), eq(tag.slug, slug))),
      ),
    );
  }

  return { conditions };
}

export function badRequest(message: string) {
  return status(400, { message });
}

/** Adds each row's tags, in one query for the whole list. */
export async function withTags<T extends { id: number }>(rows: T[]) {
  const tags = await getTagsForProblems(rows.map((r) => r.id));
  return rows.map((r) => ({ ...r, tags: tags.get(r.id) ?? [] }));
}
