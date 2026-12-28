import { z } from "zod";

export const inbox = "lokeshhazraiem28@gmail.com";

// Browser identifiers from LokeshVerse's original public EmailJS form.
// Deployments can override the full set. Never put a private key here.
const portfolio = {
  service: "service_x4xisop",
  template: "template_u5g1vrl",
  publicKey: "k9tFQ8DrkAR_i0-ZY",
};
export function emailConfig(env: Partial<Record<string, string>> = {}) {
  const values = [
    env.VITE_EMAILJS_SERVICE_ID,
    env.VITE_EMAILJS_TEMPLATE_ID,
    env.VITE_EMAILJS_PUBLIC_KEY,
  ].map((s) => s?.trim() || "");
  if (values.every((s) => !s)) return portfolio;
  if (values.some((s) => !s || s.startsWith("your_emailjs_"))) return null;
  const [service, template, publicKey] = values;
  return { service, template, publicKey };
}

const singleLine = z
  .string()
  .trim()
  .regex(/^[^\r\n]*$/, "Use a single line");
export const schema = z.object({
  name: singleLine.min(2, "Name must be at least 2 characters").max(100),
  email: z.string().trim().email("Please enter a valid email").max(255),
  subject: singleLine.min(2, "Please enter a subject").max(200),
  message: z.string().trim().min(10, "Message must be at least 10 characters").max(5000),
});

export type Contact = z.infer<typeof schema>;
export function templateParams({ name, email, subject, message }: Contact) {
  return { from_name: name, from_email: email, subject, message, to_email: inbox, reply_to: email };
}

export function draftBody({ name, email, message }: Contact) {
  return [message, "", name, email].join("\r\n");
}
export function mailLink(data: Contact) {
  return `mailto:${inbox}?subject=${encodeURIComponent(data.subject)}&body=${encodeURIComponent(draftBody(data))}`;
}

export function gmailLink(data: Contact) {
  const query = new URLSearchParams({
    view: "cm",
    fs: "1",
    to: inbox,
    su: data.subject,
    body: draftBody(data),
  });
  return "https://mail.google.com/mail/?" + query;
}
