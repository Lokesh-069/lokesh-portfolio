export type Point = { x: number; y: number };

export function viewport(width: number, height: number) {
  const size = width < 480 || height < 480 ? 36 : width < 900 ? 48 : 64;
  const inset = size / 2 + 9;
  return {
    size,
    left: inset,
    right: Math.max(inset, width - inset),
    top: Math.min(height / 2, 86 + inset),
    bottom: Math.max(height / 2, height - inset - 8),
  };
}

// All positions are sprite centres, expressed in viewport pixels.
export function pathPoint(bounds: ReturnType<typeof viewport>, scroll: number) {
  const { left, right, top, bottom } = bounds;
  const phase = Math.max(0, scroll) / Math.max(290, (right - left) * 0.36);
  return {
    x: left + (right - left) * (0.5 + 0.49 * Math.sin(phase)),
    y: top + (bottom - top) * (0.49 + 0.34 * Math.sin(1.7 * phase)),
  };
}

// Exponential smoothing at any refresh rate. Cap travel after large trackpad
// deltas and anchor jumps, rather than chasing every skipped scroll position.
export function advance(from: Point, target: Point, elapsedMs: number) {
  const dx = target.x - from.x;
  const dy = target.y - from.y;
  const distance = Math.hypot(dx, dy);
  if (distance < 0.35) return target;
  const dt = Math.min(Math.max(elapsedMs, 0), 40);
  const fraction = Math.min(1 - Math.exp(-dt / 85), (1.55 * dt) / distance);
  return { x: from.x + fraction * dx, y: from.y + fraction * dy };
}

// Leave the reading area clear. Stay on the nearest side even on a narrow screen.
export function restPoint(bounds: ReturnType<typeof viewport>, position: Point) {
  const { left, right, top, bottom } = bounds;
  return {
    x: position.x < (left + right) / 2 ? left : right,
    y: Math.max(top, Math.min(position.y, bottom - 92)),
  };
}

// Track the furthest point in the current direction. Small back-and-forth
// trackpad deltas must not mirror the pixel art on consecutive frames.
export function turnAfterTravel(previous: { direction: number; extreme: number }, x: number) {
  const delta = (x - previous.extreme) * previous.direction;
  if (delta <= -10) return { direction: -previous.direction, extreme: x };
  if (delta > 0) return { direction: previous.direction, extreme: x };
  return previous;
}
