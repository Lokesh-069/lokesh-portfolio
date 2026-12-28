import { findPassages as match } from "./passages";
import { useState, useEffect, useRef, type ReactNode } from "react";
import { X, Search, ArrowUpRight } from "lucide-react";
import { links, cases, notes, resume, github, linkedin } from "./work";
import { CERTIFICATES } from "../lokeshverse/HallOfKnowledge";
export function Popup({
  children,
  close,
  title,
  full = false,
}: {
  children: ReactNode;
  close: () => void;
  title: string;
  full?: boolean;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const el = ref.current!;
    el.showModal();
    document.body.style.overflow = "hidden";
    return () => {
      el.close();
      document.body.style.overflow = "";
    };
  }, []);
  return (
    <dialog
      className={full ? "portal" : "pane popup"}
      ref={ref}
      aria-label={title}
      onCancel={close}
      onClick={(e) => {
        if (e.target === ref.current) close();
      }}
    >
      <div>
        <button className="cross" aria-label="Close" onClick={close}>
          <X />
        </button>
        {children}
      </div>
    </dialog>
  );
}
export function Gallery() {
  const [filter, set] = useState("All"),
    [image, view] = useState<(typeof CERTIFICATES)[number]>();
  const [query, search] = useState("");
  const items = CERTIFICATES.filter(
    (c) =>
      (filter === "All" || filter === c.category) &&
      [c.title, c.organization].join(" ").toLowerCase().includes(query.toLowerCase()),
  );
  return (
    <details>
      <summary>Browse all {CERTIFICATES.length} certificates</summary>
      <div className="filters">
        <input
          type="search"
          value={query}
          onChange={(e) => search(e.target.value)}
          aria-label="Find a certificate"
          placeholder="Search certificates"
        />
        <select value={filter} onChange={(e) => set(e.target.value)} aria-label="Category">
          {["All", ...new Set(CERTIFICATES.map((c) => c.category))].map((v) => (
            <option key={v}>{v}</option>
          ))}
        </select>
      </div>
      <div className="certs">
        {items.map((c) => (
          <button key={c.id} onClick={() => view(c)}>
            <img alt="" loading="lazy" src={c.previewImage} />
            {c.title}
          </button>
        ))}
        {!items.length && <p>No matches. Try another category.</p>}
      </div>
      {image && (
        <Popup title={image.title} close={() => view(undefined)}>
          <h3>{image.title}</h3>
          <p>
            {image.organization} · {image.date}
          </p>
          <a href={image.previewImage} target="_blank" rel="noreferrer">
            <img src={image.previewImage} alt={image.title} />
          </a>
        </Popup>
      )}
    </details>
  );
}
const destinations = [
  ...links.map(([title, id]) => [title, "#" + id]),
  ["Download résumé", resume],
  ["Play LokeshVerse", "play"],
  ["GitHub", github],
  ["LinkedIn", linkedin],
  ...cases.map((c) => [c.name, c.url]),
  ...notes.map((n) => [n[1], "/notes/" + n[0]]),
];
export function Directory({
  guide,
  close,
  play,
}: {
  guide: boolean;
  close: () => void;
  play: () => void;
}) {
  const [q, set] = useState(""),
    [answer, ask] = useState(""),
    [text, show] = useState("");
  const found = destinations.filter(([title]) => title.toLowerCase().includes(q.toLowerCase()));
  const results = match(answer);
  const latest = useRef(0);
  const send = async (question: string) => {
    const seq = ++latest.current;
    ask(question);
    show("");
    if (import.meta.env.VITE_ENABLE_GUIDE_API !== "true" || !match(question).length) return;
    try {
      const r = await fetch("/api/guide", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ question }),
        signal: AbortSignal.timeout(8000),
      });
      if (r.ok) {
        const data = await r.json();
        if (data.answer && seq === latest.current) show(data.answer);
      }
    } catch {
      /* Local passages remain available. */
    }
  };
  const follow = (href: string) => {
    if (href === "play") play();
    else {
      close();
      window.location.href = href;
    }
  };
  return (
    <Popup close={close} title={guide ? "Ask the guide" : "Quick travel"}>
      <h3>{guide ? "Ask the guide" : "Quick travel"}</h3>
      {guide && (
        <p>
          Search Lokesh’s project notes, skills and results.{" "}
          {import.meta.env.VITE_ENABLE_GUIDE_API === "true"
            ? "Questions are sent to an AI service. Keep personal details out."
            : "Search runs on this device."}
        </p>
      )}
      <form
        className="filters"
        onSubmit={(e) => {
          e.preventDefault();
          if (guide && q.trim()) void send(q);
          else if (!guide && found.length) follow(found[0][1]);
        }}
      >
        <input
          autoFocus
          type="search"
          maxLength={180}
          aria-label="Search"
          placeholder={guide ? "What did RoboPulse get wrong?" : "Type a destination…"}
          value={q}
          onChange={(e) => set(e.target.value)}
        />
        <button aria-label="Search portfolio">
          <Search />
        </button>
      </form>
      {guide ? (
        <>
          <div className="chips">
            {["RoboPulse mistakes", "AiSOME results", "Contact", "Skills"].map((t) => (
              <button
                key={t}
                onClick={() => {
                  set(t);
                  void send(t);
                }}
              >
                {t}
              </button>
            ))}
          </div>
          <div aria-live="polite">
            {answer && (
              <p>
                {text ||
                  (results.length
                    ? "From the portfolio"
                    : "No matching notes. Try a project name or contact Lokesh.")}
              </p>
            )}
            {results.map((r) => (
              <div key={r.href}>
                <a onClick={close} href={r.href}>
                  {r.name} ↗
                </a>
                <p>{r.excerpt}</p>
              </div>
            ))}
          </div>
        </>
      ) : (
        <>
          {found.map(([t, h]) => (
            <button key={h} onClick={() => follow(h)} className="row">
              {t}
              <ArrowUpRight />
            </button>
          ))}
          {!found.length && <p>No destinations found.</p>}
        </>
      )}
    </Popup>
  );
}
