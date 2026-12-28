import test from "node:test";
import assert from "node:assert/strict";
import {
  schema,
  inbox,
  emailConfig,
  templateParams,
  gmailLink,
  mailLink,
} from "../src/components/lokeshverse/contact.ts";

const visitor = {
  name: "Ada Example",
  email: "ada+robotics@example.org",
  subject: "AI & robotics #1?",
  message: "How can we collaborate?\nThanks!",
};

test("The portfolio can send without Vercel overrides and never mixes two accounts", () => {
  const defaults = emailConfig({});
  assert.ok(
    defaults.service.startsWith("service_") &&
      defaults.template.startsWith("template_") &&
      defaults.publicKey,
  );
  const env = { VITE_EMAILJS_SERVICE_ID: " custom " };
  assert.equal(emailConfig(env), null);
  assert.deepEqual(
    emailConfig({ ...env, VITE_EMAILJS_TEMPLATE_ID: "t", VITE_EMAILJS_PUBLIC_KEY: "k" }),
    { service: "custom", template: "t", publicKey: "k" },
  );
});

test("The recipient stays fixed and replies go to the validated visitor", () => {
  const params = templateParams(
    schema.parse({ ...visitor, name: "  Ada Example  ", to_email: "other@example.org" }),
  );
  assert.equal(inbox, "lokeshhazraiem28@gmail.com");
  assert.equal("to_email" in params, false);
  assert.equal(params.from_name, visitor.name);
  assert.equal(params.reply_to, visitor.email);
  assert.equal(params.from_email, visitor.email);
  assert.equal(params.message, visitor.message);
  assert.equal(params.subject, visitor.subject);
});

test("Invalid addresses, multiline headers and short messages are rejected", () => {
  for (const patch of [
    { name: " " },
    { email: "ada@" },
    { subject: "Hi\r\nBcc: example" },
    { message: "  hello  " },
  ]) {
    assert.equal(schema.safeParse({ ...visitor, ...patch }).success, false);
  }
});

test("The backup draft preserves punctuation and newlines without adding recipients", () => {
  const url = new URL(mailLink(visitor));
  assert.equal(url.protocol, "mailto:");
  assert.equal(url.pathname, inbox);
  assert.equal(url.searchParams.get("subject"), visitor.subject);
  assert.equal(
    url.searchParams.get("body"),
    [visitor.message, "", visitor.name, visitor.email].join("\r\n"),
  );
});
test("The webmail option carries the same draft into Gmail", () => {
  const url = new URL(gmailLink(visitor));
  assert.equal(url.origin, "https://mail.google.com");
  assert.equal(url.searchParams.get("to"), inbox);
  assert.equal(url.searchParams.get("su"), visitor.subject);
  assert.equal(url.searchParams.get("body"), new URL(mailLink(visitor)).searchParams.get("body"));
});
