import test from "node:test";
import assert from "node:assert/strict";
import { findPassages } from "../src/components/lab/passages.ts";
import events from "../src/components/lab/events.json" with { type: "json" };
import { cases, notes } from "../src/components/lab/work.ts";
import { readFileSync } from "node:fs";
import handler from "../api/guide.js";
test("Six LP1 events, six axes, two errors and a real force dip", () => {
  assert.equal(events.length, 6);
  for (const e of events) {
    assert.equal(e.readings.length, 15);
    assert.ok(e.readings.every((row) => row.length === 6 && row.every(Number.isFinite)));
  }
  assert.deepEqual(
    events.filter((e) => e.actual !== e.predicted).map((e) => e.id),
    [53, 76],
  );
  assert.equal(events.find((e) => e.id === 36).readings[6][2], -1235);
});
test("Guide links to supporting passages and handles no hits", () => {
  assert.match(findPassages("AiSOME results")[0].excerpt, /fourth/);
  assert.match(findPassages("What did RoboPulse get wrong?")[0].excerpt, /86 of 88/);
  assert.equal(findPassages("unicorns").length, 0);
});
test("Sitemap covers every case study and article", () => {
  const xml = readFileSync("public/sitemap.xml", "utf8");
  for (const url of [...cases.map((c) => c.url), ...notes.map((n) => "/notes/" + n[0])])
    assert.ok(xml.includes(url + "</loc>"));
});
test("Guide API rejects GET and runs without a key", async () => {
  const mock = {
    status(n) {
      this.code = n;
      return this;
    },
    end() {},
  };
  await handler({ method: "GET" }, mock);
  assert.equal(mock.code, 405);
  if (!process.env.GUIDE_API_KEY) {
    await handler({ method: "POST" }, mock);
    assert.equal(mock.code, 503);
  }
});
