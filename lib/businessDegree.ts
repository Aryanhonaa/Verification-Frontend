/**
 * Business-degree tag while the qualification is being entered (Upload &
 * details, Verify details). Same keywords as the API's Gate 1 flag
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
export const BUSINESS_DEGREE_NOT_USED_TAG = "Business degree – not used for assessment";

/**
 * "manual_review": no engineering qualification on file, the case goes to
 * manual review. "not_used": an engineering qualification is on file and is
 * assessed; the business degree and its subjects are not used.
 */
export type BusinessTagKind = "manual_review" | "not_used";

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
 * Tag per qualification: each business Bachelor / Master / PhD, judged on its
 * own title and field of study. The engineering-titled tick belongs to the
 * other (non-business) degree, so it never removes the tag; it only means an
 * engineering qualification is on file.
 */
export function businessDegreeTags(
  quals: readonly QualificationForTag[],
  engineeringTitledDegree?: boolean | null,
): Map<string, BusinessTagKind> {
  const isBusiness = (q: QualificationForTag) =>
    DEGREE_LEVELS.has(q.degreeLevel) && Boolean(businessKeyword(q.title, q.field));
  const business = quals.filter(isBusiness);
  const others = quals.filter((q) => !isBusiness(q));
  const engineeringOnFile =
    others.some((q) => ENGINEERING_WORD.test(`${q.title ?? ""} ${q.field ?? ""}`)) ||
    (engineeringTitledDegree === true && others.some((q) => DEGREE_LEVELS.has(q.degreeLevel)));
  const kind: BusinessTagKind = engineeringOnFile ? "not_used" : "manual_review";
  return new Map(business.map((q) => [q.degreeLevel, kind]));
}
