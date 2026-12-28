import { useEffect, useState, useRef, useMemo, type KeyboardEvent, type PointerEvent } from "react";
import {
  BarChart3,
  ChevronLeft,
  ChevronRight,
  RotateCcw,
  Eraser,
  X,
  Play,
  Pause,
  Check,
  Zap,
  Footprints,
  Scan,
} from "lucide-react";
import {
  algorithms,
  cols,
  rows,
  loadLevel,
  levels,
  solve,
  energy,
  type Algorithm,
  type Board,
  type Terrain,
} from "./pathfinding";
import { Sprite, Sky } from "./PathArt";

const tools = ["wall", "sand", "bot", "crystal"] as const;
type Tool = (typeof tools)[number];
const hints = {
  wall: "Tap or drag to build walls. Tap again to erase.",
  sand: "Sand costs 4 energy per step. Normal tiles cost 1.",
  bot: "Tap a tile to move the robot’s starting point.",
  crystal: "Tap a tile to move the destination crystal.",
};
const explanations = {
  "A*": "A* uses the distance to the crystal to guide its search for the lowest energy route.",
  BFS: "BFS explores one step at a time. It finds the fewest steps and ignores energy costs.",
  Dijkstra:
    "Dijkstra explores the lowest energy tiles first, without using the direction of the goal.",
};

function Compare({
  board,
  watch,
  close,
}: {
  board: Board;
  watch: (a: Algorithm) => void;
  close: () => void;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const results = algorithms.map((a) => solve(board, a));
  const best = Math.min(...results.map((r) => r.energy));
  useEffect(() => {
    const el = dialog.current!;
    el.showModal();
    return () => el.close();
  }, []);
  return (
    <dialog
      className="pf-dialog pixel-border"
      ref={dialog}
      aria-labelledby="compare-title"
      onCancel={close}
      onClick={(e) => {
        if (e.target === dialog.current) close();
      }}
    >
      <div>
        <header>
          <h2 id="compare-title">Compare routes</h2>
          <button aria-label="Close comparison" onClick={close}>
            <X />
          </button>
        </header>
        <p>Same map, same goal. Each step costs 1 energy or 4 on sand.</p>
        {!Number.isFinite(best) && <p>No route. Remove a wall or move the crystal.</p>}
        <table>
          <thead>
            <tr>
              <th>Search</th>
              <th>Visited</th>
              <th>Steps</th>
              <th>Energy</th>
            </tr>
          </thead>
          <tbody>
            {results.map((r) => (
              <tr key={r.algorithm}>
                <th>
                  <button onClick={() => watch(r.algorithm)}>▶ {r.algorithm}</button>
                </th>
                <td>{r.visited.length}</td>
                <td>{r.path.length ? r.path.length - 1 : "—"}</td>
                <td className={r.path.length && r.energy === best ? "pf-best" : ""}>
                  {r.path.length ? r.energy : "—"}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {algorithms.map((a) => (
          <p key={a}>{explanations[a]}</p>
        ))}
        <p className="pf-tip">Select a search above to watch it run.</p>
      </div>
    </dialog>
  );
}

export function MiniGame({ onComplete }: { onComplete: () => void }) {
  const [level, setLevel] = useState(0);
  const [board, setBoard] = useState(() => loadLevel(0));
  const [algorithm, setAlgorithm] = useState<Algorithm>("A*");
  const [tool, setTool] = useState<Tool>("wall");
  const [frame, setFrame] = useState(0);
  const [paused, setPaused] = useState(false);
  const [compare, setCompare] = useState(false);
  const [fast, setFast] = useState(false);
  const [focus, setFocus] = useState(board.start);
  const drag = useRef<{ id: number; paint: Terrain; last: number } | null>(null);
  const grid = useRef<HTMLDivElement>(null);
  const result = useMemo(() => solve(board, algorithm), [board, algorithm]);
  const { path, visited } = result;
  const end = visited.length + Math.max(0, path.length - 1);
  const done = frame === end,
    active = frame > 0 && !done,
    moving = frame >= visited.length && !!path.length;
  const step = Math.max(0, frame - visited.length);
  const position = moving ? path[step] : board.start;
  const highlighted = new Set(visited.slice(0, frame));
  const walked = new Set(path.slice(0, step + 1));
  const spent = path.slice(1, step + 1).reduce((sum, i) => sum + energy(board.cells[i]), 0);
  const status = done
    ? path.length
      ? "Crystal reached! Try a new map or compare routes."
      : "No route. Remove a wall or move the crystal."
    : paused
      ? "Paused. Resume or edit the map."
      : moving
        ? "Route found! Following the path…"
        : active
          ? algorithm + " is exploring the island…"
          : hints[tool];
  function stop() {
    setFrame(0);
    setPaused(false);
  }
  function run(which: Algorithm) {
    drag.current = null;
    setAlgorithm(which);
    setCompare(false);
    setPaused(false);
    const route = which === algorithm ? result : solve(board, which);
    setFrame(
      matchMedia("(prefers-reduced-motion: reduce)").matches
        ? route.visited.length + Math.max(0, route.path.length - 1)
        : 1,
    );
  }
  function toggle() {
    if (active) setPaused((p) => !p);
    else run(algorithm);
  }
  useEffect(() => {
    if (!active || paused || compare) return;
    const timer = window.setTimeout(
      () => setFrame((f) => Math.min(end, f + 1)),
      (moving ? 128 : 36) / (fast ? 3 : 1),
    );
    return () => window.clearTimeout(timer);
  }, [frame, active, paused, compare, fast, moving, end]);
  useEffect(() => {
    function escape(e: globalThis.KeyboardEvent) {
      if (e.key === "Escape" && !compare) onComplete();
    }
    window.addEventListener("keydown", escape);
    return () => window.removeEventListener("keydown", escape);
  }, [compare, onComplete]);
  function changeLevel(n: number) {
    const index = (n + levels.length) % levels.length;
    const fresh = loadLevel(index);
    setBoard(fresh);
    setFocus(fresh.start);
    setLevel(index);
    setTool("wall");
    stop();
  }
  function edit(indices: number[], paint: Terrain) {
    stop();
    setBoard((prev) => {
      const cells = prev.cells.slice();
      for (const i of indices) if (i !== prev.start && i !== prev.goal) cells[i] = paint;
      return { ...prev, cells };
    });
  }
  function select(i: number, pointer?: number) {
    setFocus(i);
    if (tool === "bot" || tool === "crystal") {
      if (i === board.start || i === board.goal) return;
      stop();
      const cells = board.cells.slice();
      cells[i] = "floor";
      setBoard({ ...board, cells, [tool === "bot" ? "start" : "goal"]: i });
      setTool("wall");
    } else if (i !== board.start && i !== board.goal) {
      const paint = board.cells[i] === tool ? "floor" : tool;
      if (pointer !== undefined) drag.current = { id: pointer, paint, last: i };
      edit([i], paint);
    }
  }
  function draw(e: PointerEvent<HTMLDivElement>) {
    const brush = drag.current;
    if (!brush || e.pointerId !== brush.id) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const x = Math.floor(((e.clientX - rect.left) * cols) / rect.width);
    const y = Math.floor(((e.clientY - rect.top) * rows) / rect.height);
    if (x < 0 || y < 0 || x >= cols || y >= rows || brush.last === y * cols + x) return;
    // Fill gaps between pointer events on fast swipes.
    const a = brush.last % cols,
      b = Math.floor(brush.last / cols);
    const count = Math.max(Math.abs(x - a), Math.abs(y - b));
    const tiles = Array.from(
      { length: count },
      (_, k) =>
        Math.round(b + ((y - b) * (k + 1)) / count) * cols +
        Math.round(a + ((x - a) * (k + 1)) / count),
    );
    brush.last = y * cols + x;
    edit(tiles, brush.paint);
  }
  function keys(e: KeyboardEvent<HTMLDivElement>) {
    const x = focus % cols,
      y = Math.floor(focus / cols);
    let next = focus;
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    switch (e.key.toLowerCase()) {
      case "w":
      case "arrowup":
        if (y > 0) next -= cols;
        break;
      case "s":
      case "arrowdown":
        if (y < rows - 1) next += cols;
        break;
      case "a":
      case "arrowleft":
        if (x > 0) next--;
        break;
      case "d":
      case "arrowright":
        if (x < cols - 1) next++;
        break;
      default:
        return;
    }
    e.preventDefault();
    setFocus(next);
    grid.current?.querySelectorAll("button")[next]?.focus();
  }
  return (
    <div className="pf-game">
      <Sky />
      <div className="pf-nav">
        <span>
          <img src="/block.svg" alt="" />
          LokeshVerse
        </span>
        <button onClick={onComplete}>
          {done && path.length ? "Enter portfolio" : "Skip game"} →
        </button>
      </div>
      <div className="pf-stage">
        <header className="pf-title">
          <h1>
            <span>AI</span> PATHFINDER
          </h1>
          <p role="status" className={done ? (path.length ? "pf-best" : "pf-error") : ""}>
            {frame === 0 && tool === "wall" ? "Guide the robot to the golden crystal." : status}
          </p>
        </header>
        <div className="pf-map">
          <div className="pf-level">
            <button aria-label="Previous map" onClick={() => changeLevel(level - 1)}>
              <ChevronLeft />
            </button>
            <span>
              <b>0{level + 1}</b> {levels[level].name}
            </span>
            <button aria-label="Next map" onClick={() => changeLevel(level + 1)}>
              <ChevronRight />
            </button>
          </div>
          <div className="pf-stats">
            <span>
              <Scan /> <i>Visited</i> {highlighted.size}
            </span>
            <span>
              <Footprints /> <i>Steps</i> {step}
            </span>
            <span>
              <Zap /> <i>Energy</i> {spent}
            </span>
          </div>
        </div>
        <div className="pf-island">
          <div
            className="pf-grid"
            ref={grid}
            role="group"
            aria-label="Pathfinder map. Use arrows or WASD to move, Enter or Space to edit."
            onKeyDown={keys}
            onPointerMove={draw}
            onLostPointerCapture={() => {
              drag.current = null;
            }}
          >
            {board.cells.map((cell, i) => {
              const seen = highlighted.has(i);
              const reached = moving && walked.has(i);
              const label = i === board.start ? "start" : i === board.goal ? "crystal" : cell;
              return (
                <button
                  key={i}
                  tabIndex={focus === i ? 0 : -1}
                  aria-label={`Row ${Math.floor(i / cols) + 1}, column ${(i % cols) + 1}, ${label}`}
                  className={`pf-cell ${cell} ${seen ? "seen" : ""} ${reached ? "reached" : ""} ${label === cell ? "" : label + "-cell"}`}
                  onPointerDown={(e) => {
                    if (e.button !== 0 || !e.isPrimary) return;
                    e.currentTarget.parentElement!.setPointerCapture(e.pointerId);
                    select(i, e.pointerId);
                  }}
                  onClick={(e) => {
                    if (e.detail === 0) select(i);
                  }}
                >
                  {cell !== "floor" && <Sprite kind={cell} />}
                  {i === board.goal && <Sprite kind="crystal" />}
                  {seen && !reached && <span />}
                </button>
              );
            })}
            {moving && (
              <svg
                className="pf-route"
                viewBox={`0 0 ${cols * 10} ${rows * 10}`}
                preserveAspectRatio="none"
                aria-hidden="true"
              >
                <polyline
                  points={path
                    .map((i) => `${(i % cols) * 10 + 5},${Math.floor(i / cols) * 10 + 5}`)
                    .join(" ")}
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.2"
                  strokeDasharray="1.4 1.1"
                />
              </svg>
            )}
            <div
              className={`pf-player ${moving && !done && !paused && !compare ? "walking" : ""} ${done && path.length ? "won" : ""}`}
              style={{
                left: ((position % cols) * 100) / cols + "%",
                top: (Math.floor(position / cols) * 100) / rows + "%",
                transitionDuration: moving ? (fast ? "42ms" : "128ms") : "0ms",
              }}
            >
              <Sprite kind="bot" />
              {done && path.length > 0 && <Check />}
            </div>
          </div>
          <div className="pf-earth" aria-hidden="true">
            {Array.from({ length: cols }, (_, i) => (
              <i key={i} />
            ))}
          </div>
        </div>
        <div className="pf-workbench">
          <div className="pf-tools" role="group" aria-label="Map tools">
            {tools.map((t) => (
              <button
                key={t}
                aria-pressed={t === tool}
                onClick={() => {
                  setTool(t);
                  if (done) stop();
                }}
                title={hints[t]}
              >
                <Sprite kind={t} />
                {t === "bot" ? "Robot" : t}
              </button>
            ))}
          </div>
          <div className="pf-actions">
            <button
              title="Remove walls and sand"
              onClick={() => {
                stop();
                setBoard({ ...board, cells: board.cells.map(() => "floor") });
              }}
            >
              <Eraser />
              Clear
            </button>
            <button title="Restore this map" onClick={() => changeLevel(level)}>
              <RotateCcw />
              Reset
            </button>
            <button className="pf-compare" onClick={() => setCompare(true)}>
              <BarChart3 />
              Compare
            </button>
          </div>
        </div>
        <div className="pf-console pixel-border">
          <div className="pf-method" role="group" aria-label="Algorithm">
            {algorithms.map((a) => (
              <button
                key={a}
                aria-pressed={a === algorithm}
                title={explanations[a]}
                onClick={() => {
                  if (algorithm !== a) {
                    setAlgorithm(a);
                    stop();
                  }
                }}
              >
                {a}
              </button>
            ))}
          </div>
          <button
            className="pf-speed"
            aria-label="Triple speed"
            aria-pressed={fast}
            onClick={() => setFast((f) => !f)}
          >
            {fast ? "3×" : "1×"}
          </button>
          <button className="pixel-btn pf-run" onClick={toggle}>
            {active && !paused ? <Pause /> : <Play />}
            {paused ? "Resume" : active ? "Pause" : done ? "Replay" : "Find path"}
          </button>
        </div>
        <div className="pf-foot">
          {done && path.length > 0 ? (
            <button onClick={() => changeLevel(level + 1)}>Next map →</button>
          ) : tool === "wall" ? (
            hints.wall
          ) : (
            "Select Wall to edit obstacles."
          )}
        </div>
      </div>
      {compare && <Compare board={board} watch={run} close={() => setCompare(false)} />}
    </div>
  );
}
