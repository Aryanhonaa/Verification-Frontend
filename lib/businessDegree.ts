/**
 * Business-degree tag while the qualification is being entered (Upload &
 * details, Verify details). Same keywords and rule as the API's Gate 1 flag
 * (Verification-backend src/assess/businessDegree.ts); Gate 1 decides.
 */

const BUSINESS_KEYWORDS: ReadonlyArray<{ keyword: string; re: RegExp }> = [
  { keyword: "Business Administration", re: /\bbusiness\s+administration\b/i },
  { keyword: "Public Administration", re: /\bpublic\s+administration\b/i },
  { keyword: "MBA", re: /\bm\.?\s?b\.?\s?a\b\.?/i },
  { keyword: "BBA", re: /\bb\.?\s?b\.?\s?a\b\.?/i },
  { keyword: "B.Com", re: /\bb\.?\s?com\b\.?/i },
  { keyword: "Commerce", re: /\bcommerce\b/i },
  { keyword: "Business", re: /\bbusiness\b/i },
  { keyword: "Accounting", re: /\baccount(?:ing|ancy)\b/i },
  { keyword: "Finance", re: /\bfinanc(?:e|ial)\b/i },
  { keyword: "Economics", re: /\beconomics?\b/i },
  { keyword: "Marketing", re: /\bmarketing\b/i },
  { keyword: "Management", re: /\bmanagement\b/i },
];

const ENGINEERING_WORD =
  /\b(?:engineering|engineer|engg|b\.?\s?e\b\.?|b\.?\s?eng\b|m\.?\s?eng\b|b\.?\s?tech\b|m\.?\s?tech\b|b\.?\s?sc\.?\s?(?:\(\s*)?engg?\b)/i;

const DEGREE_LEVELS = new Set(["bachelor", "master", "phd"]);

export const BUSINESS_DEGREE_TAG = "Business degree – manual review";
export const BUSINESS_DEGREE_NOTE = "Will go to manual review, not automatic scoring";

/** The business keyword in this title / field, or null (engineering words win). */
export function businessKeyword(title: string | null | undefined, field?: string | null): string | null {
  const text = [title, field].filter((v) => v?.trim()).join(" ");
  if (!text || ENGINEERING_WORD.test(text)) return null;
  return BUSINESS_KEYWORDS.find((k) => k.re.test(text))?.keyword ?? null;
}

export type QualificationForTag = {
  degreeLevel: string;
  title: string | null | undefined;
  field?: string | null;
};

/**
 * Degree levels to tag: a business Bachelor / Master / PhD, unless an
 * engineering qualification is on file or the engineering-titled tick is set.
 */
export function businessTaggedLevels(
  quals: readonly QualificationForTag[],
  engineeringTitledDegree?: boolean | null,
): Set<string> {
  const tagged = new Set<string>();
  if (engineeringTitledDegree) return tagged;
  if (quals.some((q) => ENGINEERING_WORD.test(`${q.title ?? ""} ${q.field ?? ""}`))) return tagged;
  for (const q of quals) {
    if (DEGREE_LEVELS.has(q.degreeLevel) && businessKeyword(q.title, q.field)) tagged.add(q.degreeLevel);
  }
  return tagged;
}
