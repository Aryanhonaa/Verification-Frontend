import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { businessDegreeTags, businessKeyword } from "./businessDegree";

/** Same titles as Verification-backend src/assess/businessDegree.test.ts (the two matchers must agree). */
const KEYWORD_CASES: Array<[string, string | null, string | null]> = [
  ["Bachelor of Business Administration", null, "Business Administration"],
  ["BBA (Hons)", null, "BBA"],
  ["M.B.A.", null, "MBA"],
  ["B.Com", null, "B.Com"],
  ["Bachelor of Commerce", null, "Commerce"],
  ["Master of Public Administration", null, "Public Administration"],
  ["Bachelor of Science", "Accounting", "Accounting"],
  ["Master of Science", "Finance", "Finance"],
  ["Bachelor of Arts in Economics", null, "Economics"],
  ["Bachelor of Marketing", null, "Marketing"],
  ["Bachelor of Hotel Management", null, "Management"],
  ["Master of Engineering Management", null, null],
  ["MBA in Engineering Management", null, null],
  ["B.Tech in Civil Engineering", null, null],
  ["Bachelor of Science", "Industrial Engineering and Management", null],
  ["Bachelor of Arts", null, null],
  ["Bachelor of Computer Science", null, null],
];

describe("business keyword", () => {
  for (const [title, field, expected] of KEYWORD_CASES) {
    it(`${title}${field ? ` / ${field}` : ""} → ${expected ?? "none"}`, () => {
      assert.equal(businessKeyword(title, field), expected);
    });
  }
});

describe("business tag on the qualification", () => {
  const bba = { degreeLevel: "bachelor", title: "Bachelor of Business Administration" };
  const mba = { degreeLevel: "master", title: "Master of Business Administration (MBA)", field: "Finance" };

  it("a business degree alone is tagged for manual review as soon as its title is read", () => {
    assert.deepEqual([...businessDegreeTags([bba])], [["bachelor", "manual_review"]]);
  });

  it("B.Tech + MBA: the MBA is tagged not used for assessment, the B.Tech is not tagged", () => {
    const btech = { degreeLevel: "bachelor", title: "B. Tech. ELECTRONICS & COMMUNICATION ENGINEERING" };
    assert.deepEqual([...businessDegreeTags([mba, btech])], [["master", "not_used"]]);
    assert.deepEqual([...businessDegreeTags([mba, btech], true)], [["master", "not_used"]]);
  });

  it("the engineering tick belongs to the other degree, never to the business degree", () => {
    const btech = { degreeLevel: "bachelor", title: "Bachelor of Technology" };
    assert.deepEqual([...businessDegreeTags([mba, btech], true)], [["master", "not_used"]]);
    assert.deepEqual([...businessDegreeTags([bba], true)], [["bachelor", "manual_review"]]);
  });

  it("a business diploma is not tagged", () => {
    assert.equal(businessDegreeTags([{ degreeLevel: "diploma", title: "Diploma of Business" }]).size, 0);
  });
});
