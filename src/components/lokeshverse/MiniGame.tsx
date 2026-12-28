import { useEffect, useRef, useState } from "react";

type Entity = { x: number; y: number; type: "cube" | "obstacle" };
const W = 16,
  H = 10;

export function MiniGame({ onComplete }: { onComplete: () => void }) {
  const [player, setPlayer] = useState({ x: 1, y: 1 });
  const [entities, setEntities] = useState<Entity[]>([]);
  const [score, setScore] = useState(0);
  const [time, setTime] = useState(30);
  const [pickup, setPickup] = useState<Entity | null>(null);
  const keys = useRef<Set<string>>(new Set());

  // spawn
  useEffect(() => {
    const ents: Entity[] = [];
    const free = Array.from({ length: W * H }, (_, i) => i).filter((i) => i !== 1 + W);
    function cell() {
      const i = free.splice(Math.floor(Math.random() * free.length), 1)[0];
      return { x: i % W, y: Math.floor(i / W) };
    }
    for (let i = 0; i < 12; i++)
      ents.push({
        ...cell(),
        type: "cube",
      });
    for (let i = 0; i < 6; i++)
      ents.push({
        ...cell(),
        type: "obstacle",
      });
    setEntities(ents);
  }, []);

  // timer
  useEffect(() => {
    const id = setInterval(() => setTime((t) => Math.max(0, t - 1)), 1000);
    return () => clearInterval(id);
  }, []);

  useEffect(() => {
    if (time === 0) onComplete();
  }, [time, onComplete]);

  // input
  useEffect(() => {
    const down = (e: KeyboardEvent) => {
      if (e.key.startsWith("Arrow")) e.preventDefault();
      keys.current.add(e.key.toLowerCase());
    };
    const up = (e: KeyboardEvent) => keys.current.delete(e.key.toLowerCase());
    window.addEventListener("keydown", down);
    window.addEventListener("keyup", up);
    return () => {
      window.removeEventListener("keydown", down);
      window.removeEventListener("keyup", up);
    };
  }, []);

  // movement loop
  useEffect(() => {
    const id = setInterval(() => {
      setPlayer((p) => {
        let { x, y } = p;
        if (keys.current.has("w") || keys.current.has("arrowup")) y--;
        if (keys.current.has("s") || keys.current.has("arrowdown")) y++;
        if (keys.current.has("a") || keys.current.has("arrowleft")) x--;
        if (keys.current.has("d") || keys.current.has("arrowright")) x++;
        x = Math.max(0, Math.min(W - 1, x));
        y = Math.max(0, Math.min(H - 1, y));
        return x === p.x && y === p.y ? p : { x, y };
      });
    }, 120);
    return () => clearInterval(id);
  }, []);

  useEffect(() => {
    if (!pickup) return;
    const id = window.setTimeout(() => setPickup(null), 650);
    return () => clearTimeout(id);
  }, [pickup]);

  // A key that stays down at the edge should not register additional hits.
  useEffect(() => {
    const found = entities.find((e) => e.x === player.x && e.y === player.y);
    if (!found) return;
    setEntities((prev) => prev.filter((e) => e !== found));
    setPickup(found);
    if (found.type === "cube") setScore((v) => v + 1);
    else {
      setTime((v) => Math.max(0, v - 2));
    }
  }, [player, entities]);
  useEffect(() => {
    if (score === 12) onComplete();
  }, [score, onComplete]);
  const move = (dx: number, dy: number) =>
    setPlayer((p) => ({
      x: Math.min(W - 1, Math.max(0, p.x + dx)),
      y: Math.min(H - 1, Math.max(0, p.y + dy)),
    }));
  const progress = ((30 - time) / 30) * 100;

  return (
    <div className="arcade fixed inset-0 z-50 flex flex-col items-center justify-center bg-background starfield">
      <div className="mb-4 flex w-full max-w-3xl items-center justify-between px-4">
        <div className="font-pixel text-xs text-foreground text-shadow-block">
          ENERGY:{" "}
          <span key={score} className="lv-score text-accent">
            {score}/12
          </span>
        </div>
        <div className="font-pixel text-xs text-foreground text-shadow-block">
          TIME: <span className="text-primary">{time}s</span>
        </div>
        <button onClick={onComplete} className="pixel-btn pixel-btn-purple !py-2 !px-4">
          Skip Game →
        </button>
      </div>

      <div className="mb-2 h-3 w-full max-w-3xl bg-muted pixel-border">
        <div className="h-full bg-accent transition-all" style={{ width: `${progress}%` }} />
      </div>

      <div
        className={`relative pixel-border bg-night-2 ${pickup?.type === "obstacle" ? "lv-hit" : ""}`}
        style={{
          width: "min(95vw,6100%,81dvh)",
          aspectRatio: "16/10",

          backgroundSize: "6.25% 10%",
          backgroundImage:
            "repeating-linear-gradient(0deg, oklch(0.18 0.06 270), oklch(0.18 0.06 270) 97%, oklch(0.22 0.06 270) 100%), repeating-linear-gradient(90deg, oklch(0.18 0.06 270), oklch(0.18 0.06 270) 97%, oklch(0.22 0.06 270) 100%)",
        }}
      >
        {pickup && (
          <span
            key={pickup.x + W * pickup.y}
            className="lv-pickup font-pixel"
            style={{
              left: (pickup.x + 0.5) * 6.25 + "%",
              top: (pickup.y + 0.5) * 10 + "%",
              color: pickup.type === "cube" ? "var(--cyan-glow)" : "var(--destructive)",
            }}
          >
            {pickup.type === "cube" ? "+1" : "−2s"}
          </span>
        )}
        {entities.map((e) => (
          <div
            key={e.x + e.y * W}
            className={`absolute ${e.type === "cube" ? "lv-energy" : "lv-hazard"}`}
            style={{
              animationDelay: -((e.x + e.y) % 5) * 0.3 + "s",
              left: e.x * 6.25 + 0.625 + "%",
              top: e.y * 10 + 1 + "%",
              width: "5%",
              height: "8%",
              background: e.type === "cube" ? "var(--cyan-glow)" : "var(--destructive)",
              border: "3px solid rgba(0,0,0,0.6)",
              boxShadow:
                e.type === "cube"
                  ? "inset -3px -3px 0 0 rgba(0,0,0,0.3), inset 3px 3px 0 0 rgba(255,255,255,0.3)"
                  : "inset -3px -3px 0 0 rgba(0,0,0,0.4)",
            }}
          />
        ))}
        <div
          className="absolute transition-[left,top] duration-100"
          style={{
            left: player.x * 6.25 + 0.625 + "%",
            top: player.y * 10 + 1 + "%",
            width: "5%",
            height: "8%",
            background: "var(--accent)",
            border: "3px solid rgba(0,0,0,0.7)",
            boxShadow:
              "inset -3px -3px 0 0 rgba(0,0,0,0.4), inset 3px 3px 0 0 rgba(255,255,255,0.3), 0 0 20px var(--accent)",
          }}
        >
          <div className="absolute left-1 top-2 h-1.5 w-1.5 bg-background" />
          <div className="absolute right-1 top-2 h-1.5 w-1.5 bg-background" />
        </div>
      </div>

      <div className="arrows">
        {[
          ["←", -1, 0],
          ["↑", 0, -1],
          ["↓", 0, 1],
          ["→", 1, 0],
        ].map(([key, x, y]) => (
          <button key={key} onClick={() => move(+x, +y)}>
            {key}
          </button>
        ))}
      </div>
      <p className="mt-4 font-display text-lg text-muted-foreground">
        <span className="md:hidden">Tap arrows or use </span>
        <span className="hidden md:inline">Use </span>
        <kbd className="pixel-border bg-muted px-2 py-0.5 text-xs">WASD</kbd> to move. Collect cyan
        cubes. Avoid red.
      </p>
    </div>
  );
}
