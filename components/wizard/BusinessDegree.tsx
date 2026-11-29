import type { BusinessDegreeFlag } from "@/lib/types";
import {
  BUSINESS_DEGREE_NOT_USED_TAG,
  BUSINESS_DEGREE_NOTE,
  BUSINESS_DEGREE_TAG,
  type BusinessTagKind,
} from "@/lib/businessDegree";

const ORANGE = "bg-[#fff7ed] text-[#b45309] ring-1 ring-[#fdba74]/60";

/**
 * Orange business-degree tag next to a qualification: "manual review" (the
 * note is shown with `withNote`) or "not used for assessment".
 */
export function BusinessDegreeTag({
  kind = "manual_review",
  withNote = false,
}: {
  kind?: BusinessTagKind;
  withNote?: boolean;
}) {
  const manual = kind === "manual_review";
  return (
    <span className="inline-flex flex-wrap items-center gap-2">
      <span className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${ORANGE}`}>
        {manual ? BUSINESS_DEGREE_TAG : BUSINESS_DEGREE_NOT_USED_TAG}
      </span>
      {withNote && manual ? <span className="text-xs text-[#b45309]">{BUSINESS_DEGREE_NOTE}</span> : null}
    </span>
  );
}

/** Small "Manual review" badge (Clients list). */
export function ManualReviewBadge({ title }: { title?: string }) {
  return (
    <span title={title} className={`rounded-full px-2 py-0.5 text-[11px] font-medium ${ORANGE}`}>
      Manual review
    </span>
  );
}

/**
 * Business-degree banner: the qualification's title, field of study, the
 * keyword that matched and the reason. `compact` (Final review, Approval)
 * keeps it to the flag and the reason.
 */
export function BusinessDegreeBanner({
  flag,
  compact = false,
}: {
  flag: BusinessDegreeFlag;
  compact?: boolean;
}) {
  return (
    <section
      role="status"
      aria-label="Business degree"
      className="rounded-2xl border border-[#fdba74] bg-[#fff7ed] px-4 py-3 text-sm leading-snug text-[#9a3412]"
    >
      <p className="font-semibold">{BUSINESS_DEGREE_TAG}</p>
      {compact ? null : (
        <dl className="mt-2 grid gap-x-6 gap-y-1 text-xs sm:grid-cols-3">
          <div>
            <dt className="text-[#b45309]">Title</dt>
            <dd className="font-medium">{flag.title || "—"}</dd>
          </div>
          <div>
            <dt className="text-[#b45309]">Field of study</dt>
            <dd className="font-medium">{flag.field || "—"}</dd>
          </div>
          <div>
            <dt className="text-[#b45309]">Matched keyword</dt>
            <dd className="font-medium">{flag.keyword}</dd>
          </div>
        </dl>
      )}
      <p className="mt-2">{flag.reason}</p>
    </section>
  );
}

/**
 * Info note on Assessment: a qualification Gate 1 set aside next to the
 * engineering qualification that is scored (no manual-review block).
 */
export function NotUsedForAssessmentNote({
  title,
  reason,
}: {
  title: string;
  reason: string;
}) {
  return (
    <p
      role="note"
      className="rounded-xl border border-[#fdba74]/70 bg-[#fff7ed] px-3 py-2 text-xs leading-snug text-[#9a3412]"
    >
      <span className="font-semibold">{title} not used for assessment.</span> {reason}
    </p>
  );
}
