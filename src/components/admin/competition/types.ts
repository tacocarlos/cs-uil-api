import type { ExtractedProblem } from "@/server/extraction/types";

export interface EditableProblem extends ExtractedProblem {
  /**
   * Stable client-side identity. `number` is renumbered when problems are
   * removed, so async work (background verification) keys off this instead.
   */
  uid: string;
  /** True when local edits have not been committed to the parent state */
  isDirty: boolean;
  /** Whether this problem will be visible to students after saving */
  enabled: boolean;
  /**
   * True once an admin changes the suggested difficulty or tags; the save
   * then records the labels as admin-set rather than the classifier's.
   */
  labelsEdited: boolean;
}

export interface CompetitionFormState {
  year: string; // empty string = not set
  level: string; // one of the COMPETITION_LEVELS or ""
  enabled: boolean;
  studentPacketUrl: string;
  dataZipUrl: string;
}

export const COMPETITION_LEVELS = [
  "invA",
  "invB",
  "district",
  "state",
  "region",
  "custom",
] as const;

export const LEVEL_LABELS: Record<string, string> = {
  invA: "Invitational A",
  invB: "Invitational B",
  district: "District",
  state: "State",
  region: "Region",
  custom: "Custom",
};
