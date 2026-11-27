export const INK = '#231923';
export const CREAM = '#ffedc5';
export const GOLD = '#ffc878';

export function shape(ctx, points, color, edge, width = 2) {
  ctx.beginPath();
  ctx.moveTo(points[0][0], points[0][1]);
  for (const [x, y] of points.slice(1)) ctx.lineTo(x, y);
  ctx.closePath();
  ctx.fillStyle = color;
  ctx.fill();
  if (edge) { ctx.strokeStyle = edge; ctx.lineWidth = width; ctx.stroke(); }
}

export function oval(ctx, x, y, rx, ry, color, edge, width = 2, turn = 0) {
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, turn, 0, Math.PI * 2);
  ctx.fillStyle = color;
  ctx.fill();
  if (edge) { ctx.strokeStyle = edge; ctx.lineWidth = width; ctx.stroke(); }
}

export function tile(ctx, x, y, w, h, r, color, edge, width = 2) {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
  ctx.fillStyle = color;
  ctx.fill();
  if (edge) { ctx.strokeStyle = edge; ctx.lineWidth = width; ctx.stroke(); }
}

export function line(ctx, points, color, width = 2) {
  ctx.beginPath();
  ctx.moveTo(points[0][0], points[0][1]);
  for (const [x, y] of points.slice(1)) ctx.lineTo(x, y);
  ctx.strokeStyle = color;
  ctx.lineWidth = width;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.stroke();
}

export function caption(ctx, text, x, y, size, color = CREAM, align = 'center', font = 'system-ui') {
  ctx.font = `800 ${size}px ${font}`;
  ctx.textAlign = align;
  ctx.textBaseline = 'middle';
  ctx.fillStyle = color;
  ctx.fillText(text, x, y);
}

export function sign(ctx, text, x, y, size, { fill = '#261e2b', edge = '#c29269', color = CREAM, min = 0 } = {}) {
  ctx.font = `800 ${size}px system-ui`;
  const width = Math.max(min, Math.ceil(ctx.measureText(text).width) + size * 1.06);
  const height = size * 1.48;
  tile(ctx, x - width / 2, y - height / 2, width, height, 4, fill, edge, 1.6);
  caption(ctx, text, x, y, size, color);
}

export function sequence(seed) {
  let state = seed >>> 0;
  return () => {
    state = (Math.imul(state, 1664525) + 1013904223) >>> 0;
    return state / 4294967296;
  };
}
