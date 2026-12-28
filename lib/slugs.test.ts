import assert from "node:assert/strict";
import test from "node:test";
import { adminNightPath, nightPath } from "./slugs";

test("public session paths use /sessions", () => {
  assert.equal(nightPath({ id: "night-1", slug: "jan-24-are-we-lonelier-than-we-admit" }), "/sessions/jan-24-are-we-lonelier-than-we-admit");
  assert.equal(
    nightPath({ id: "night-1", slug: "jan-24-are-we-lonelier-than-we-admit" }, "/survey"),
    "/sessions/jan-24-are-we-lonelier-than-we-admit/survey",
  );
});

test("admin session paths use /admin/sessions", () => {
  assert.equal(adminNightPath({ id: "night-1", slug: "jan-24-are-we-lonelier-than-we-admit" }), "/admin/sessions/jan-24-are-we-lonelier-than-we-admit");
});
