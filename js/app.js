import { COLS, generateMaze, GOAL, makeEmptyGrid, ROWS, solvePath, START } from './pathfind.js';
import { drawBars, drawGrid } from './render.js';
import { makeArray, recordSort } from './sorting.js';

const PATH_ALGOS = [['astar','A* Search'],['dijkstra','Dijkstra'],['greedy','Greedy Best-First'],['bfs','BFS']];
const SORT_ALGOS = [['quick','Quicksort'],['merge','Mergesort'],['heap','Heapsort'],['shell','Shellsort']];

let mode = 'path';
let grid = makeEmptyGrid();
let baseArr = makeArray(48);
let raf = null;

const cA = document.getElementById('canvasA');
const cB = document.getElementById('canvasB');
const selA = document.getElementById('algoA');
const selB = document.getElementById('algoB');
const winnerBar = document.getElementById('winnerBar');

function populateSelects() {
  const list = mode === 'path' ? PATH_ALGOS : SORT_ALGOS;
  selA.innerHTML = list.map(([v, l]) => `<option value="${v}">${l}</option>`).join('');
  selB.innerHTML = list.map(([v, l]) => `<option value="${v}">${l}</option>`).join('');
  selA.selectedIndex = 0; selB.selectedIndex = 1;
  syncLabels();
}

function syncLabels() {
  document.getElementById('labelA').textContent = selA.options[selA.selectedIndex].text.toUpperCase();
  document.getElementById('labelB').textContent = selB.options[selB.selectedIndex].text.toUpperCase();
  document.getElementById('genBtn').textContent = mode === 'path' ? 'NEW MAZE' : 'SHUFFLE';
}

function drawIdle() {
  cancelAnimationFrame(raf);
  if (mode === 'path') {
    drawGrid(cA, grid, [], [], '#FF5500');
    drawGrid(cB, grid, [], [], '#0057FF');
    document.getElementById('statA').textContent = 'STEPS 0 · PATH 0 · MEM 0';
    document.getElementById('statB').textContent = 'STEPS 0 · PATH 0 · MEM 0';
  } else {
    drawBars(cA, { arr: baseArr, hi: -1, lo: -1 }, '#FF5500');
    drawBars(cB, { arr: baseArr, hi: -1, lo: -1 }, '#0057FF');
    document.getElementById('statA').textContent = 'COMPS 0 · WRITES 0';
    document.getElementById('statB').textContent = 'COMPS 0 · WRITES 0';
  }
}

function race() {
  cancelAnimationFrame(raf);
  const spd = Number(document.getElementById('speed').value);
  if (mode === 'path') {
    const rA = solvePath(grid, selA.value);
    const rB = solvePath(grid, selB.value);
    let step = 0;
    const tick = () => {
      step += spd;
      const vA = rA.visitedOrder.slice(0, step);
      const vB = rB.visitedOrder.slice(0, step);
      const pA = step >= rA.visitedOrder.length ? rA.path : [];
      const pB = step >= rB.visitedOrder.length ? rB.path : [];
      drawGrid(cA, grid, vA, pA, '#FF5500');
      drawGrid(cB, grid, vB, pB, '#0057FF');
      document.getElementById('statA').textContent = `STEPS ${vA.length} · PATH ${pA.length} · MEM ${rA.maxMem}`;
      document.getElementById('statB').textContent = `STEPS ${vB.length} · PATH ${pB.length} · MEM ${rB.maxMem}`;
      if (step < Math.max(rA.visitedOrder.length, rB.visitedOrder.length)) raf = requestAnimationFrame(tick);
      else {
        const w = rA.steps <= rB.steps ? `${selA.options[selA.selectedIndex].text} WINS (${rA.steps} vs ${rB.steps} steps)` : `${selB.options[selB.selectedIndex].text} WINS (${rB.steps} vs ${rA.steps} steps)`;
        winnerBar.textContent = `RACE COMPLETE — ${w.toUpperCase()}`;
      }
    };
    raf = requestAnimationFrame(tick);
  } else {
    const rA = recordSort(baseArr, selA.value);
    const rB = recordSort(baseArr, selB.value);
    let idx = 0;
    const tick = () => {
      idx += Math.max(1, Math.round(spd * 0.8));
      const fA = rA.frames[Math.min(idx, rA.frames.length - 1)];
      const fB = rB.frames[Math.min(idx, rB.frames.length - 1)];
      drawBars(cA, fA, '#FF5500');
      drawBars(cB, fB, '#0057FF');
      document.getElementById('statA').textContent = `COMPS ${fA.comps} · WRITES ${fA.swaps}`;
      document.getElementById('statB').textContent = `COMPS ${fB.comps} · WRITES ${fB.swaps}`;
      if (idx < Math.max(rA.frames.length, rB.frames.length)) raf = requestAnimationFrame(tick);
      else {
        const w = rA.frames.length <= rB.frames.length ? selA.options[selA.selectedIndex].text : selB.options[selB.selectedIndex].text;
        winnerBar.textContent = `DUEL COMPLETE — ${w.toUpperCase()} FINISHED FIRST (${rA.frames.length} vs ${rB.frames.length} ops)`;
      }
    };
    raf = requestAnimationFrame(tick);
  }
}

[cA, cB].forEach((c) => {
  c.addEventListener('contextmenu', (e) => e.preventDefault());
  const paint = (e) => {
    if (mode !== 'path' || (!e.buttons && e.type !== 'pointerdown')) return;
    const r = c.getBoundingClientRect();
    const x = Math.floor(((e.clientX - r.left) / r.width) * COLS);
    const y = Math.floor(((e.clientY - r.top) / r.height) * ROWS);
    if (x < 0 || x >= COLS || y < 0 || y >= ROWS) return;
    if ((x === START[0] && y === START[1]) || (x === GOAL[0] && y === GOAL[1])) return;
    grid[y][x] = e.buttons === 2 ? 0 : 1;
    drawIdle();
  };
  c.addEventListener('pointerdown', paint);
  c.addEventListener('pointermove', paint);
});

document.getElementById('modePath').onclick = () => {
  mode = 'path';
  document.getElementById('modePath').classList.add('active');
  document.getElementById('modeSort').classList.remove('active');
  populateSelects(); drawIdle();
};
document.getElementById('modeSort').onclick = () => {
  mode = 'sort';
  document.getElementById('modeSort').classList.add('active');
  document.getElementById('modePath').classList.remove('active');
  populateSelects(); drawIdle();
};
selA.onchange = syncLabels; selB.onchange = syncLabels;
document.getElementById('genBtn').onclick = () => {
  if (mode === 'path') generateMaze(grid); else baseArr = makeArray(48);
  winnerBar.textContent = 'READY — PRESS RACE TO COMPARE ALGORITHMS';
  drawIdle();
};
document.getElementById('clearBtn').onclick = () => {
  grid = makeEmptyGrid(); baseArr = makeArray(48);
  drawIdle();
};
document.getElementById('runBtn').onclick = race;

generateMaze(grid);
populateSelects();
drawIdle();
setTimeout(race, 350);
