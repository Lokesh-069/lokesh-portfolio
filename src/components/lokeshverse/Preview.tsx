import { useEffect, useRef, useState, type ReactNode } from "react";

type PreviewProps = {
  title: string;
  kind: "Project" | "Certificate" | "Image";
  index: number;
  count: number;
  moveTo: (index: number) => void;
  close: () => void;
  children: ReactNode;
};

export function Preview({ title, kind, index, count, moveTo, close, children }: PreviewProps) {
  const dialog = useRef<HTMLDialogElement>(null);
  const start = useRef<{ x: number; y: number } | null>(null);
  const [direction, setDirection] = useState<"forward" | "back" | "open">("open");

  useEffect(() => {
    const el = dialog.current!;
    const overflow = document.body.style.overflow;
    const opener = document.activeElement;
    el.showModal();
    document.body.style.overflow = "hidden";
    return () => {
      el.close();
      document.body.style.overflow = overflow;
      if (opener instanceof HTMLElement && opener.isConnected)
        opener.focus({ preventScroll: true });
    };
  }, []);
  function dismiss() {
    const el = dialog.current!;
    if (el.dataset.closing) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches || !el.animate)
      return close();
    el.dataset.closing = "true";
    const out = el.animate(
      [
        { opacity: 1, transform: "none" },
        { opacity: 0, transform: "translateY(8px) scale(.97)" },
      ],
      { duration: 130, fill: "forwards", easing: "ease-in" },
    );
    out.onfinish = close;
  }
  function step(change: number) {
    if (count < 2 || dialog.current?.dataset.closing) return;
    setDirection(change > 0 ? "forward" : "back");
    moveTo((index + change + count) % count);
  }
  return (
    <dialog
      ref={dialog}
      aria-label={title}
      className="lv-preview pixel-border bg-card text-foreground m-auto backdrop:bg-background/85 backdrop:backdrop-blur"
      data-kind={kind}
      onCancel={(e) => {
        e.preventDefault();
        dismiss();
      }}
      onClick={(e) => {
        if (e.target === e.currentTarget) dismiss();
      }}
      onKeyDown={(e) => {
        if (e.metaKey || e.ctrlKey || e.altKey) return;
        if (e.key === "ArrowRight" || e.key === "ArrowLeft") {
          e.preventDefault();
          step(e.key === "ArrowRight" ? 1 : -1);
        }
      }}
    >
      <header className="lv-preview-bar">
        {count > 1 && (
          <button
            type="button"
            aria-label={"Previous " + kind.toLowerCase()}
            onClick={() => step(-1)}
          >
            ◀
          </button>
        )}
        <span className="font-pixel text-accent" aria-live="polite" aria-atomic="true">
          <span className={count > 1 ? "lv-kind" : undefined}>{kind} </span>
          {count > 1 && (
            <>
              {String(index + 1).padStart(2, "0")} / {count}
            </>
          )}
          <span className="sr-only">{title}</span>
        </span>
        {count > 1 && (
          <button type="button" aria-label={"Next " + kind.toLowerCase()} onClick={() => step(1)}>
            ▶
          </button>
        )}
        <button
          className="ml-auto"
          type="button"
          aria-label={"Close " + kind.toLowerCase()}
          onClick={dismiss}
        >
          ✕
        </button>
      </header>
      <div
        className="lv-preview-body"
        key={title}
        data-direction={direction}
        onTouchStart={(e) => {
          const touch = e.touches[0];
          start.current =
            e.touches.length === 1 && !(e.target as HTMLElement).closest('[data-zoomed="true"]')
              ? { x: touch.clientX, y: touch.clientY }
              : null;
        }}
        onTouchCancel={() => {
          start.current = null;
        }}
        onTouchEnd={(e) => {
          const origin = start.current;
          start.current = null;
          if (!origin || e.touches.length) return;
          const dx = e.changedTouches[0].clientX - origin.x;
          const dy = e.changedTouches[0].clientY - origin.y;
          if (Math.abs(dx) > 55 && Math.abs(dx) > Math.abs(dy) * 1.6) step(dx < 0 ? 1 : -1);
        }}
      >
        {children}
      </div>
    </dialog>
  );
}

// Keep zoomed documents scrollable with one finger. A second tap fits the image.
export function ZoomPicture({ src, alt }: { src: string; alt: string }) {
  const [zoomed, setZoomed] = useState(false);
  const windowRef = useRef<HTMLDivElement>(null);
  return (
    <div className="lv-picture" data-zoomed={zoomed}>
      <div ref={windowRef} className="lv-picture-window">
        <button
          type="button"
          aria-label={zoomed ? "Fit image" : "Zoom in"}
          aria-pressed={zoomed}
          onClick={(e) => {
            const image = e.currentTarget.querySelector("img")!;
            if (!image.naturalWidth) return;
            const box = image.getBoundingClientRect();
            // Exclude letterbox space when zooming a portrait document.
            const scale = Math.min(
              box.width / image.naturalWidth,
              box.height / image.naturalHeight,
            );
            const width = image.naturalWidth * scale,
              height = image.naturalHeight * scale;
            const x = e.detail ? 0.5 + (e.clientX - box.left - box.width / 2) / width : 0.5;
            const y = e.detail ? 0.5 + (e.clientY - box.top - box.height / 2) / height : 0.5;
            setZoomed(!zoomed);
            requestAnimationFrame(() => {
              const el = windowRef.current;
              if (!el) return;
              el.scrollLeft = zoomed ? 0 : el.scrollWidth * x - el.clientWidth / 2;
              el.scrollTop = zoomed ? 0 : el.scrollHeight * y - el.clientHeight / 2;
              if (!matchMedia("(prefers-reduced-motion: reduce)").matches && image.animate) {
                image.animate(
                  [
                    { opacity: 0.72, scale: zoomed ? "1.05" : ".95" },
                    { opacity: 1, scale: "1" },
                  ],
                  { duration: 180, easing: "ease-out" },
                );
              }
            });
          }}
        >
          <img src={src} alt={alt} draggable={false} />
        </button>
      </div>
      <span aria-hidden="true" className="pointer-events-none">
        {zoomed ? "− Fit" : "+ Zoom"}
      </span>
    </div>
  );
}

export function ProjectStage({ icon, color }: { icon: string; color: string }) {
  return (
    <div className="lv-stage" style={{ color }} aria-hidden="true">
      <svg viewBox="0 0 400 112" preserveAspectRatio="xMidYMid slice">
        <g fill="none" stroke="currentColor" opacity=".22">
          {[65, 72, 83, 99].map((y) => (
            <path key={y} d={`M0 ${y}H400`} />
          ))}
          {Array.from({ length: 15 }, (_, i) => (
            <path key={i} d={`M${200 + (i - 7) * 30} 65L${200 + (i - 7) * 58} 112`} />
          ))}
        </g>
        <path d="M142 80L200 63L258 80L200 98Z" fill="currentColor" />
        <path d="M142 80L200 98L258 80V89L200 107L142 89Z" fill="currentColor" opacity=".5" />
        <path d="M142 80L200 98V107L142 89Z" fill="#03061c" opacity=".45" />
        <path d="M152 80L200 66L248 80L200 94Z" fill="#101637" />
        <g className="lv-runes" fill="currentColor">
          {[83, 123, 147, 251, 276, 317].map((x, i) => (
            <path
              key={i}
              style={{ animationDelay: -i * 0.38 + "s" }}
              d={`M${x} ${i % 2 ? 57 : 42}h4v4h-4Z`}
            />
          ))}
        </g>
      </svg>
      <div className="lv-stage-icon">{icon}</div>
    </div>
  );
}
