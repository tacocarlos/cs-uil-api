"use client";

import { Search, X } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { cn } from "@/lib/utils";
import { LabelFilters } from "@/components/problems/problem-labels";
import type { ProblemTag } from "@/lib/problem-labels";

const COMPETITION_LEVELS = [
  "invA",
  "invB",
  "district",
  "state",
  "region",
  "custom",
] as const;

const LEVEL_LABELS: Record<string, string> = {
  invA: "Inv A",
  invB: "Inv B",
  district: "District",
  state: "State",
  region: "Region",
  custom: "Custom",
};

const VERIFICATION_OPTIONS = [
  { value: "needs-review", label: "Needs Review" },
  { value: "passed", label: "Verified" },
  { value: "failed", label: "Mismatch" },
  { value: "error", label: "Run Error" },
  { value: "skipped", label: "Not Checkable" },
  { value: "unverified", label: "Unchecked" },
] as const;

export interface ProblemsToolbarProps {
  searchQuery: string;
  onSearchChange: (value: string) => void;
  levelFilter: string;
  onLevelFilterChange: (value: string) => void;
  statusFilter: string;
  onStatusFilterChange: (value: string) => void;
  verificationFilter: string;
  onVerificationFilterChange: (value: string) => void;
  yearFilter: string;
  onYearFilterChange: (value: string) => void;
  availableYears: number[];
  difficultyFilter: string;
  onDifficultyFilterChange: (v: string) => void;
  tagFilter: string;
  onTagFilterChange: (v: string) => void;
  availableTags: ProblemTag[];
  totalCount: number;
  filteredCount: number;
  onReset: () => void;
}

export function ProblemsToolbar({
  searchQuery,
  onSearchChange,
  levelFilter,
  onLevelFilterChange,
  statusFilter,
  onStatusFilterChange,
  verificationFilter,
  onVerificationFilterChange,
  yearFilter,
  onYearFilterChange,
  availableYears,
  difficultyFilter,
  onDifficultyFilterChange,
  tagFilter,
  onTagFilterChange,
  availableTags,
  totalCount,
  filteredCount,
  onReset,
}: ProblemsToolbarProps) {
  const hasActiveFilters =
    searchQuery !== "" ||
    levelFilter !== "all" ||
    statusFilter !== "all" ||
    verificationFilter !== "all" ||
    yearFilter !== "all" ||
    difficultyFilter !== "all" ||
    tagFilter !== "all";

  const isFiltered = filteredCount !== totalCount;

  return (
    <div className="flex flex-col gap-3">
      {/* Controls row */}
      <div className="flex flex-wrap items-center gap-2">
        {/* Search input */}
        <div className="relative min-w-48 flex-1">
          <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            placeholder="Search problems…"
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            className="pl-9"
          />
        </div>

        {/* Filters */}
        <div className="flex flex-wrap items-center gap-2">
          {/* Level filter */}
          <Select value={levelFilter} onValueChange={onLevelFilterChange}>
            <SelectTrigger className="w-35">
              <SelectValue placeholder="All Levels" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Levels</SelectItem>
              {COMPETITION_LEVELS.map((level) => (
                <SelectItem key={level} value={level}>
                  {LEVEL_LABELS[level] ?? level}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>

          {/* Status filter */}
          <Select value={statusFilter} onValueChange={onStatusFilterChange}>
            <SelectTrigger className="w-35">
              <SelectValue placeholder="All Statuses" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Statuses</SelectItem>
              <SelectItem value="active">Active</SelectItem>
              <SelectItem value="inactive">Inactive</SelectItem>
            </SelectContent>
          </Select>

          {/* Verification filter */}
          <Select
            value={verificationFilter}
            onValueChange={onVerificationFilterChange}
          >
            <SelectTrigger className="w-40">
              <SelectValue placeholder="All Checks" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Checks</SelectItem>
              {VERIFICATION_OPTIONS.map((option) => (
                <SelectItem key={option.value} value={option.value}>
                  {option.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>

          {/* Year filter */}
          <Select value={yearFilter} onValueChange={onYearFilterChange}>
            <SelectTrigger className="w-30">
              <SelectValue placeholder="All Years" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Years</SelectItem>
              {availableYears.map((year) => (
                <SelectItem key={year} value={String(year)}>
                  {year}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>

  <LabelFilters
            difficultyFilter={difficultyFilter}
            onDifficultyFilterChange={onDifficultyFilterChange}
            tagFilter={tagFilter}
            onTagFilterChange={onTagFilterChange}
            availableTags={availableTags}
          />

          {/* Reset button — only visible when a filter is active */}
          {hasActiveFilters && (
            <Button
              variant="ghost"
              size="sm"
              onClick={onReset}
              className="gap-1.5 text-muted-foreground hover:text-foreground"
              aria-label="Reset all filters"
            >
              <X className="size-4" />
              Reset
            </Button>
          )}
        </div>
      </div>

      {/* Result count */}
      <p
        className={cn(
          "text-xs text-muted-foreground",
          isFiltered && "font-medium text-foreground/70",
        )}
      >
        {isFiltered ? (
          <>
            Showing{" "}
            <span className="font-semibold text-foreground">
              {filteredCount}
            </span>{" "}
            of{" "}
            <span className="font-semibold text-foreground">{totalCount}</span>{" "}
            {totalCount === 1 ? "problem" : "problems"}
          </>
        ) : (
          <>{totalCount === 1 ? "1 problem" : `${totalCount} problems`}</>
        )}
      </p>
    </div>
  );
}
