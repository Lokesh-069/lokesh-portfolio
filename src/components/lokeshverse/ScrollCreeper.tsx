import { memo, useEffect, useRef, useState } from "react";
import { advance, pathPoint, restPoint, turnAfterTravel, viewport } from "./creeperMotion";

export function ScrollCreeper() {
  const sprite = useRef<HTMLDivElement>(null);
  const [burst, setBurst] = useState<{ x: number; y: number; progress: number } | null>(null);

  useEffect(() => {
    const el = sprite.current!;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
    let bounds = viewport(innerWidth, innerHeight);
    let position = pathPoint(bounds, scrollY);
    let last = 0,
      frame = 0;
    let restTimer: number | undefined;
    let resting = false;
    let lastScroll = scrollY;
    function follow() {
      // Ignore elastic overscroll while the document is at a boundary.
      const scroll = Math.max(
        0,
        Math.min(scrollY, document.documentElement.scrollHeight - innerHeight),
      );
      if (restTimer !== undefined && lastScroll === scroll) return;
      lastScroll = scroll;
      resting = false;
      clearTimeout(restTimer);
      restTimer = window.setTimeout(() => {
        resting = true;
        wake();
      }, 700);
      wake();
    }
    let facing = { direction: 1, extreme: position.x };
    let stride = 0;
    let distance = 0;
    // Run the blast on a clock. A single jump to the footer must play it once.
    const fuseMs = 430,
      burstMs = 700;
    let endTime: number | undefined;

    function wake() {
      if (!frame) frame = requestAnimationFrame(tick);
    }
    function tick(now: number) {
      frame = 0;
      const dt = last ? now - last : 16;
      last = now;
      const max = Math.max(0, document.documentElement.scrollHeight - innerHeight);
      const scroll = Math.min(max, Math.max(0, scrollY));
      const remaining = max - scroll;
      const { size, left, right, top, bottom } = bounds;
      const paused = reduced.matches;
      if (remaining > 100 || paused) {
        if (endTime !== undefined) setBurst(null);
        endTime = undefined;
      }
      if (!paused && max > 0 && remaining <= 3 && endTime === undefined) {
        endTime = now;
      }
      const age = endTime === undefined ? 0 : now - endTime;
      const target = paused
        ? { x: left, y: (top + bottom) / 2 }
        : resting
          ? restPoint(bounds, position)
          : pathPoint(bounds, scroll);
      const old = position;
      if (paused) position = target;
      else if (endTime === undefined) position = advance(position, target, dt);
      position.x = Math.max(left, Math.min(right, position.x));
      position.y = Math.max(top, Math.min(bottom, position.y));
      const dx = position.x - old.x,
        dy = position.y - old.y;
      facing = turnAfterTravel(facing, position.x);
      const step = Math.hypot(dx, dy);
      distance += step;
      const walking = paused ? 0 : Math.min(1, (step / Math.max(1, dt)) * 2);
      stride += (walking - stride) * (1 - Math.exp(-dt / 80));
      if ((step === 0 && stride < 0.02) || paused) stride = 0;
      const hop = Math.abs(Math.sin(distance / 23)) * stride * 5;
      const settled = step === 0 && resting && endTime === undefined;
      if (settled) facing = { direction: position.x <= left ? 1 : -1, extreme: position.x };
      const burstProgress = (age - fuseMs) / burstMs;
      const spent = burstProgress >= 1;
      let motion = settled ? "idle" : "walk";
      if (paused) motion = "still";
      else if (spent) motion = "spent";
      else if (burstProgress >= 0) motion = "burst";
      else if (endTime !== undefined) motion = "charge";
      el.dataset.motion = motion;
      const spawn = Math.min(1, scroll / 180);
      const charge = Math.min(1, age / fuseMs);
      if (spent) setBurst(null);
      else if (burstProgress >= 0) {
        setBurst({ x: position.x, y: position.y, progress: burstProgress });
      }
      el.style.opacity = String(burstProgress >= 0 ? 0 : spawn);
      el.style.filter = charge ? `brightness(${1 + charge * 1.5})` : "";
      // Whole physical pixels keep the face stable on both Retina and standard screens.
      const dpr = window.devicePixelRatio || 1;
      const x = Math.round(position.x * dpr) / dpr;
      const y = Math.round((position.y - hop) * dpr) / dpr;
      el.style.transform = `translate3d(${x - 32}px, ${y - 32}px, 0) scale(${(size / 64) * (0.5 + 0.5 * spawn) * (1 + 0.23 * charge)})`;
      el.dataset.facing = facing.direction === 1 ? "right" : "left";
      if (
        endTime !== undefined
          ? !spent
          : position.x !== target.x || position.y !== target.y || step > 0 || stride > 0
      )
        wake();
    }
    function resize() {
      bounds = viewport(innerWidth, innerHeight);
      wake();
    }
    const observer = new ResizeObserver(resize);
    observer.observe(document.body);
    window.addEventListener("scroll", follow, { passive: true });
    window.addEventListener("resize", resize);
    reduced.addEventListener("change", wake);
    follow();
    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
      clearTimeout(restTimer);
      window.removeEventListener("scroll", follow);
      window.removeEventListener("resize", resize);
      reduced.removeEventListener("change", wake);
    };
  }, []);

  return (
    <div className="pointer-events-none fixed inset-0 z-20 overflow-hidden" aria-hidden="true">
      <div ref={sprite} className="creeper absolute left-0 top-0 opacity-0 will-change-transform">
        <div className="creeper-body">
          <CreeperSVG />
        </div>
      </div>
      {burst && <MinecraftExplosion {...burst} />}
    </div>
  );
}

function MinecraftExplosion({ x, y, progress }: { x: number; y: number; progress: number }) {
  // Generate consistent particles (using index as seed for consistency during scroll)
  const particles = Array.from({ length: 40 }, (_, i) => {
    // Pseudo-random based on index
    const seed1 = Math.sin(i * 12.9898) * 43758.5453;
    const seed2 = Math.cos(i * 78.233) * 43758.5453;
    const seed3 = Math.sin(i * 45.164) * 43758.5453;

    const random1 = seed1 - Math.floor(seed1);
    const random2 = seed2 - Math.floor(seed2);
    const random3 = seed3 - Math.floor(seed3);

    // Explosion direction - spherical distribution
    const angle = random1 * Math.PI * 2;
    const elevation = (random2 - 0.5) * Math.PI * 0.6;

    // Velocity with variation
    const speed = 80 + random3 * 120;
    const vx = Math.cos(angle) * Math.cos(elevation) * speed;
    const vy = Math.sin(elevation) * speed - 50; // Slight upward bias initially

    // Gravity effect
    const gravity = 180;
    const px = vx * progress;
    const py = vy * progress + 0.5 * gravity * progress * progress;

    // Particle size variation
    const size = 6 + random1 * 8;

    // Fade out
    const fadeStart = 0.6;
    const opacity = progress < fadeStart ? 1 : 1 - (progress - fadeStart) / (1 - fadeStart);

    // Color variations - Minecraft explosion palette
    const colors = [
      "#ff6b00", // Orange
      "#ff8800", // Light orange
      "#ffaa33", // Yellow-orange
      "#ff4400", // Red-orange
      "#ffcc66", // Yellow
      "#cc5500", // Dark orange
      "#ffffff", // White flash
      "#999999", // Gray smoke
      "#666666", // Dark smoke
    ];
    const color = colors[Math.floor(random2 * colors.length)];

    // Rotation for blocky effect
    const rotation = random3 * 360 + progress * (random1 - 0.5) * 720;

    return {
      id: i,
      x: px,
      y: py,
      size,
      opacity,
      color,
      rotation,
    };
  });

  // Shockwave rings
  const shockwaveRadius = progress * 200;
  const shockwaveOpacity = Math.max(0, 1 - progress * 1.5);

  return (
    <div
      className="creeper-burst pointer-events-none absolute left-0 top-0"
      style={{
        transform: `translate3d(${x}px, ${y}px, 0) scale(var(--burst-size, 1))`,
      }}
    >
      {/* Shockwave rings */}
      <div
        className="absolute"
        style={{
          left: -shockwaveRadius,
          top: -shockwaveRadius,
          width: shockwaveRadius * 2,
          height: shockwaveRadius * 2,
          borderRadius: "50%",
          border: `${Math.max(2, 8 - progress * 6)}px solid rgba(255, 200, 100, ${shockwaveOpacity * 0.6})`,
          opacity: shockwaveOpacity,
        }}
      />
      <div
        className="absolute"
        style={{
          left: -shockwaveRadius * 0.7,
          top: -shockwaveRadius * 0.7,
          width: shockwaveRadius * 1.4,
          height: shockwaveRadius * 1.4,
          borderRadius: "50%",
          border: `${Math.max(2, 6 - progress * 4)}px solid rgba(255, 150, 50, ${shockwaveOpacity * 0.8})`,
          opacity: shockwaveOpacity,
        }}
      />

      {/* Central flash */}
      <div
        className="absolute"
        style={{
          left: -60,
          top: -60,
          width: 120,
          height: 120,
          background: `radial-gradient(circle, rgba(255,255,255,${(1 - progress) * 0.9}) 0%, rgba(255,200,100,${(1 - progress) * 0.6}) 30%, transparent 70%)`,
          opacity: 1 - progress,
        }}
      />

      {/* Blocky particles */}
      {particles.map((p) => (
        <div
          key={p.id}
          className="absolute"
          style={{
            left: p.x - p.size / 2,
            top: p.y - p.size / 2,
            width: p.size,
            height: p.size,
            backgroundColor: p.color,
            opacity: p.opacity,
            transform: `rotate(${p.rotation}deg)`,
            boxShadow: `0 0 ${4 + (1 - progress) * 8}px ${p.color}`,
            imageRendering: "pixelated",
          }}
        />
      ))}

      {/* Smoke puffs (later stage) */}
      {progress > 0.3 && (
        <>
          {Array.from({ length: 8 }, (_, i) => {
            const angle = (i / 8) * Math.PI * 2;
            const dist = (progress - 0.3) * 150;
            const smokeSize = 30 + (progress - 0.3) * 40;
            const smokeOpacity = Math.max(0, (1 - progress) * 0.4);

            return (
              <div
                key={`smoke-${i}`}
                className="absolute"
                style={{
                  left: Math.cos(angle) * dist - smokeSize / 2,
                  top: Math.sin(angle) * dist - smokeSize / 2,
                  width: smokeSize,
                  height: smokeSize,
                  borderRadius: "50%",
                  background: `radial-gradient(circle, rgba(100,100,100,${smokeOpacity}) 0%, transparent 70%)`,
                  filter: "blur(4px)",
                }}
              />
            );
          })}
        </>
      )}
    </div>
  );
}

const CreeperSVG = memo(function CreeperSVG() {
  // 16x16 pixel creeper rendered as crisp SVG rects
  const G = "#5ab552"; // creeper green
  const D = "#3a8f3a"; // darker green
  const L = "#7ad06d"; // light green
  const K = "#0a0a0a"; // black (face + outline)

  // grid: row of 16 chars each — '.' empty, 'g' green, 'd' dark, 'l' light, 'k' black
  const map = [
    "ggggggggggggggdd",
    "gldlgdgldlglgddd",
    "glddggldgdglgddd",
    "ggdkkggggkkdgddd",
    "ggdkkggggkkdgddd",
    "gggggkkkkggggddd",
    "ggggkkkkkkggggdd",
    "ggggkkggkkggggdd",
    "ggggkkggkkggggdd",
    "ggggkkkkkkggggdd",
    "gggggggggggggddd",
    "gggggggggggggddd",
    "ggddggggggggdddd",
    "gdddggggggggdddd",
    "gdddggggggggdddd",
    "ggddggggggggdddd",
  ];

  const colorOf: Record<string, string | null> = {
    g: G,
    d: D,
    l: L,
    k: K,
    ".": null,
  };

  const size = 4; // px per cell -> 64x64 svg

  return (
    <svg
      width={64}
      height={64}
      viewBox="0 0 64 64"
      shapeRendering="crispEdges"
      style={{
        boxShadow: "2px 3px 0 rgba(0,0,0,0.6)",
      }}
    >
      {map.flatMap((row, y) =>
        row.split("").map((c, x) => {
          const fill = colorOf[c];
          if (!fill) return null;

          return (
            <rect
              key={`${x}-${y}`}
              x={x * size}
              y={y * size}
              width={size}
              height={size}
              fill={fill}
            />
          );
        }),
      )}
    </svg>
  );
});
