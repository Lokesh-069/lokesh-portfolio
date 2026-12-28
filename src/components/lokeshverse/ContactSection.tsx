import { github, linkedin } from "../lab/work";
import { AmbientParticles } from "./MinecraftFX";
import { useState, useRef } from "react";
import { motion } from "framer-motion";
import emailjs from "@emailjs/browser";
import { toast } from "sonner";
import { Loader2, Send, Mail, User, MessageSquare, Tag } from "lucide-react";
import {
  type Contact,
  schema,
  emailConfig,
  inbox,
  templateParams,
  mailLink,
  gmailLink,
  draftBody,
} from "./contact";

type Errors = Partial<Record<keyof Contact, string>>;
const config = emailConfig(import.meta.env);
const empty: Contact = { name: "", email: "", subject: "", message: "" };

export function ContactSection() {
  const [form, setForm] = useState<Contact>(empty);
  const [errors, setErrors] = useState<Errors>({});
  const [status, setStatus] = useState<
    "idle" | "sending" | "sent" | "failed" | "unconfirmed" | "manual" | "busy"
  >("idle");
  const pending = useRef(false);
  const loading = status === "sending";
  const fallback = ["failed", "unconfirmed", "manual", "busy"].includes(status);

  const update = (key: keyof Contact, value: string) => {
    setForm((f) => ({ ...f, [key]: value }));
    if (errors[key]) setErrors((e) => ({ ...e, [key]: undefined }));
    if (status !== "idle") setStatus("idle");
  };

  const onSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (pending.current) return;
    const parsed = schema.safeParse(form);
    if (!parsed.success) {
      const fieldErrors: Errors = {};
      for (const issue of parsed.error.issues) {
        fieldErrors[issue.path[0] as keyof Contact] ??= issue.message;
      }
      setErrors(fieldErrors);
      setStatus("idle");
      e.currentTarget
        .querySelector<HTMLElement>("#contact-" + Object.keys(fieldErrors)[0])
        ?.focus();
      return;
    }
    if (!config) {
      setStatus("manual");
      return;
    }
    pending.current = true;
    setStatus("sending");
    let timer: number | undefined;
    try {
      // A timeout leaves delivery uncertain. Never retry automatically.
      const response = await Promise.race([
        emailjs.send(config.service, config.template, templateParams(parsed.data), {
          publicKey: config.publicKey,
        }),
        new Promise<null>((resolve) => {
          timer = window.setTimeout(() => resolve(null), 15000);
        }),
      ]);
      if (response?.status !== 200 || response.text.trim() !== "OK") {
        setStatus("unconfirmed");
        return;
      }
      setForm(empty);
      setStatus("sent");
    } catch (err) {
      const code = (err as { status?: number })?.status;
      setStatus(code === 429 ? "busy" : code ? "failed" : "unconfirmed");
    } finally {
      window.clearTimeout(timer);
      pending.current = false;
    }
  };

  const fieldProps = (key: keyof Contact) => ({
    id: "contact-" + key,
    name: key,
    required: true,
    "aria-invalid": Boolean(errors[key]),
    "aria-describedby": errors[key] ? "error-" + key : undefined,
    disabled: loading,
    value: form[key],
    onChange: (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
      update(key, e.target.value),
  });

  const fieldClass = (key: keyof Contact) =>
    `w-full scroll-mt-36 bg-white/5 backdrop-blur-md border ${
      errors[key] ? "border-destructive/60" : "border-white/15"
    } rounded-xl px-4 py-3 pl-11 font-display text-lg text-foreground placeholder:text-muted-foreground/60 outline-none transition-all focus:border-primary/60 focus:bg-white/10 focus:shadow-glow`;

  return (
    <section id="contact" className="relative px-4 py-32 overflow-hidden">
      <AmbientParticles count={18} color="#34d399" />
      {/* Glow backdrops */}
      <div className="absolute top-1/4 left-1/4 h-72 w-72 rounded-full bg-primary/20 blur-3xl pointer-events-none" />
      <div className="absolute bottom-1/4 right-1/4 h-72 w-72 rounded-full bg-secondary/20 blur-3xl pointer-events-none" />

      <div className="relative mx-auto max-w-2xl">
        <div className="mb-10 text-center">
          <div className="font-pixel text-[10px] text-primary tracking-widest mb-3">
            ▸ LOCATION 06 ◂
          </div>
          <h2 className="font-pixel text-2xl md:text-4xl text-shadow-block bg-gradient-to-b from-foreground to-primary bg-clip-text text-transparent">
            ✉️ Get In Touch
          </h2>
          <p className="font-display text-base md:text-lg text-muted-foreground mt-3">
            Get in touch about AI/ML internships, research or a project you saw here.
          </p>
          <div className="mt-3 flex flex-wrap justify-center gap-x-5 gap-y-1 text-xl text-primary">
            <a href={linkedin}>LinkedIn ↗</a>
            <a href={github}>GitHub ↗</a>
            <button
              type="button"
              className="cursor-pointer"
              onClick={async () => {
                try {
                  await navigator.clipboard.writeText(inbox);
                  toast.success("Email address copied");
                } catch {
                  toast.info("Email Lokesh at " + inbox);
                }
              }}
            >
              Copy email
            </button>
          </div>
        </div>

        <motion.form
          noValidate
          aria-busy={loading}
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          onSubmit={onSubmit}
          className="relative rounded-2xl border border-white/15 bg-white/5 backdrop-blur-xl p-6 md:p-8 space-y-5 shadow-glow"
        >
          {/* Name */}
          <div>
            <label htmlFor="contact-name" className="font-pixel text-[10px] text-accent block mb-2">
              ▸ FULL NAME
            </label>
            <div className="relative">
              <User className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <input
                type="text"
                {...fieldProps("name")}
                className={fieldClass("name")}
                autoComplete="name"
                placeholder="Your name"
                maxLength={100}
              />
            </div>
            {errors.name && (
              <p id="error-name" role="alert" className="mt-1 text-lg text-red-300 font-display">
                {errors.name}
              </p>
            )}
          </div>

          {/* Email */}
          <div>
            <label
              htmlFor="contact-email"
              className="font-pixel text-[10px] text-accent block mb-2"
            >
              ▸ EMAIL ADDRESS
            </label>
            <div className="relative">
              <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <input
                type="email"
                {...fieldProps("email")}
                autoComplete="email"
                className={fieldClass("email")}
                placeholder="you@domain.com"
                maxLength={255}
              />
            </div>
            {errors.email && (
              <p id="error-email" role="alert" className="mt-1 text-lg text-red-300 font-display">
                {errors.email}
              </p>
            )}
          </div>

          {/* Subject */}
          <div>
            <label
              htmlFor="contact-subject"
              className="font-pixel text-[10px] text-accent block mb-2"
            >
              ▸ SUBJECT
            </label>
            <div className="relative">
              <Tag className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <input
                type="text"
                {...fieldProps("subject")}
                className={fieldClass("subject")}
                placeholder="Let's build something epic"
                maxLength={200}
              />
            </div>
            {errors.subject && (
              <p id="error-subject" role="alert" className="mt-1 text-lg text-red-300 font-display">
                {errors.subject}
              </p>
            )}
          </div>

          {/* Message */}
          <div>
            <label
              htmlFor="contact-message"
              className="font-pixel text-[10px] text-accent block mb-2"
            >
              ▸ MESSAGE
            </label>
            <div className="relative">
              <MessageSquare className="absolute left-3 top-4 w-4 h-4 text-muted-foreground" />
              <textarea
                {...fieldProps("message")}
                className={`${fieldClass("message")} min-h-[150px] resize-y pt-3`}
                placeholder="Hey Lokesh, I'd love to..."
                maxLength={5000}
              />
            </div>
            {errors.message && (
              <p id="error-message" role="alert" className="mt-1 text-lg text-red-300 font-display">
                {errors.message}
              </p>
            )}
          </div>

          {/* Submit */}
          <motion.button
            type="submit"
            disabled={loading}
            whileHover={{ scale: loading ? 1 : 1.02 }}
            whileTap={{ scale: loading ? 1 : 0.97 }}
            className="relative w-full overflow-hidden rounded-xl border border-primary/40 bg-gradient-to-r from-primary via-secondary to-primary bg-[length:200%_100%] px-6 py-4 font-pixel text-xs uppercase tracking-wider text-primary-foreground shadow-glow transition-[background-position] duration-500 hover:bg-right disabled:opacity-70 disabled:cursor-not-allowed"
          >
            <span className="flex items-center justify-center gap-2">
              {loading ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  SENDING...
                </>
              ) : (
                <>
                  <Send className="w-4 h-4" />
                  {config ? "Send message" : "Prepare email"}
                </>
              )}
            </span>
          </motion.button>

          <div
            role="status"
            aria-live="polite"
            aria-atomic="true"
            className="font-display text-xl text-center leading-snug empty:hidden"
          >
            {status === "sent" && (
              <p className="text-accent">✓ Message sent. Thanks for getting in touch!</p>
            )}
            {status === "busy" && <p>Please wait a moment before trying again.</p>}
            {status === "failed" && (
              <p>
                Message couldn’t be sent. Open the draft below and press Send in your email app.
              </p>
            )}
            {status === "unconfirmed" && (
              <p>We couldn’t confirm delivery. Your draft is still here.</p>
            )}
            {status === "manual" && <p>Open your email app and press Send to finish.</p>}
          </div>
          {fallback && (
            <div className="flex flex-wrap gap-x-6 gap-y-2 justify-center font-display text-xl text-primary">
              <a
                href={gmailLink(form)}
                target="_blank"
                rel="noopener noreferrer"
                className="underline"
              >
                Open Gmail ↗
              </a>
              <a href={mailLink(form)} className="underline">
                Open email app ↗
              </a>
              <button
                type="button"
                className="underline"
                onClick={async () => {
                  try {
                    await navigator.clipboard.writeText(form.subject + "\n\n" + draftBody(form));
                    toast.success("Draft copied");
                  } catch {
                    toast.info("Select and copy the text in the form.");
                  }
                }}
              >
                Copy draft
              </button>
            </div>
          )}
          <div className="font-display text-lg text-muted-foreground text-center pt-1">
            Email me directly at{" "}
            <a href={"mailto:" + inbox} className="text-primary hover:underline">
              {inbox}
            </a>
          </div>
        </motion.form>
      </div>
    </section>
  );
}
