import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { continueBlockReason, hasFieldConflict } from "./fieldConflict";

describe("hasFieldConflict", () => {
  it("ignores a labelled same-institution alternative", () => {
    assert.equal(hasFieldConflict([{ label: "same institution, abbreviated" }]), false);
    assert.equal(hasFieldConflict([]), false);
    assert.equal(hasFieldConflict(undefined), false);
  });

  it("flags a different printed value", () => {
    assert.equal(hasFieldConflict([{ label: "same institution, abbreviated" }, {}]), true);
  });
});

describe("continueBlockReason", () => {
  const ready = { hasTranscriptData: true, loading: false, lateralOpen: false, subjectCount: 57 };

  it("lets a case with subjects continue", () => {
    assert.equal(continueBlockReason(ready), null);
  });

  it("blocks with the reason when no subjects were read", () => {
    assert.equal(continueBlockReason({ ...ready, subjectCount: 0 }), "No subjects found");
  });

  it("keeps the earlier waiting and lateral-entry reasons", () => {
    assert.equal(
      continueBlockReason({ ...ready, hasTranscriptData: false, subjectCount: 0 }),
      "Waiting for transcript data",
    );
    assert.equal(
      continueBlockReason({ ...ready, lateralOpen: true }),
      "Answer the lateral-entry question first",
    );
  });
});
