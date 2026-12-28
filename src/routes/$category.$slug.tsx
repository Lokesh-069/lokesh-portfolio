import { useState } from "react";
import { Preview, ZoomPicture } from "../components/lokeshverse/Preview";
import { createFileRoute, notFound } from "@tanstack/react-router";
import { StanceExamples } from "../components/lab/StanceExamples";
import { Island } from "../components/lab/Island";
import { cases, notes, site } from "../components/lab/work";
import Pulse from "../components/lab/Pulse";
export const Route = createFileRoute("/$category/$slug")({
  loader: ({ params: { category, slug } }) => {
    const path = "/" + category + "/" + slug,
      c = cases.find((c) => c.url === path),
      note = category === "notes" ? notes.find((n) => n[0] === slug) : undefined;
    if (!c && !note) throw notFound();
    return { path, c, note };
  },
  head: ({ loaderData: d }) => {
    const title = (d?.c?.name || d?.note?.[1]) + " · Lokesh Hazra",
      content = d?.c?.summary || d?.note?.[3];
    return {
      meta: [
        { title },
        { name: "description", content },
        { property: "og:description", content },
        { property: "og:title", content: title },
        { property: "og:url", content: site + d?.path },
      ],
      links: [{ rel: "canonical", href: site + d?.path }],
    };
  },
  component: Page,
});
const results = [
  {
    src: "/overview.png",
    alt: "RoboPulse dashboard with a 3D arm, class scores and sensor traces",
  },
  { src: "/performance.png", alt: "Model comparison and confusion matrix" },
];
function Page() {
  const [imageIndex, setImageIndex] = useState<number | null>(null);
  const figure = (i: number) => (
    <button
      type="button"
      className="lv-figure lv-inspect"
      aria-label={"Preview " + results[i].alt}
      onClick={() => setImageIndex(i)}
    >
      <img loading={i ? "lazy" : "eager"} alt={results[i].alt} src={results[i].src} />
      <span>＋ View image</span>
    </button>
  );
  const { c, note } = Route.useLoaderData();
  return (
    <main className="study">
      <div className="wrap bar">
        <a href="/" className="font-pixel text-primary">
          LokeshVerse
        </a>
        <a href={"/#" + (note ? "notes" : c?.slug === "aisome" ? "research" : "projects")}>
          ← Back
        </a>
      </div>
      <article className="wrap zone pixel-border bg-card">
        <div className="eyebrow">{note?.[2] || c?.field}</div>
        <h1>{c?.name || note?.[1]}</h1>
        {note && (
          <>
            <p>{note[3]}</p>
            <p>{note[4]}</p>
            <a href={cases[note[5]].url}>Read the {cases[note[5]].name} case study →</a>
          </>
        )}
        {c && (
          <>
            <p>{c.summary}</p>
            {c.slug === "aisome" && (
              <div className="pixel-border bg-muted px-5 py-4 mb-5">
                <strong className="text-accent">Neural Nexus · AiSOME</strong>
                <div className="text-2xl text-primary">2nd in Bengali · 4th in Hindi</div>
                <div>Team paper selected for publication</div>
              </div>
            )}
            <div className="tech">{c.stack.join(" · ")}</div>
            <div className="buttons">
              <a className="pixel-btn" href={c.repo}>
                GitHub ↗
              </a>
              {c.live && (
                <a className="pixel-btn pixel-btn-purple" href={c.live}>
                  View app ↗
                </a>
              )}
            </div>
            {c.slug === "robopulse" && figure(0)}
            <ol className="pipe">
              {c.flow.map((t) => (
                <li key={t}>{t}</li>
              ))}
            </ol>
            {c.story.map(([h, t], i) => (
              <section key={h}>
                <h2>{h}</h2>
                <p>{t}</p>
                {c.slug === "aisome" && i === 0 && <StanceExamples />}
                {c.slug === "robopulse" && i === 1 && (
                  <>
                    <Pulse />
                    <details>
                      <summary>Explore the voxel arm</summary>
                      <Island />
                      <small>
                        This illustration is a separate 3D model. It does not replay a measured
                        joint trajectory.
                      </small>
                    </details>
                    <details>
                      <summary>Watch the sensor replay · 19 s</summary>
                      <video
                        preload="none"
                        playsInline
                        controls
                        src="/replay.mp4"
                        aria-label="Silent walkthrough of the force trace and two classification errors"
                      />
                      <small>
                        Event 36 reaches −1,235 at reading seven. The next two events show a front
                        collision and an obstruction that the model confused.
                      </small>
                    </details>
                  </>
                )}
                {c.slug === "robopulse" && i === 2 && figure(1)}
              </section>
            ))}
            {c.slug === "safesignal" && (
              <a href="https://github.com/Lokesh-069/Safe-SignalV2">View V2 code ↗</a>
            )}
            {c.slug === "robopulse" && (
              <small>
                Sensor records adapted from{" "}
                <a href="https://archive.ics.uci.edu/dataset/138/robot+execution+failures">
                  Robot Execution Failures, UCI
                </a>{" "}
                · <a href="https://creativecommons.org/licenses/by/4.0/">CC BY 4.0</a>. Saved scores
                from RoboPulse.
              </small>
            )}
          </>
        )}
        <a className="row" href="/#projects">
          Explore other projects →
        </a>
      </article>
      {imageIndex !== null && (
        <Preview
          kind="Image"
          title={results[imageIndex].alt}
          index={imageIndex}
          count={results.length}
          moveTo={setImageIndex}
          close={() => setImageIndex(null)}
        >
          <ZoomPicture {...results[imageIndex]} />
          <a target="_blank" rel="noreferrer" href={results[imageIndex].src}>
            Open original ↗
          </a>
        </Preview>
      )}
    </main>
  );
}
