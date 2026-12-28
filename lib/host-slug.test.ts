import assert from "node:assert/strict";
import test from "node:test";
import { publicHostSlug } from "./host-slug";

test("uses the stored slug when a host has one", () => {
  assert.equal(publicHostSlug("maya-test", "Maya Test", "person-1"), "maya-test");
});

test("falls back to the host name when the slug was never saved", () => {
  assert.equal(publicHostSlug(null, "Aaron K", "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaa1"), "aaron-k");
  assert.equal(publicHostSlug("", "Aaron K.", "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaa1"), "aaron-k");
});
