"use client";

import { Badge } from "@/components/ui/badge";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  type Difficulty,
  DIFFICULTIES,
  DIFFICULTY_LABELS,
  type ProblemTag,
} from "@/lib/problem-labels";
import { cn } from "@/lib/utils";

const DIFFICULTY_CLASSES: Record<Difficulty, string> = {
  trivial: "text-muted-foreground",
  easy: "text-emerald-600 dark:text-emerald-400",
  medium: "text-amber-600 dark:text-amber-400",
  hard: "text-rose-600 dark:text-rose-400",
};

/** Sort rank: unset problems sort after hard ones. */
export function difficultyRank(difficulty: Difficulty | null): number {
  return difficulty === null ? DIFFICULTIES.length : DIFFICULTIES.indexOf(difficulty);
}

export function DifficultyLabel({
  difficulty,
  className,
}: {
  difficulty: Difficulty | null;
  className?: string;
}) {
  if (difficulty === null) {
    return <span className="text-muted-foreground/40">—</span>;
  }
  return (
    <span className={cn("text-sm font-medium", DIFFICULTY_CLASSES[difficulty], className)}>
      {DIFFICULTY_LABELS[difficulty]}
    </span>
  );
}

/** A problem's tags as small badges, truncated after `max`. */
export function TagList({ tags, max = 3 }: { tags: ProblemTag[]; max?: number }) {
  if (tags.length === 0) return null;
  const shown = tags.slice(0, max);
  const hidden = tags.length - shown.length;
  return (
    <div className="mt-1 flex flex-wrap gap-1">
      {shown.map((t) => (
        <Badge key={t.slug} variant="secondary" className="font-normal">
          {t.name}
        </Badge>
      ))}
      {hidden > 0 && (
        <Badge
          variant="outline"
          className="font-normal"
          title={tags.slice(max).map((t) => t.name).join(", ")}
        >
          +{hidden}
        </Badge>
      )}
    </div>
  );
}

/** Every distinct tag across `rows`, alphabetically. */
export function tagsIn(rows: { tags: ProblemTag[] }[]): ProblemTag[] {
  const bySlug = new Map<string, ProblemTag>();
  for (const row of rows) for (const t of row.tags) bySlug.set(t.slug, t);
  return [...bySlug.values()].sort((a, b) => a.name.localeCompare(b.name));
}

/** Difficulty and tag filter selects for the problem tables. "all" means no filter. */
export function LabelFilters({
  difficultyFilter,
  onDifficultyFilterChange,
  tagFilter,
  onTagFilterChange,
  availableTags,
}: {
  difficultyFilter: string;
  onDifficultyFilterChange: (value: string) => void;
  tagFilter: string;
  onTagFilterChange: (value: string) => void;
  availableTags: ProblemTag[];
}) {
  return (
    <>
      <Select value={difficultyFilter} onValueChange={onDifficultyFilterChange}>
        <SelectTrigger className="w-36">
          <SelectValue placeholder="All Difficulties" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="all">All Difficulties</SelectItem>
          {DIFFICULTIES.map((d) => (
            <SelectItem key={d} value={d}>
              {DIFFICULTY_LABELS[d]}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>

      <Select value={tagFilter} onValueChange={onTagFilterChange}>
        <SelectTrigger className="w-40">
          <SelectValue placeholder="All Tags" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="all">All Tags</SelectItem>
          {availableTags.map((t) => (
            <SelectItem key={t.slug} value={t.slug}>
              {t.name}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </>
  );
}

/** Applies the two filters above to a list of rows. */
export function filterByLabels<T extends { difficulty: Difficulty | null; tags: ProblemTag[] }>(
  rows: T[],
  difficultyFilter: string,
  tagFilter: string,
): T[] {
  let result = rows;
  if (difficultyFilter !== "all") {
    result = result.filter((p) => p.difficulty === difficultyFilter);
  }
  if (tagFilter !== "all") {
    result = result.filter((p) => p.tags.some((t) => t.slug === tagFilter));
  }
  return result;
}
