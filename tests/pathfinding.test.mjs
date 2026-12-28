import assert from "node:assert/strict";
import test from "node:test";
import {
  algorithms,
  cols,
  distance,
  energy,
  levels,
  loadLevel,
  rows,
  size,
  solve,
} from "../src/components/lokeshverse/pathfinding.ts";

test("All playable maps have valid endpoints and connected, walkable paths", () => {
  levels.forEach(({ map }, i) => {
    assert.equal(map.length, rows);
    assert.ok(map.every((row) => row.length === cols));
    const board = loadLevel(i);
    assert.ok(board.start >= 0 && board.goal >= 0 && board.start !== board.goal);
    for (const algorithm of algorithms) {
      const result = solve(board, algorithm);
      const { path, visited } = result;
      assert.equal(path[0], board.start);
      assert.equal(path.at(-1), board.goal);
      assert.equal(visited.at(-1), board.goal);
      assert.equal(new Set(visited).size, visited.length);
      assert.ok(visited.every((i) => i >= 0 && i < size && board.cells[i] !== "wall"));
      assert.ok(
        path.every((p, i) => visited.includes(p) && (!i || distance(p, path[i - 1]) === 1)),
      );
      assert.equal(
        result.energy,
        path.slice(1).reduce((sum, i) => sum + energy(board.cells[i]), 0),
      );
    }
  });
});

test("Dune Pass trades steps for energy", () => {
  const board = loadLevel(1);
  const summary = algorithms.map((a) => {
    const r = solve(board, a);
    return [r.path.length - 1, r.energy];
  });
  assert.deepEqual(summary, [
    [16, 16],
    [10, 25],
    [16, 16],
  ]);
});

test("Adjacent array indices across a row boundary are never neighbours", () => {
  const cells = Array(size).fill("wall");
  cells[cols - 1] = cells[cols] = "floor";
  for (const a of algorithms) {
    const r = solve({ cells, start: cols - 1, goal: cols }, a);
    assert.deepEqual(r.visited, [cols - 1]);
    assert.deepEqual(r.path, []);
    assert.equal(r.energy, Infinity);
  }
});

test("A* and Dijkstra agree on minimum energy across varied edits", () => {
  let seed = 17;
  function sample() {
    seed = (seed * 16807) % 2147483647;
    return seed / 2147483647;
  }
  for (let trial = 0; trial < 60; trial++) {
    const cells = Array.from({ length: size }, () =>
      sample() < 0.24 ? "wall" : sample() < 0.38 ? "sand" : "floor",
    );
    const start = trial,
      goal = size - 1 - trial;
    cells[start] = cells[goal] = "floor";
    const board = { cells, start, goal };
    const dijkstra = solve(board, "Dijkstra"),
      astar = solve(board, "A*"),
      bfs = solve(board, "BFS");
    assert.equal(astar.energy, dijkstra.energy);
    assert.ok(bfs.path.length <= astar.path.length && bfs.energy >= astar.energy);
    assert.equal(Boolean(bfs.path.length), Boolean(astar.path.length));
  }
});
