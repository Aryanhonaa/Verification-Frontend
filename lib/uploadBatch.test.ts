import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { apiErrorMessage } from "./api";
import {
  finishSlotUpload,
  NO_SLOT_UPLOADS,
  partitionUploads,
  slotBusy,
  startSlotUpload,
} from "./uploadBatch";

describe("batch upload", () => {
  it("keeps all three selected files", () => {
    const files = [
      { name: "year-1.pdf", size: 1000 },
      { name: "year-2.pdf", size: 1000 },
      { name: "year-3.pdf", size: 1000 },
    ];
    const { accepted, errors } = partitionUploads(files, 10 * 1024 * 1024);
    assert.equal(accepted.length, 3);
    assert.deepEqual(errors, []);
  });
});

describe("upload slots are independent", () => {
  const BACHELOR = "TRANSCRIPT:bachelor";
  const MASTER = "TRANSCRIPT:master";

  it("a Master's upload finishing first leaves the Bachelor's slot uploading", () => {
    let s = startSlotUpload(NO_SLOT_UPLOADS, BACHELOR);
    s = startSlotUpload(s, MASTER);
    s = finishSlotUpload(s, MASTER, []);
    assert.equal(slotBusy(s, BACHELOR), true);
    assert.equal(slotBusy(s, MASTER), false);
    s = finishSlotUpload(s, BACHELOR, []);
    assert.equal(slotBusy(s, BACHELOR), false);
  });

  it("starting one slot never clears another slot's error", () => {
    let s = startSlotUpload(NO_SLOT_UPLOADS, BACHELOR);
    s = finishSlotUpload(s, BACHELOR, ["memo.pdf: Too many jobs in flight for this case"]);
    s = startSlotUpload(s, MASTER);
    assert.equal(s.errors[BACHELOR], "memo.pdf: Too many jobs in flight for this case");
    s = startSlotUpload(s, BACHELOR);
    assert.equal(s.errors[BACHELOR], undefined);
  });

  it("two uploads in the same slot keep it busy until both finish", () => {
    let s = startSlotUpload(NO_SLOT_UPLOADS, BACHELOR);
    s = startSlotUpload(s, BACHELOR);
    s = finishSlotUpload(s, BACHELOR, []);
    assert.equal(slotBusy(s, BACHELOR), true);
    s = finishSlotUpload(s, BACHELOR, []);
    assert.equal(slotBusy(s, BACHELOR), false);
  });
});

describe("api error text", () => {
  it("shows the specific message when the status text is Internal Server Error", () => {
    assert.equal(
      apiErrorMessage(
        { error: "Internal Server Error", message: "Job is already waiting" },
        500,
      ),
      "Job is already waiting",
    );
    assert.equal(
      apiErrorMessage({ error: "degreeLevel is required for Transcript and Certificate" }, 400),
      "degreeLevel is required for Transcript and Certificate",
    );
  });
});
