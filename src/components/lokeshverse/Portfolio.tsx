import { lazy, Suspense, useEffect, useState } from "react";
import { Toaster } from "sonner";
import {
  ArrowUpRight,
  ArrowDown,
  Download,
  SquareTerminal,
  Github,
  Linkedin,
  Mail,
  Menu,
  Gamepad2,
  MessageSquareText,
  ChevronRight,
  AudioWaveform,
  ScanFace,
  ScanLine,
  BookOpen,
  Trophy,
} from "lucide-react";
import { links, cases, github, linkedin, resume, notes, other } from "../lab/work";
import { Popup, Directory, Gallery } from "../lab/Tools";
import { Island } from "../lab/Island";
import Pulse from "../lab/Pulse";
import { ContactSection } from "./ContactSection";
const World = lazy(() => import("../lab/World"));
const icons = [AudioWaveform, ScanFace, ScanLine, BookOpen];
function Heading({ name, tag }: { name: string; tag: string }) {
  return (
    <div className="heading">
      <div className="eyebrow">{tag}</div>
      <h2>{name}</h2>
    </div>
  );
}
export function Brand() {
  return (
    <a className="logo" href="/">
      <img width="36" height="36" alt="" src="/block.svg" />
      Lokesh<span>Verse</span>
    </a>
  );
}
function Social() {
  return (
    <div className="social">
      <a href={github}>
        <Github />
        GitHub
      </a>
      <a href={linkedin}>
        <Linkedin />
        LinkedIn
      </a>
      <a href="mailto:lokeshhazraiem28@gmail.com">
        <Mail />
        Email
      </a>
    </div>
  );
}
function Activity() {
  const [updates, set] = useState<string[]>([]);
  useEffect(() => {
    const c = new AbortController();
    fetch("https://api.github.com/users/Lokesh-069/repos?sort=pushed&per_page=6", {
      signal: c.signal,
    })
      .then((r) => (r.ok ? r.json() : []))
      .then((data) =>
        set(
          data
            .filter((v: { fork: boolean }) => !v.fork)
            .slice(0, 3)
            .map((v: { name: string }) => v.name),
        ),
      )
      .catch(() => {});
    return () => c.abort();
  }, []);
  return (
    <div className="activity">
      <a href={github + "?tab=repositories"}>
        <Github /> {updates.length ? "Recently updated" : "All repositories"} ↗
      </a>
      {updates.map((r) => (
        <a key={r} href={github + "/" + r}>
          {r}
        </a>
      ))}
    </div>
  );
}
function Skills() {
  const skills = Array.from(new Set(cases.flatMap((c) => c.stack)));
  const [skill, show] = useState("Python");
  return (
    <section id="skills" className="wrap zone">
      <Heading name="Skills" tag="Inventory" />
      <div className="inventory">
        <div className="chips">
          {skills.map((s) => (
            <button key={s} aria-pressed={skill === s} onClick={() => show(s)}>
              {s}
            </button>
          ))}
        </div>
        <div aria-live="polite">
          <h3>Where I used {skill}</h3>
          {cases
            .filter((c) => c.stack.includes(skill))
            .map((c) => (
              <a key={c.slug} className="row" href={c.url}>
                {c.name}
                <ArrowUpRight />
              </a>
            ))}
        </div>
      </div>
    </section>
  );
}
export function Portfolio() {
  const [mode, setMode] = useState(""),
    [menu, toggle] = useState(false);
  const close = () => setMode(""),
    play = () => setMode("game");
  useEffect(() => {
    const key = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setMode((m) => (m ? "" : "search"));
        toggle(false);
      }
      if (e.key === "Escape") toggle(false);
    };
    window.addEventListener("keydown", key);
    return () => window.removeEventListener("keydown", key);
  }, []);
  return (
    <main id="home">
      <a className="skip" href="#projects">
        Skip to projects
      </a>
      <header>
        <div className="wrap bar">
          <Brand />
          <nav aria-label="Main" className={menu ? "open" : ""}>
            {links.map(([t, h]) => (
              <a key={h} onClick={() => toggle(false)} href={"#" + h}>
                {t}
              </a>
            ))}
            <a href={resume} className="mobile">
              Résumé
            </a>
          </nav>
          <div className="actions">
            <button
              aria-label="Quick travel"
              title="Quick travel (Ctrl / ⌘ + K)"
              className="shortcut"
              onClick={() => {
                toggle(false);
                setMode("search");
              }}
            >
              <SquareTerminal /> <span>⌘ K</span>
            </button>
            <button
              aria-label="Play LokeshVerse"
              className="play"
              onClick={() => {
                toggle(false);
                play();
              }}
            >
              <Gamepad2 />
              Play<span> world</span>
            </button>
            <button
              className="mobile"
              aria-label="Menu"
              aria-expanded={menu}
              onClick={() => toggle(!menu)}
            >
              <Menu />
            </button>
          </div>
        </div>
      </header>
      <div className="night">
        <div className="wrap hero">
          <div className="intro">
            <div className="status">
              <i /> IEM Kolkata <em>/</em> Third year
            </div>
            <h1>
              Lokesh
              <br />
              <span>Hazra</span>
            </h1>
            <h2>Robotics &amp; AI student</h2>
            <p>
              I build machine learning systems that interpret robot sensor data, recognise gestures
              and understand multilingual text.
            </p>
            <div className="buttons">
              <a className="action" href="#projects">
                View projects <ArrowDown />
              </a>
              <a href={resume} className="action alt" download>
                <Download /> Résumé
              </a>
            </div>
            <Social />
          </div>
          <Island />
        </div>
      </div>
      <div className="milestones">
        <div className="wrap">
          <a href="#achievements">
            <Trophy />
            <span>
              CodeShield <b>1st place</b>
            </span>
          </a>
          <a href="#research">
            <BookOpen />
            <span>
              AiSOME <b>2nd Bengali · 4th Hindi</b>
            </span>
          </a>
          <a href="/projects/robopulse">
            <AudioWaveform />
            <span>
              RoboPulse <b>97.70% macro F1</b>
            </span>
          </a>
        </div>
      </div>
      <section id="projects" className="wrap zone">
        <Heading tag="Build log" name="Featured projects" />
        <div className="cards">
          {cases.slice(0, 3).map((c, i) => {
            const Icon = icons[i];
            return (
              <article className="pane card" key={c.slug}>
                <a href={c.url}>
                  <div className={"cover " + c.icon}>
                    <Icon strokeWidth={1.5} />
                    <span>0{i + 1}</span>
                  </div>
                  <div className="inside">
                    <small>{c.field}</small>
                    <h3>
                      {c.name} <ArrowUpRight />
                    </h3>
                    <p>{c.summary}</p>
                  </div>
                </a>
                <div className="inside lower">
                  <div className="tech">{c.stack.slice(0, 3).join(" · ")}</div>
                  <div className="spread">
                    <a href={c.url}>Case study →</a>
                    <a href={c.repo}>GitHub ↗</a>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
        <Pulse />
        <details>
          <summary>More projects</summary>
          {other.map(([t, d, u]) => (
            <a className="row" href={u} key={t}>
              <b>{t}</b> <small>{d}</small>
              <ArrowUpRight />
            </a>
          ))}
        </details>
        <Activity />
      </section>
      <section id="research" className="band">
        <div className="wrap zone">
          <Heading tag="Research" name="AiSOME" />
          <div className="research">
            <div>
              <h3>Climate stance detection</h3>
              <p>{cases[3].summary}</p>
              <p>Our paper was selected for publication.</p>
              <a href={cases[3].url}>Explore the research →</a>
            </div>
            <div className="ranking">
              <div>
                <b>2nd</b>Bengali
              </div>
              <div>
                <b>4th</b>Hindi
              </div>
            </div>
          </div>
        </div>
      </section>
      <section id="achievements" className="wrap zone">
        <Heading tag="Trophy chamber" name="Achievements" />
        {[
          [
            "1st",
            "CodeShield Hackathon",
            "SafeSignal · Cyber Odyssey 2026",
            "/certificates/cert-10.jpg",
          ],
          ["Top 10", "TechSprint 2026", "GDG on Campus · Finalist", "/certificates/cert-08.jpg"],
          ["2nd / 4th", "AiSOME", "Neural Nexus · Bengali and Hindi", cases[3].url],
        ].map(([k, t, d, h]) => (
          <a className="row win" key={t} href={h}>
            <b>{k}</b>
            <span>
              {t}
              <small>{d}</small>
            </span>
            <ArrowUpRight />
          </a>
        ))}
        <Gallery />
      </section>
      <section className="band">
        <div className="wrap zone">
          <Heading tag="Player profile" name="Experience" />
          <div className="research">
            <div>
              <small>May 2026 · UEM Kolkata</small>
              <h3>Summer internship</h3>
              <p>
                I worked on SafeSignal V2, experimenting with pose tracking and object detection in
                a live video feed.
              </p>
              <a href={other[0][2]}>See the code ↗</a>
            </div>
            <div id="resume">
              <small>2024 – present · IEM Kolkata</small>
              <h3>B.Tech in Robotics &amp; AI</h3>
              <p>
                My work spans sensor classification, computer vision and multilingual language
                models.
              </p>
              <a href={resume}>View résumé ↗</a> ·{" "}
              <a href={resume} download>
                Download PDF
              </a>
            </div>
          </div>
        </div>
      </section>
      <Skills />
      <section className="band" id="notes">
        <div className="wrap zone">
          <Heading tag="Field notes" name="From the lab" />
          {notes.map(([slug, title, tag]) => (
            <a key={slug} className="row" href={"/notes/" + slug}>
              {title}
              <small>{tag}</small>
              <ChevronRight />
            </a>
          ))}
        </div>
      </section>
      <ContactSection />
      <footer className="wrap">
        <Brand />
        <Social />
      </footer>
      <button className="guide" onClick={() => setMode("guide")} aria-label="Ask the guide">
        <MessageSquareText />
        <span>Ask guide</span>
      </button>
      {mode === "game" ? (
        <Popup full title="LokeshVerse arcade" close={close}>
          <Suspense fallback={<p>Loading world…</p>}>
            <World close={close} />
          </Suspense>
        </Popup>
      ) : (
        mode && <Directory guide={mode === "guide"} close={close} play={play} />
      )}
      <Toaster theme="dark" position="bottom-center" />
    </main>
  );
}
