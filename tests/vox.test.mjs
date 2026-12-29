import test from "node:test";
import assert from "node:assert/strict";
import { answerFor, language, stops, tourText } from "../src/components/lab/vox.ts";
import { projects } from "../src/components/lab/catalog.ts";
import { resume } from "../src/components/lab/work.ts";
import handler from "../api/guide.js";

test("Recruiter and résumé paths include the real PDF and verified education", () => {
  const brief = answerFor("Why should we hire Lokesh?", "en");
  assert.match(brief.text, /CodeShield/);
  assert.ok(brief.actions.some((a) => a.url === resume));
  assert.match(answerFor("where did Lokesh study?", "en").text, /July 2024/);
  assert.match(answerFor("internship", "en").text, /YOLO11/);
  assert.deepEqual(answerFor("what is his salary?", "en").evidence, []);
});
test("Follow-ups keep the current project but explicit changes take priority", () => {
  const first = answerFor("RoboPulse", "en");
  assert.match(answerFor("How accurate was it?", "en", first.topic).text, /97.73%/);
  assert.match(answerFor("Which errors?", "en", first.topic).text, /obstruction/);
  assert.match(answerFor("What was the architecture?", "en", first.topic).text, /30 features/);
  const second = answerFor("AiSOME results", "en", first.topic);
  assert.match(second.text, /fourth/);
  assert.match(answerFor("Which models?", "en", second.topic).text, /MuRIL/);
  assert.match(answerFor("what is this section?", "en", first.topic, "contact").text, /gmail/);
});
test("Every project can be found, highlighted and opened at its own repository", () => {
  for (const p of projects) {
    const a = answerFor("show " + p.name, "en");
    assert.equal(a.move?.card, p.name);
    assert.ok(a.actions.some((v) => v.url === p.github));
  }
  assert.equal(answerFor("show me machine learning projects", "en").move?.group, "AI & ML");
  assert.equal(answerFor("Web projects", "en").move, undefined);
  assert.equal(answerFor("open web projects", "en").move?.group, "Web & games");
});
test("Language detection, translations and seven tour stops", () => {
  assert.equal(language("क्या कौशल हैं?", "en"), "hi");
  assert.equal(language("গবেষণা", "en"), "bn");
  assert.equal(language("CHITTI", "bn"), "bn");
  assert.match(answerFor("लोकेश की शिक्षा", "hi").text, /कोलकाता/);
  assert.match(answerFor("লোকেশের গবেষণা", "bn").text, /দ্বিতীয়/);
  assert.equal(stops.length, 7);
  for (const s of stops) {
    assert.ok(tourText(s, "en"));
    assert.match(tourText(s, "hi"), /[ऀ-ॿ]/);
    assert.match(tourText(s, "bn"), /[ঀ-৿]/);
  }
});
test("Optional server retrieves facts independently and returns only plain answer data", async (t) => {
  const env = {
    GUIDE_ENDPOINT: "https://example.invalid/chat",
    GUIDE_MODEL: "test",
    GUIDE_API_KEY: "test-only",
  };
  const before = { ...process.env };
  t.after(() => {
    for (const k of Object.keys(env))
      if (before[k] === undefined) delete process.env[k];
      else process.env[k] = before[k];
  });
  const request = async (body) => {
    const res = {
      status(n) {
        this.code = n;
        return this;
      },
      end() {
        return this;
      },
      json(value) {
        this.data = value;
        return this;
      },
    };
    await handler(
      {
        method: "POST",
        body,
        headers: { "content-type": "application/json", "x-real-ip": "test" },
      },
      res,
    );
    return res;
  };
  delete process.env.GUIDE_API_KEY;
  assert.equal((await request({ question: "RoboPulse" })).code, 503);
  Object.assign(process.env, env);
  const mock = t.mock.method(globalThis, "fetch", async () => ({
    ok: true,
    json: async () => ({ choices: [{ message: { content: "Test answer" } }] }),
  }));
  const result = await request({
    question: "Which model?",
    previous: "robopulse",
    lang: "bn",
    evidence: ["invented"],
    actions: ["run"],
  });
  assert.deepEqual(result.data, { answer: "Test answer" });
  const { messages } = JSON.parse(mock.mock.calls[0].arguments[1].body);
  assert.match(messages[0].content, /Extra Trees/);
  assert.match(messages[0].content, /Bengali/);
  assert.doesNotMatch(messages[0].content, /invented/);
  assert.equal((await request({ question: "x", lang: "invalid" })).code, 400);
  assert.equal((await request({ question: "x".repeat(181) })).code, 400);
  assert.equal((await request({ question: "unsupportedxyz" })).data.answer, "");
  assert.equal(mock.mock.callCount(), 1);
  mock.mock.mockImplementation(async () => {
    throw new Error("offline");
  });
  assert.equal((await request({ question: "RoboPulse" })).code, 503);
});
