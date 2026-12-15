import { COLS, GOAL, ROWS, START } from './pathfind.js';

export function drawGrid(canvas, grid, visited, path, color) {
  const ctx = canvas.getContext('2d');
  const w = canvas.width, h = canvas.height;
  const cw = w / COLS, ch = h / ROWS;
  ctx.clearRect(0, 0, w, h);

  for (let y = 0; y < ROWS; y++) {
    for (let x = 0; x < COLS; x++) {
      ctx.fillStyle = grid[y][x] === 1 ? '#1B1B1D' : '#FAF9F6';
      ctx.fillRect(x * cw, y * ch, cw, ch);
      ctx.strokeStyle = '#ECEAE2'; ctx.strokeRect(x * cw, y * ch, cw, ch);
    }
  }

  ctx.fillStyle = color + '35';
  for (const [x, y] of visited) ctx.fillRect(x * cw + 1, y * ch + 1, cw - 2, ch - 2);

  if (path.length > 1) {
    ctx.strokeStyle = color; ctx.lineWidth = 4; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    ctx.beginPath();
    path.forEach(([x, y], i) => {
      const px = x * cw + cw / 2, py = y * ch + ch / 2;
      if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
    });
    ctx.stroke();
  }

  ctx.fillStyle = '#15803D';
  ctx.fillRect(START[0] * cw + 2, START[1] * ch + 2, cw - 4, ch - 4);
  ctx.fillStyle = '#DC2626';
  ctx.fillRect(GOAL[0] * cw + 2, GOAL[1] * ch + 2, cw - 4, ch - 4);
}

export function drawBars(canvas, frame, color) {
  const ctx = canvas.getContext('2d');
  const w = canvas.width, h = canvas.height;
  ctx.clearRect(0, 0, w, h);
  const arr = frame.arr;
  const bw = (w - 16) / arr.length;
  arr.forEach((v, i) => {
    const bh = (v / 105) * (h - 24);
    ctx.fillStyle = i === frame.hi ? '#1B1B1D' : i === frame.lo ? '#DC2626' : color;
    ctx.fillRect(8 + i * bw, h - 10 - bh, Math.max(2, bw - 2), bh);
  });
}
