import { useEffect } from "react";

// A click includes touch, mouse and keyboard activation. A swipe never fires it.
export function InteractionEffects() {
  useEffect(() => {
    const reduced = matchMedia("(prefers-reduced-motion: reduce)");
    function activate(e: MouseEvent) {
      if (reduced.matches || !(e.target instanceof Element)) return;
      const control = e.target.closest<HTMLElement>("button:not(:disabled), a[href], summary");
      if (!control || !control.animate) return;
      const bounds = control.getBoundingClientRect();
      const x = e.detail ? e.clientX : bounds.left + bounds.width / 2;
      const y = e.detail ? e.clientY : bounds.top + bounds.height / 2;
      // Keep the burst in the native dialog's top layer if a preview just opened.
      requestAnimationFrame(() => {
        const dialog = document.querySelector<HTMLDialogElement>("dialog[open]");
        const host = dialog ?? document.body;
        const rect = dialog?.getBoundingClientRect();
        const fx = document.createElement("span");
        fx.setAttribute("aria-hidden", "true");
        fx.className = "lv-tap";
        fx.style.left = x - (rect?.left ?? 0) + "px";
        fx.style.top = y - (rect?.top ?? 0) + "px";
        for (let i = 0; i < 8; i++) {
          const bit = document.createElement("i");
          const a = (i * Math.PI) / 4;
          const radius = i % 2 ? 20 : 31;
          bit.style.setProperty("--dx", Math.round(Math.cos(a) * radius) + "px");
          bit.style.setProperty("--dy", Math.round(Math.sin(a) * radius) + "px");
          fx.append(bit);
        }
        host.querySelectorAll(":scope > .lv-tap").forEach((el) => el.remove());
        host.append(fx);
        window.setTimeout(() => fx.remove(), 480);
      });
    }
    document.addEventListener("click", activate, true);
    return () => document.removeEventListener("click", activate, true);
  }, []);
  return null;
}
