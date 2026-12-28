// Every edge is one orthogonal move. Energy is charged on entry, never at spawn.
export const cols = 13,
  rows = 8,
  size = cols * rows;
export const algorithms = ["A*", "BFS", "Dijkstra"] as const;
export type Algorithm = (typeof algorithms)[number];
export type Terrain = "floor" | "wall" | "sand";
export type Board = { cells: Terrain[]; start: number; goal: number };
export const levels = [
  {
    name: "Sky Meadow",
    map: [
      "....#........",
      ".##.#..###.G.",
      ".......#.....",
      "..###....##..",
      "....#..#.....",
      ".S..#..#.###.",
      ".......#.....",
      "..##.........",
    ],
  },
  {
    name: "Dune Pass",
    map: [
      ".............",
      ".##.#####.##.",
      "....#...#....",
      ".S..~~~~~..G.",
      "....#...#....",
      ".##.##.##.##.",
      "...~..~..~...",
      ".............",
    ],
  },
  {
    name: "Echo Cavern",
    map: [
      ".S.#......#..",
      ".#.###.##.#..",
      ".#...#.~#.#.G",
      ".###.#.##.#..",
      "..~#.~.#..##.",
      "##.#####.~~~.",
      "...~...#.#.#.",
      ".#####...#...",
    ],
  },
];
export function loadLevel(level: number): Board {
  const map = levels[level].map.join("");
  return {
    cells: Array.from(map, (c) => (c === "#" ? "wall" : c === "~" ? "sand" : "floor")),
    start: map.indexOf("S"),
    goal: map.indexOf("G"),
  };
}
export function energy(cell: Terrain) {
  return cell === "sand" ? 4 : 1;
}
export function distance(a: number, b: number) {
  return Math.abs((a % cols) - (b % cols)) + Math.abs(Math.floor(a / cols) - Math.floor(b / cols));
}

export function solve({ cells, start, goal }: Board, algorithm: Algorithm) {
  const visited: number[] = [],
    path: number[] = [];
  const cost = Array<number>(size).fill(Infinity);
  const parent = Array<number>(size).fill(-1);
  const closed = new Set<number>();
  const frontier = new Set([start]);
  cost[start] = 0;
  // BFS uses insertion order. For this small grid a linear minimum keeps
  // tie breaks stable and avoids storing duplicate frontier entries.
  const priority = (i: number) => cost[i] + (algorithm === "A*" ? distance(i, goal) : 0);
  while (frontier.size) {
    let current = frontier.values().next().value!;
    if (algorithm !== "BFS") {
      for (const i of frontier) {
        if (
          priority(i) < priority(current) ||
          (algorithm === "A*" && priority(i) === priority(current) && cost[i] > cost[current])
        )
          current = i;
      }
    }
    frontier.delete(current);
    closed.add(current);
    visited.push(current);
    if (current === goal) {
      for (let i = goal; i !== -1; i = parent[i]) path.push(i);
      path.reverse();
      break;
    }
    for (const next of [current + 1, current - cols, current + cols, current - 1]) {
      if (
        next < 0 ||
        next >= size ||
        distance(current, next) !== 1 ||
        cells[next] === "wall" ||
        closed.has(next)
      )
        continue;
      if (algorithm === "BFS" && frontier.has(next)) continue;
      const candidate = cost[current] + energy(cells[next]);
      if (candidate >= cost[next]) continue;
      parent[next] = current;
      cost[next] = candidate;
      frontier.add(next);
    }
  }
  return { algorithm, visited, path, energy: cost[goal] };
}
