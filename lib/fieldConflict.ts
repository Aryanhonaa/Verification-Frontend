/**
 * A field conflicts when another document printed a different value. A
 * labelled alternative (e.g. "same institution, abbreviated") is the same
 * value written another way and is not a conflict.
 */
export function hasFieldConflict(
  alternatives: ReadonlyArray<{ label?: string | null }> | null | undefined,
): boolean {
  return (alternatives ?? []).some((alt) => !alt.label);
}

/** Why Verify details cannot continue to the assessment, or null when it can. */
export function continueBlockReason(input: {
  hasTranscriptData: boolean;
  loading: boolean;
  lateralOpen: boolean;
  subjectCount: number | null | undefined;
}): string | null {
  if (input.lateralOpen) return "Answer the lateral-entry question first";
  if (!input.hasTranscriptData || input.loading) return "Waiting for transcript data";
  if (!input.subjectCount) return "No subjects found";
  return null;
}
