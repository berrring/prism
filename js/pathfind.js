export const COLS = 26;
export const ROWS = 18;
export const START = [2, 8];
export const GOAL = [23, 8];

export function makeEmptyGrid() {
  return Array.from({ length: ROWS }, () => new Uint8Array(COLS));
}

export function generateMaze(grid) {
  for (let y = 0; y < ROWS; y++) for (let x = 0; x < COLS; x++) grid[y][x] = 0;
  for (let y = 0; y < ROWS; y++) {
    for (let x = 0; x < COLS; x++) {
      if ((x === START[0] && y === START[1]) || (x === GOAL[0] && y === GOAL[1])) continue;
      if (Math.random() < 0.27) grid[y][x] = 1;
    }
  }
  // Carve guaranteed S-corridor
  let cx = START[0], cy = START[1];
  while (cx < GOAL[0]) {
    grid[cy][cx] = 0;
    if (cx % 5 === 0 && cy > 2 && cx < 14) { cy--; grid[cy][cx] = 0; }
    else if (cx % 5 === 0 && cy < GOAL[1]) { cy++; grid[cy][cx] = 0; }
    else cx++;
  }
  while (cy !== GOAL[1]) { cy += cy < GOAL[1] ? 1 : -1; grid[cy][cx] = 0; }
}

const key = (x, y) => `${x},${y}`;
const manhattan = (x, y) => Math.abs(GOAL[0] - x) + Math.abs(GOAL[1] - y);

export function solvePath(grid, algo) {
  const open = [{ x: START[0], y: START[1], g: 0, f: manhattan(START[0], START[1]) }];
  const came = new Map();
  const gScore = new Map([[key(START[0], START[1]), 0]]);
  const closed = new Set();
  const visitedOrder = [];
  let maxFrontier = 1;

  while (open.length) {
    maxFrontier = Math.max(maxFrontier, open.length);
    if (algo === 'astar') open.sort((a, b) => a.f - b.f);
    else if (algo === 'greedy') open.sort((a, b) => manhattan(a.x, a.y) - manhattan(b.x, b.y));
    else if (algo === 'dijkstra') open.sort((a, b) => a.g - b.g);

    const cur = open.shift();
    const ck = key(cur.x, cur.y);
    if (closed.has(ck)) continue;
    closed.add(ck);
    visitedOrder.push([cur.x, cur.y]);

    if (cur.x === GOAL[0] && cur.y === GOAL[1]) break;

    for (const [dx, dy] of [[1,0],[-1,0],[0,1],[0,-1]]) {
      const nx = cur.x + dx, ny = cur.y + dy;
      if (nx < 0 || nx >= COLS || ny < 0 || ny >= ROWS || grid[ny][nx] === 1) continue;
      const nk = key(nx, ny);
      if (closed.has(nk)) continue;
      const ng = cur.g + 1;
      if (algo === 'bfs' || !gScore.has(nk) || ng < gScore.get(nk)) {
        gScore.set(nk, ng);
        came.set(nk, cur);
        open.push({ x: nx, y: ny, g: ng, f: ng + manhattan(nx, ny) });
      }
    }
  }

  const path = [];
  let pKey = key(GOAL[0], GOAL[1]);
  if (came.has(pKey)) {
    let cur = { x: GOAL[0], y: GOAL[1] };
    while (cur) {
      path.push([cur.x, cur.y]);
      cur = came.get(key(cur.x, cur.y));
    }
    path.reverse();
  }

  return { visitedOrder, path, steps: visitedOrder.length, pathLen: path.length, maxMem: maxFrontier };
}
