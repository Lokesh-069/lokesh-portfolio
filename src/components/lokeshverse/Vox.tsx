import { useEffect, useRef, useState } from "react";
import {
  BriefcaseBusiness,
  Compass,
  Boxes,
  FileText,
  RotateCcw,
  Mic,
  MicOff,
  Volume2,
  VolumeX,
  X,
  ArrowUp,
  ChevronRight,
  ChevronLeft,
  MapPin,
  ArrowUpRight,
} from "lucide-react";
import {
  answerFor,
  language,
  translate,
  sectionName,
  stops,
  tourText,
  type Lang,
  type Action,
} from "../lab/vox";
import { resume } from "../lab/work";
import { VoxSprite } from "./VoxSprite";
import { useVoxVoice } from "./useVoxVoice";

type Turn = {
  question: string;
  text: string;
  actions: Action[];
  topic: string;
  lang: Lang;
  generated: boolean;
};
type Props = {
  current: string;
  open: boolean;
  setOpen: (v: boolean) => void;
  filter: (s: string) => void;
};
const ai = import.meta.env.VITE_ENABLE_GUIDE_API === "true";

function TypeLine({ text, live }: { text: string; live: boolean }) {
  const line = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    const span = line.current;
    if (!span || !live || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    // Reveal complete words so combining characters stay attached.
    const words = text.split(" ");
    let i = 0;
    const timer = setInterval(() => {
      i += Math.ceil(words.length / 25);
      span.textContent = words.slice(0, i).join(" ");
      if (i >= words.length) clearInterval(timer);
    }, 24);
    return () => {
      clearInterval(timer);
      span.textContent = text;
    };
  }, [text, live]);
  return (
    <span className="vox-line">
      <span className="vox-measure">{text}</span>
      <span aria-hidden="true" ref={line}>
        {text}
      </span>
    </span>
  );
}

export function Vox({ current, open, setOpen, filter }: Props) {
  const [lang, setLang] = useState<Lang>("en");
  const t = translate(lang);
  const [draft, setDraft] = useState("");
  const [turns, setTurns] = useState<Turn[]>([]);
  const [pending, setPending] = useState("");
  const [menu, setMenu] = useState(false);
  const [tour, setTour] = useState(-1);
  const [talk, setTalk] = useState(false);
  const [cloud, setCloud] = useState(false);
  const [micHint, setMicHint] = useState(false);
  const voice = useVoxVoice(lang, setDraft);
  const [spot, setSpot] = useState("");
  const [destination, setDestination] = useState<Action | null>(null);
  const log = useRef<HTMLDivElement>(null);
  const launcher = useRef<HTMLButtonElement>(null);
  const closeButton = useRef<HTMLButtonElement>(null);
  const request = useRef<AbortController | null>(null);
  const last = turns.at(-1);
  const topic = last?.topic || "";
  const greeting = t(
    "I’m Vox, guardian of LokeshVerse. Want a quick tour or a closer look at Lokesh’s work?",
    "मैं Vox हूँ, LokeshVerse का गाइड। एक छोटा टूर लें या लोकेश के काम के बारे में पूछें।",
    "আমি Vox, LokeshVerse-এর গাইড। ঘুরে দেখবেন, নাকি লোকেশের কাজ নিয়ে জানতে চান?",
  );
  const project = t("Project expert", "प्रोजेक्ट गाइड", "প্রকল্প গাইড");
  const tourLabel = t("Guided tour", "टूर शुरू करें", "ঘুরে দেখুন");
  const reply = last?.text || greeting;
  const reduced = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const close = () => {
    request.current?.abort();
    request.current = null;
    setPending("");
    voice.stop();
    setMicHint(false);
    setOpen(false);
    setTour(-1);
    requestAnimationFrame(() => launcher.current?.focus({ preventScroll: true }));
  };
  function reset() {
    request.current?.abort();
    request.current = null;
    setPending("");
    setDraft("");
    setTurns([]);
    setMenu(false);
    voice.stop();
    setMicHint(false);
    setTalk(false);
    setTour(-1);
    setDestination(null);
    setSpot("");
  }
  useEffect(() => () => request.current?.abort(), []);
  useEffect(() => {
    if (open) closeButton.current?.focus({ preventScroll: true });
  }, [open]);
  useEffect(() => {
    if (!open && tour < 0) return;
    function keys(e: KeyboardEvent) {
      if (
        (e.key === "Escape" || (e.key.toLowerCase() === "k" && (e.ctrlKey || e.metaKey))) &&
        !document.querySelector("dialog[open]")
      )
        close();
    }
    window.addEventListener("keydown", keys);
    return () => window.removeEventListener("keydown", keys);
  });
  useEffect(() => {
    if (!open || !log.current) return;
    log.current.scrollTop = menu ? 0 : log.current.scrollHeight;
  }, [open, pending, turns, lang, menu]);
  useEffect(() => {
    if (!talk) return;
    const id = setTimeout(() => setTalk(false), 800);
    return () => clearTimeout(id);
  }, [talk, last]);
  useEffect(() => {
    if (!destination) return;
    const { section, card, group } = destination;
    const root = document.getElementById(section || "");
    if (!root) return;
    const cards = Array.from(root.querySelectorAll<HTMLElement>("[data-vox-project]"));
    const targets = card
      ? cards.filter((el) => el.dataset.voxProject === card)
      : group
        ? cards
        : [];
    const focus = targets[0] || root;
    targets.forEach((el) => el.classList.add("vox-highlight"));
    const frame = requestAnimationFrame(() => {
      const top =
        focus.getBoundingClientRect().top +
        window.scrollY -
        (card || section === "research" ? 100 : section === "projects" ? 50 : 12);
      window.scrollTo({ top, behavior: reduced() ? "instant" : "smooth" });
    });
    const timer = setTimeout(() => {
      targets.forEach((el) => el.classList.remove("vox-highlight"));
      setSpot("");
    }, 10000);
    return () => {
      cancelAnimationFrame(frame);
      clearTimeout(timer);
      targets.forEach((el) => el.classList.remove("vox-highlight"));
    };
  }, [destination]);
  function go(action: Action) {
    if (action.section === "projects") filter(action.group || "All");
    setDestination({ ...action });
    setSpot(action.card || (action.group === "AI & ML" ? "RoboPulse" : ""));
    close();
  }
  function guide(index: number) {
    if (index >= stops.length || index < 0) {
      close();
      return;
    }
    const section = stops[index];
    setOpen(false);
    setMenu(false);
    setMicHint(false);
    voice.stop();
    setTour(index);
    setDestination({ section, label: section });
    if (section === "projects") filter("All");
    voice.say(tourText(section, lang), lang);
  }
  function showGuide() {
    setSpot("");
    setTour(-1);
    voice.stop();
    setOpen(true);
  }
  async function ask(raw: string, display = raw) {
    const q = raw.trim();
    if (!q || request.current) return;
    const l = language(q, lang);
    if (/^(guided tour|tour|start tour|टूर|ঘুরে দেখুন)$/i.test(q)) {
      setDraft("");
      guide(0);
      return;
    }
    voice.stop();
    setTalk(false);
    setLang(l);
    setMicHint(false);
    setMenu(false);
    setDraft("");
    setPending(display);
    const ctrl = new AbortController();
    request.current = ctrl;
    const local = answerFor(q, l, topic, current);
    let text = local.text;
    let generated = false;
    if (ai && cloud && local.evidence.length && !local.move) {
      const timeout = setTimeout(() => ctrl.abort(), 7500);
      try {
        const res = await fetch("/api/guide", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ question: q, lang: l, previous: topic, current }),
          signal: ctrl.signal,
        });
        if (res.ok) {
          const data = await res.json();
          if (typeof data.answer === "string" && data.answer.trim()) {
            text = data.answer;
            generated = true;
          }
        }
      } catch {
        /* Keep the local answer available on failure. */
      } finally {
        clearTimeout(timeout);
      }
    } else if (!reduced()) {
      await new Promise((done) => setTimeout(done, 280));
    }
    if (request.current !== ctrl) return;
    request.current = null;
    setTurns((history) => [
      ...history.slice(-19),
      {
        question: display,
        text,
        topic: local.topic || topic,
        lang: l,
        actions: local.actions,
        generated,
      },
    ]);
    setPending("");
    if (local.move) {
      go(local.move);
      voice.say(text, l);
      return;
    }
    setTalk(true);
    voice.say(text, l);
  }
  const chips: Action[] =
    topic === "robopulse"
      ? [
          {
            label: t("Model scores", "मॉडल का स्कोर", "মডেলের ফল"),
            ask: "RoboPulse model results",
          },
          { label: t("Two errors", "दो गलतियाँ", "দুটি ভুল"), ask: "RoboPulse errors" },
          { label: t("Pipeline", "प्रक्रिया", "পদ্ধতি"), ask: "RoboPulse architecture" },
        ]
      : topic === "recruiter" || topic === "resume"
        ? ["skills", "education", "internship"].map((id) => ({
            ask: id,
            label: sectionName(id, lang),
          }))
        : topic === "aisome" || topic === "research"
          ? [
              { ask: "AiSOME model", label: t("Models", "मॉडल", "মডেল") },
              { ask: "AiSOME results", label: t("Results", "परिणाम", "ফলাফল") },
            ]
          : ["RoboPulse", "AiSOME", "SafeSignal"].map((label) => ({ label, ask: label }));
  const modes = [
    { id: "recruiter", icon: BriefcaseBusiness, title: sectionName("recruiter", lang) },
    { id: "tour", icon: Compass, title: tourLabel },
    { id: "projects", icon: Boxes, title: project },
    { id: "resume", icon: FileText, title: t("Résumé help", "सीवी सहायता", "সিভি সহায়তা") },
  ];
  function action(a: Action) {
    return a.url ? (
      <a
        key={a.url}
        href={a.url}
        download={a.url === resume || undefined}
        target="_blank"
        rel="noreferrer"
      >
        {a.label}
        <ArrowUpRight size={14} />
      </a>
    ) : (
      <button
        key={a.label}
        disabled={!!pending}
        onClick={() => (a.ask ? ask(a.ask, a.label) : go(a))}
      >
        {a.label}
      </button>
    );
  }
  const state = pending
    ? "thinking"
    : voice.listening
      ? "listening"
      : talk || voice.speaking
        ? "talking"
        : topic === "achievements" || topic === "aisome"
          ? "happy"
          : "idle";
  return (
    <div
      className="vox"
      data-state={state}
      lang={lang}
      onKeyDown={(e) => {
        if (["ArrowUp", "ArrowDown", "w", "a", "s", "d"].includes(e.key)) e.stopPropagation();
      }}
    >
      {!open && tour < 0 && spot && (
        <div className="vox-spot vox-row lv-chat">
          <button
            onClick={() => {
              showGuide();
              void ask(spot);
            }}
          >
            {t("Explain", "समझाएँ", "জানুন")} {spot} <ChevronRight size={14} />
          </button>
          <button aria-label="Dismiss suggestion" onClick={() => setSpot("")}>
            <X size={15} />
          </button>
        </div>
      )}
      {tour >= 0 ? (
        <aside className="vox-tour lv-chat" aria-label={tourLabel}>
          <div className="vox-row">
            <button aria-label="Ask Vox" onClick={showGuide}>
              <VoxSprite />
            </button>
            <div aria-live="polite">
              <strong>
                {tour + 1}/{stops.length} · {sectionName(stops[tour], lang)}
              </strong>
              <p>{tourText(stops[tour], lang)}</p>
            </div>
            <button aria-label="End tour" onClick={close}>
              <X />
            </button>
          </div>
          <div className="vox-steps">
            {stops.map((id, i) => (
              <i key={id} data-lit={i <= tour} />
            ))}
          </div>
          <div className="vox-row">
            <button disabled={!tour} onClick={() => guide(tour - 1)}>
              <ChevronLeft size={16} />
              {t("Back", "पीछे", "আগে")}
            </button>
            <button onClick={showGuide}>
              {t("Ask Vox", "Vox से पूछें", "Vox-কে জিজ্ঞেস করুন")}
            </button>
            <button className="vox-next" onClick={() => guide(tour + 1)}>
              {tour === stops.length - 1
                ? t("Finish", "समाप्त", "শেষ")
                : t("Next", "आगे", "পরবর্তী")}
              <ChevronRight size={16} />
            </button>
          </div>
        </aside>
      ) : !open ? (
        <button
          ref={launcher}
          className="vox-launch pixel-border"
          aria-label="Ask Vox, Villager Guide"
          aria-expanded={false}
          onClick={showGuide}
        >
          <VoxSprite />
          <strong>VOX</strong>
        </button>
      ) : (
        <aside className="vox-window lv-chat" aria-label="Vox, Villager Guide">
          <header className="vox-row">
            <VoxSprite />
            <div className="vox-name">
              <strong>VOX</strong>
              <span>{t("Villager Guide", "गाइड", "গাইড")}</span>
            </div>
            <button
              aria-label="Read replies aloud"
              aria-pressed={voice.enabled}
              title="Read aloud"
              onClick={() => voice.toggle(reply)}
            >
              {voice.enabled ? <Volume2 /> : <VolumeX />}
            </button>
            <button aria-label="Clear chat" title="Clear chat" onClick={reset}>
              <RotateCcw />
            </button>
            <button aria-label="Close guide" ref={closeButton} onClick={close}>
              <X />
            </button>
          </header>
          <div className="vox-location vox-row">
            <button
              disabled={!!pending}
              onClick={() => ask("this section", sectionName(current, lang))}
            >
              <MapPin size={14} />
              {sectionName(current, lang)}
            </button>
            <select
              value={lang}
              disabled={!!pending}
              aria-label="Guide language"
              onChange={(e) => {
                voice.stop();
                setLang(e.target.value as Lang);
              }}
            >
              <option value="en">English</option>
              <option value="hi">हिन्दी</option>
              <option value="bn">বাংলা</option>
            </select>
          </div>
          <div className="vox-log" role="log" ref={log}>
            {(!turns.length || menu) && !pending ? (
              <div className="vox-welcome">
                <p>{greeting}</p>
                <div className="vox-modes">
                  {modes.map(({ id, icon: Icon, title }) => (
                    <button key={id} onClick={() => (id === "tour" ? guide(0) : ask(id, title))}>
                      <Icon size={22} />
                      {title}
                    </button>
                  ))}
                </div>
              </div>
            ) : null}
            {turns.map((turn, i) => (
              <div key={i} lang={turn.lang}>
                <p className="vox-q">{turn.question}</p>
                <div className="vox-answer">
                  <TypeLine text={turn.text} live={talk && turn === last} />
                  <div className="vox-actions">{turn.actions.map(action)}</div>
                  {ai && cloud && (
                    <small>
                      {turn.generated ? "AI · Portfolio sources" : "Local · Portfolio notes"}
                    </small>
                  )}
                </div>
              </div>
            ))}
            {pending && (
              <>
                <p className="vox-q">{pending}</p>
                <p className="vox-thinking">
                  {t("Checking notes", "खोज रहा हूँ", "খুঁজছি")}
                  <i />
                  <i />
                  <i />
                </p>
              </>
            )}
          </div>
          <div className="vox-bottom">
            <div className="vox-actions vox-chips">
              {turns.length > 0 && (
                <button
                  aria-label="Guide menu"
                  title="Guide menu"
                  disabled={!!pending}
                  aria-pressed={menu}
                  onClick={() => setMenu(!menu)}
                >
                  <Boxes size={16} />
                  {t("Menu", "मेन्यू", "মেনু")}
                </button>
              )}
              {chips.map(action)}
            </div>
            {ai && (
              <label>
                <input
                  type="checkbox"
                  checked={cloud}
                  disabled={!!pending}
                  onChange={(e) => setCloud(e.target.checked)}
                />{" "}
                {t(
                  "Send questions and topic to AI",
                  "सवाल और विषय AI को भेजें",
                  "প্রশ্ন ও বিষয় AI-কে পাঠান",
                )}
              </label>
            )}
            {micHint && (
              <div className="vox-hint">
                {t(
                  "Your browser may send audio to its speech service. Review the transcript before sending.",
                  "ब्राउज़र आवाज़ अपनी सेवा को भेज सकता है। भेजने से पहले शब्द जाँचें।",
                  "ব্রাউজার তার পরিষেবায় অডিও পাঠাতে পারে। পাঠানোর আগে লেখাটি দেখুন।",
                )}{" "}
                <button
                  onClick={() => {
                    setMicHint(false);
                    voice.dictate();
                  }}
                >
                  {t("Start mic", "माइक शुरू करें", "মাইক চালু করুন")}
                </button>
              </div>
            )}
            {voice.note && <p role="status">{voice.note}</p>}
            <form
              className="vox-row"
              onSubmit={(e) => {
                e.preventDefault();
                ask(draft);
              }}
            >
              <button
                type="button"
                disabled={!!pending}
                aria-label="Dictate question"
                aria-pressed={voice.listening}
                onClick={() => (voice.listening ? voice.stop() : setMicHint(!micHint))}
              >
                {voice.listening ? <MicOff /> : <Mic />}
              </button>
              <input
                aria-label="Ask Vox"
                placeholder={
                  voice.listening
                    ? t("Listening…", "सुन रहा हूँ…", "শুনছি…")
                    : t(
                        "Ask about Lokesh…",
                        "लोकेश के बारे में पूछें…",
                        "লোকেশ সম্পর্কে জিজ্ঞেস করুন…",
                      )
                }
                maxLength={180}
                value={draft}
                onChange={(e) => setDraft(e.target.value)}
              />
              <button
                className="vox-send"
                disabled={!!pending || !draft.trim() || voice.listening}
                aria-label="Send question"
              >
                <ArrowUp />
              </button>
            </form>
          </div>
        </aside>
      )}
    </div>
  );
}
