import { test } from "node:test";
import assert from "node:assert/strict";
import {
  emptyInquiry,
  INQUIRY_DRAFT_KEY,
  readInquiryDraft,
  saveInquiryDraft,
} from "../src/app/website/inquiryDraft";

function storage() {
  const data = new Map<string, string>();
  return {
    getItem: (key: string) => data.get(key) ?? null,
    setItem: (key: string, value: string) => {
      data.set(key, value);
    },
    removeItem: (key: string) => {
      data.delete(key);
    },
  };
}
test("draft preserves unfinished fields but never consent or unexpected fields", () => {
  const store = storage();
  const form = {
    ...emptyInquiry,
    name: "Visitor",
    email: "unfinished@",
    message: "My plans",
    consent: true,
    honeypot: "bot",
  };
  assert.equal(saveInquiryDraft(store, form, 100), true);
  assert.deepEqual(readInquiryDraft(store, 101), {
    ...emptyInquiry,
    name: form.name,
    email: form.email,
    message: form.message,
  });
  assert.doesNotMatch(store.getItem(INQUIRY_DRAFT_KEY)!, /consent|honeypot/);
});
test("clearing the form removes its draft and drafts expire after 24 hours", () => {
  const store = storage();
  saveInquiryDraft(store, { ...emptyInquiry, message: "Test" }, 100);
  assert.equal(readInquiryDraft(store, 100 + 24 * 60 * 60 * 1000 + 1), null);
  assert.equal(store.getItem(INQUIRY_DRAFT_KEY), null);
  saveInquiryDraft(store, { ...emptyInquiry, name: "Test" }, 100);
  saveInquiryDraft(store, emptyInquiry, 101);
  assert.equal(store.getItem(INQUIRY_DRAFT_KEY), null);
});
test("older inquiry drafts remain usable when new optional fields are added", () => {
  const store = storage();
  store.setItem(
    INQUIRY_DRAFT_KEY,
    JSON.stringify({
      savedAt: 100,
      fields: {
        name: "Visitor",
        email: "visitor@example.com",
        phone: "09123456789",
        projectType: "Renovation",
        projectLocation: "Marikina",
        budgetRange: "demo-middle",
        timeline: "Next summer",
        message: "Kitchen renovation",
      },
    }),
  );
  assert.deepEqual(readInquiryDraft(store, 101), {
    ...emptyInquiry,
    name: "Visitor",
    email: "visitor@example.com",
    phone: "09123456789",
    projectType: "Renovation",
    projectLocation: "Marikina",
    budgetRange: "unsure",
    timeline: "Next summer",
    message: "Kitchen renovation",
  });
});
test("corrupt, overlong and unavailable draft storage cannot break the form", () => {
  const store = storage();
  for (const data of [
    "{",
    "null",
    JSON.stringify({
      savedAt: 1,
      fields: { ...emptyInquiry, message: "x".repeat(4001) },
    }),
    JSON.stringify({ savedAt: 1, fields: { ...emptyInquiry, name: {} } }),
  ]) {
    store.setItem(INQUIRY_DRAFT_KEY, data);
    assert.equal(readInquiryDraft(store, 2), null);
  }
  const blocked = {
    getItem() {
      throw new Error("blocked");
    },
    setItem() {
      throw new Error("blocked");
    },
    removeItem() {
      throw new Error("blocked");
    },
  };
  assert.equal(readInquiryDraft(blocked), null);
  assert.equal(saveInquiryDraft(blocked, emptyInquiry), false);
});
