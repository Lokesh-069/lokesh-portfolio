import { useEffect, useRef, useState } from "react";
import { projects } from "./catalog";
import { links, notes, resume, github, linkedin } from "./work";
const destinations = [
  ...links.map(([title, id]) => [title, "#" + id]),
  ["Download résumé", resume],
  ["Play AI Pathfinder", "play"],
  ["GitHub", github],
  ["LinkedIn", linkedin],
  ...projects.map((p) => [p.name, p.url ?? p.github]),
  ...notes.map((n) => [n[1], "/notes/" + n[0]]),
];
export function Directory({ close, play }: { close: () => void; play: () => void }) {
  const [q, set] = useState("");
  const ref = useRef<HTMLDialogElement>(null);
  const normalize = (s: string) =>
    s
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .toLowerCase()
      .trim();
  const found = destinations.filter(([title]) => normalize(title).includes(normalize(q)));
  useEffect(() => {
    const el = ref.current!;
    el.showModal();
    document.body.style.overflow = "hidden";
    return () => {
      el.close();
      document.body.style.overflow = "";
    };
  }, []);
  const follow = (href: string) => {
    close();
    if (href === "play") play();
    else window.location.href = href;
  };
  return (
    <dialog
      ref={ref}
      aria-label="Quick travel"
      className="pixel-border bg-card text-foreground backdrop:bg-black/75 mx-auto my-auto w-[90%] max-w-lg max-h-[80dvh] p-5"
      onCancel={close}
    >
      <div className="font-pixel text-xs text-accent flex justify-between my-3">
        <h3>Quick travel</h3>
        <button onClick={close}>✕</button>
      </div>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          if (found.length) follow(found[0][1]);
        }}
      >
        <input
          autoFocus
          type="search"
          aria-label="Search"
          className="pixel-border w-full bg-input p-2 text-lg"
          placeholder="Type a destination…"
          value={q}
          onChange={(e) => set(e.target.value)}
        />
      </form>
      {found.map(([title, href]) => (
        <button
          key={href}
          className="block w-full text-left py-2 text-xl hover:text-primary"
          onClick={() => follow(href)}
        >
          ▸ {title}
        </button>
      ))}
      {!found.length && <p>No destinations found.</p>}
    </dialog>
  );
}
