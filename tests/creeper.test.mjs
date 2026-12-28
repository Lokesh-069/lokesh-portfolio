import test from "node:test";
import assert from "node:assert/strict";
import {
  advance,
  pathPoint,
  restPoint,
  turnAfterTravel,
  viewport,
} from "../src/components/lokeshverse/creeperMotion.ts";

test("The scroll route stays within mobile, landscape and desktop bounds", () => {
  for (const [width, height] of [
    [320, 568],
    [390, 844],
    [640, 320],
    [1024, 768],
    [1920, 1080],
  ]) {
    const bounds = viewport(width, height);
    const radius = bounds.size / 2;
    for (let y = -90; y <= 15000; y += 19) {
      const { x, y: cy } = pathPoint(bounds, y);
      assert.ok(x - radius >= 0 && x + radius <= width);
      assert.ok(cy - radius >= 80 && cy + radius <= height);
    }
    assert.deepEqual(pathPoint(bounds, -20), pathPoint(bounds, 0));
  }
});

test("Movement takes the same time on 60 and 120 Hz screens", () => {
  const travel = (hz) => {
    let point = { x: 0, y: 0 };
    for (let i = 0; i < hz / 4; i++) point = advance(point, { x: 96, y: 25 }, 1000 / hz);
    return point;
  };
  assert.ok(Math.abs(travel(60).x - travel(120).x) < 0.01);
});

test("A jump between sections is bounded and reversing has no overshoot", () => {
  const start = { x: 0, y: 0 };
  const end = { x: 1800, y: 900 };
  let p = advance(start, end, 500);
  assert.ok(Math.hypot(p.x, p.y) < 63);
  assert.ok(advance(p, start, 16).x < p.x);
  for (let i = 0; i < 160; i++) {
    const next = advance(p, end, 16);
    assert.ok(next.x >= p.x && next.x <= end.x);
    p = next;
  }
  assert.deepEqual(p, end);
});

test("At rest it stays near the closest edge and above the Villager button", () => {
  const b = viewport(375, 680);
  for (const x of [64, 300]) {
    const rest = restPoint(b, { x, y: 660 });
    assert.equal(rest.x, x === 64 ? b.left : b.right);
    assert.ok(rest.y < 580);
    assert.deepEqual(restPoint(b, rest), rest);
  }
});

test("Trackpad jitter keeps the face stable and sustained reversals still turn it", () => {
  let state = { direction: 1, extreme: 100 };
  for (const x of [102, 96, 101, 99, 103, 97, 103, 95]) {
    state = turnAfterTravel(state, x);
    assert.equal(state.direction, 1);
  }
  for (const x of [94, 93, 91, 89, 87]) state = turnAfterTravel(state, x);
  assert.equal(state.direction, -1);
  for (const x of [88, 90, 95, 97]) state = turnAfterTravel(state, x);
  assert.equal(state.direction, 1);
});
