export type UploadCandidate = { name: string; size: number };

const EXT = /\.(pdf|png|jpe?g|docx)$/i;

/** Every selected file is uploaded. Oversized or unsupported files are reported, not dropped silently. */
export function partitionUploads<T extends UploadCandidate>(
  files: readonly T[],
  maxBytes: number,
): { accepted: T[]; errors: string[] } {
  const accepted: T[] = [];
  const errors: string[] = [];
  for (const file of files) {
    if (file.size > maxBytes) {
      errors.push(`${file.name}: File exceeds the 10 MB size limit`);
      continue;
    }
    if (!EXT.test(file.name)) {
      errors.push(`${file.name}: Accepted formats: PDF, PNG, JPG, DOCX`);
      continue;
    }
    accepted.push(file);
  }
  return { accepted, errors };
}

/**
 * Upload state per slot ("CV", "TRANSCRIPT:bachelor", "CERTIFICATE:master" …):
 * uploads in one slot never clear another slot's busy state or errors.
 */
export type SlotUploads = {
  /** Uploads still running per slot. */
  busy: Readonly<Record<string, number>>;
  /** Last error text per slot. */
  errors: Readonly<Record<string, string>>;
};

export const NO_SLOT_UPLOADS: SlotUploads = { busy: {}, errors: {} };

export function startSlotUpload(s: SlotUploads, key: string): SlotUploads {
  const errors = { ...s.errors };
  delete errors[key];
  return { busy: { ...s.busy, [key]: (s.busy[key] ?? 0) + 1 }, errors };
}

export function finishSlotUpload(s: SlotUploads, key: string, errors: readonly string[]): SlotUploads {
  const busy = { ...s.busy };
  const left = (busy[key] ?? 1) - 1;
  if (left > 0) busy[key] = left;
  else delete busy[key];
  const nextErrors = { ...s.errors };
  if (errors.length) nextErrors[key] = errors.join("; ");
  return { busy, errors: nextErrors };
}

export function slotBusy(s: SlotUploads, key: string): boolean {
  return (s.busy[key] ?? 0) > 0;
}
