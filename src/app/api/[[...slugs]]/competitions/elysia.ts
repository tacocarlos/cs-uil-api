import { Elysia, t } from "elysia";
import { db } from "@/server/db";
import {
  competition,
  problem,
  problemTag,
  tag,
} from "@/server/db/schemas/core-schema";
import { and, asc, count, eq } from "drizzle-orm";
import { alias } from "drizzle-orm/sqlite-core";

import {
  ApiModels,
  badRequest,
  LabelFilterQuery,
  labelFilterConditions,
  withTags,
  getPublicCompetitionData,
  IdParam,
  notFound,
  OptionalInt,
  publicProblemSelect,
} from "../utils";

/** `problem`, joined under another name so the tag counts can filter on it. */
const publishedProblem = alias(problem, "published_problem");

// `normalize: "typebox"` avoids Elysia's "exact mirror" response-cleaning
// codegen, which gets mangled by Next.js/Vercel minification and can rewrite
// valid rows to `null` (response-validation 422 in production).
export const CompetitionAPI = new Elysia({ normalize: "typebox" })
  .use(ApiModels)
  .get(
    "/competition/",
    async ({ query }) => {
      const q = db
        .select()
        .from(competition)
        .where(eq(competition.enabled, true))
        .offset(query.offset ?? 0);

      if (query.limit !== undefined) {
        return (await q.limit(query.limit)).map(getPublicCompetitionData);
      }

      return (await q).map(getPublicCompetitionData);
    },
    {
      query: t.Object({
        limit: OptionalInt(),
        offset: OptionalInt(0),
      }),
      response: t.Array(t.Ref("Competition")),
      detail: {
        operationId: "getAllCompetitions",
        summary: "Returns a list of all competitions",
        tags: ["competition"],
      },
    },
  )
  .get(
    "/competition/:id",
    async ({ params: { id } }) => {
      const [comp] = await db
        .select()
        .from(competition)
        .where(and(eq(competition.enabled, true), eq(competition.id, id)));
      if (comp === undefined) {
        return notFound(`Competition ${id} not found`);
      }

      return getPublicCompetitionData(comp);
    },
    {
      params: IdParam(),
      response: { 200: "Competition", 404: "ApiError" },
      detail: {
        operationId: "getCompetitionById",
        summary: "Get competition data",
        tags: ["competition"],
      },
    },
  )
  .get(
    "/competition/:id/problems",
    async ({ params: { id }, query }) => {
      const filter = labelFilterConditions(query);
      if ("error" in filter) return badRequest(filter.error);

      const problems = await db
        .select(publicProblemSelect())
        .from(problem)
        .where(
          and(
            eq(problem.enabled, true),
            eq(problem.competition, id),
            ...filter.conditions,
          ),
        )
        .orderBy(asc(problem.number));
      return withTags(problems);
    },
    {
      params: IdParam(),
      query: t.Object({ ...LabelFilterQuery }),
      response: { 200: t.Array(t.Ref("Problem")), 400: "ApiError" },
      detail: {
        operationId: "getCompetitionProblems",
        summary: "Returns all problems for a given competition",
        description:
          "Returns the competition's problems in packet order. Filter by `difficulty` and `tag`.",
        tags: ["competition"],
      },
    },
  )
  .get(
    "/tags",
    async () =>
      db
        .select({
          slug: tag.slug,
          name: tag.name,
          problem_count: count(publishedProblem.id),
        })
        .from(tag)
        .leftJoin(problemTag, eq(problemTag.tag, tag.id))
        .leftJoin(
          publishedProblem,
          and(
            eq(publishedProblem.id, problemTag.problem),
            eq(publishedProblem.enabled, true),
          ),
        )
        .groupBy(tag.id)
        .orderBy(asc(tag.name)),
    {
      response: t.Array(t.Ref("TagWithCount")),
      detail: {
        operationId: "getAllTags",
        summary: "Returns every problem tag",
        description:
          "Lists the tags problems can have, with how many published problems carry each. " +
          "Use a tag's `slug` in the `tag` filter of the problem lists.",
        tags: ["tag"],
      },
    },
  );
