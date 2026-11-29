import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { businessKeyword, businessTaggedLevels } from "./businessDegree";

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

  it("tags a business degree as soon as its title is read", () => {
    assert.deepEqual([...businessTaggedLevels([bba])], ["bachelor"]);
  });

  it("no tag with an engineering qualification on file, the engineering tick, or a diploma", () => {
    assert.equal(businessTaggedLevels([bba, { degreeLevel: "diploma", title: "Diploma in Civil Engineering" }]).size, 0);
    assert.equal(businessTaggedLevels([bba], true).size, 0);
    assert.equal(businessTaggedLevels([{ degreeLevel: "diploma", title: "Diploma of Business" }]).size, 0);
  });
});
