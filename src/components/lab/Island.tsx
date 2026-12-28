import { useEffect, useRef, useState } from "react";
import { Rotate3D, RotateCcw, RotateCw, X } from "lucide-react";
export function Island() {
  const canvas = useRef<HTMLCanvasElement>(null),
    angle = useRef(0.49);
  const [mode, change] = useState<"idle" | "loading" | "ready" | "static">("idle");
  const scene = useRef<ReturnType<typeof import("./island").workshop> | null>(null);
  const drag = useRef<number | null>(null);
  const rotate = (delta: number) => {
    angle.current += delta;
    scene.current?.draw(angle.current);
  };
  const active = mode === "ready" || mode === "loading";
  useEffect(() => {
    if (!active) return;
    const el = canvas.current!;
    let disposed = false;
    const fail = () => {
      if (!disposed) change("static");
    };
    try {
      if (!el.getContext("webgl2", { alpha: true, antialias: true })) fail();
      else
        import("./island")
          .then(({ workshop }) => {
            if (disposed) return;
            scene.current = workshop(el, fail);
            angle.current = 0.49;
            change("ready");
          })
          .catch(fail);
    } catch {
      fail();
    }
    return () => {
      disposed = true;
      scene.current?.dispose();
      scene.current = null;
    };
  }, [active]);
  return (
    <div className="island">
      <div className="model">
        <img
          fetchPriority="high"
          width="960"
          height="880"
          src="/island.png"
          alt="Voxel robot arm lifting a cyan block on a floating island"
          style={{ opacity: mode === "ready" ? 0 : 1 }}
        />
        {active && (
          <canvas
            ref={canvas}
            aria-label="Drag to turn the island"
            onPointerDown={(e) => {
              e.currentTarget.setPointerCapture(e.pointerId);
              drag.current = e.clientX;
            }}
            onPointerMove={(e) => {
              if (drag.current !== null) {
                rotate((drag.current - e.clientX) * 0.014);
                drag.current = e.clientX;
              }
            }}
            onLostPointerCapture={() => (drag.current = null)}
          />
        )}
      </div>
      <div className="rotate">
        {mode === "ready" ? (
          <>
            <button aria-label="Rotate left" onClick={() => rotate(0.44)}>
              <RotateCcw />
            </button>
            <button aria-label="Finish rotating" onClick={() => change("idle")}>
              Done <X />
            </button>
            <button aria-label="Rotate right" onClick={() => rotate(-0.44)}>
              <RotateCw />
            </button>
          </>
        ) : mode === "static" ? (
          <span>Static view · 3D unavailable</span>
        ) : (
          <button disabled={active} onClick={() => change("loading")}>
            <Rotate3D />
            {active ? "Loading…" : "Rotate island"}
          </button>
        )}
      </div>
    </div>
  );
}
