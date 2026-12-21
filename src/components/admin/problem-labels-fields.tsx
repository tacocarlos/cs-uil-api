"use client";

import { useEffect, useState, useTransition } from "react";
import { Loader2, Plus } from "lucide-react";
import { toast } from "sonner";

import {
  Combobox,
  ComboboxChip,
  ComboboxChips,
  ComboboxChipsInput,
  ComboboxContent,
  ComboboxEmpty,
  ComboboxItem,
  ComboboxList,
  ComboboxValue,
  useComboboxAnchor,
} from "@/components/ui/combobox";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import {
  type Difficulty,
  DIFFICULTIES,
  DIFFICULTY_LABELS,
  type ProblemTag,
  tagSlug,
} from "@/lib/problem-labels";
import { createTag, getTags } from "@/server/actions/tags";

/** Shared across pickers on a page so the list is fetched once. */
let tagsRequest: Promise<ProblemTag[]> | null = null;

function loadTags(): Promise<ProblemTag[]> {
  tagsRequest ??= getTags().catch((e: unknown) => {
    tagsRequest = null;
    throw e;
  });
  return tagsRequest;
}

const UNSET = "unset";

export interface ProblemLabels {
  difficulty: Difficulty | null;
  /** Tag slugs */
  tags: string[];
}

interface ProblemLabelsFieldsProps {
  value: ProblemLabels;
  onChange: (value: ProblemLabels) => void;
  disabled?: boolean;
  /** Shown under the fields, e.g. "Suggested by AI" */
  hint?: string;
  /** "row" puts difficulty beside tags on wide screens; "stacked" never does. */
  layout?: "row" | "stacked";
}

/** Difficulty picker and tag picker for the problem editors. */
export function ProblemLabelsFields({
  value,
  onChange,
  disabled = false,
  hint,
  layout = "row",
}: ProblemLabelsFieldsProps): React.JSX.Element {
  const [allTags, setAllTags] = useState<ProblemTag[]>([]);
  const [query, setQuery] = useState("");
  const [isCreating, startCreating] = useTransition();
  const anchor = useComboboxAnchor();

  useEffect(() => {
    loadTags()
      .then(setAllTags)
      .catch(() => toast.error("Could not load tags."));
  }, []);

  const bySlug = new Map(allTags.map((t) => [t.slug, t]));
  // Keep tags the list hasn't loaded yet (or that were deleted) visible.
  const selected = value.tags.map(
    (slug) => bySlug.get(slug) ?? { slug, name: slug },
  );

  const trimmed = query.trim();
  const canCreate =
    trimmed.length > 0 &&
    tagSlug(trimmed).length > 0 &&
    !bySlug.has(tagSlug(trimmed));

  function handleCreate(): void {
    startCreating(async () => {
      const result = await createTag(trimmed);
      if (!result.success) {
        toast.error(result.error);
        return;
      }
      const created = result.tag;
      setAllTags((prev) =>
        prev.some((t) => t.slug === created.slug)
          ? prev
          : [...prev, created].sort((a, b) => a.name.localeCompare(b.name)),
      );
      tagsRequest = null;
      setQuery("");
      if (!value.tags.includes(created.slug)) {
        onChange({ ...value, tags: [...value.tags, created.slug] });
      }
    });
  }

  return (
    <div
      className={
        layout === "row" ? "grid gap-3 sm:grid-cols-[10rem_1fr]" : "grid gap-4"
      }
    >
      <div className="grid gap-1.5">
        <Label>Difficulty</Label>
        <Select
          value={value.difficulty ?? UNSET}
          onValueChange={(v) =>
            onChange({
              ...value,
              difficulty: v === UNSET ? null : (v as Difficulty),
            })
          }
          disabled={disabled}
        >
          <SelectTrigger className="w-full">
            <SelectValue placeholder="Not set" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value={UNSET}>Not set</SelectItem>
            {DIFFICULTIES.map((d) => (
              <SelectItem key={d} value={d}>
                {DIFFICULTY_LABELS[d]}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <div className="grid gap-1.5">
        <Label>Tags</Label>
        <Combobox
          items={allTags}
          multiple
          value={selected}
          onValueChange={(tags: ProblemTag[]) =>
            onChange({ ...value, tags: tags.map((t) => t.slug) })
          }
          inputValue={query}
          onInputValueChange={setQuery}
          isItemEqualToValue={(a: ProblemTag, b: ProblemTag) => a.slug === b.slug}
          itemToStringLabel={(t: ProblemTag) => t.name}
          disabled={disabled}
        >
          <ComboboxChips ref={anchor}>
            <ComboboxValue>
              {(tags: ProblemTag[]) =>
                tags.map((t) => <ComboboxChip key={t.slug}>{t.name}</ComboboxChip>)
              }
            </ComboboxValue>
            <ComboboxChipsInput
              placeholder={selected.length === 0 ? "Add tags…" : ""}
              onKeyDown={(e) => {
                if (e.key === "Enter" && canCreate && !isCreating) {
                  const matches = allTags.some((t) =>
                    t.name.toLowerCase().includes(trimmed.toLowerCase()),
                  );
                  if (!matches) {
                    e.preventDefault();
                    handleCreate();
                  }
                }
              }}
            />
          </ComboboxChips>
          <ComboboxContent anchor={anchor}>
            <ComboboxEmpty>No matching tags.</ComboboxEmpty>
            <ComboboxList>
              {(t: ProblemTag) => (
                <ComboboxItem key={t.slug} value={t}>
                  {t.name}
                </ComboboxItem>
              )}
            </ComboboxList>
            {canCreate && (
              <div className="border-t p-1.5">
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  className="w-full justify-start"
                  disabled={isCreating}
                  onClick={handleCreate}
                >
                  {isCreating ? (
                    <Loader2 className="size-4 animate-spin" />
                  ) : (
                    <Plus className="size-4" />
                  )}
                  Create tag “{trimmed}”
                </Button>
              </div>
            )}
          </ComboboxContent>
        </Combobox>
      </div>

      {hint && (
        <p
          className={`text-xs text-muted-foreground ${layout === "row" ? "sm:col-span-2" : ""}`}
        >
          {hint}
        </p>
      )}
    </div>
  );
}
