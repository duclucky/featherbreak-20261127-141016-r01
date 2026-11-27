import { bounds, furniture } from './level.mjs';

export const clamp = (n, a, b) => Math.max(a, Math.min(b, n));
export const distance = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
export const unit = (x, y) => {
  const length = Math.hypot(x, y);
  return length > 1e-6 ? { x: x / length, y: y / length } : { x: 0, y: 0 };
};

export function moveBody(body, dx, dy, radius) {
  let x = clamp(body.x + dx, bounds.left + radius, bounds.right - radius);
  let y = clamp(body.y + dy, bounds.top + radius, bounds.bottom - radius);
  for (const f of furniture) {
    if (body.y > f.y - radius && body.y < f.y + f.h + radius) {
      if (dx > 0 && body.x <= f.x - radius) x = Math.min(x, f.x - radius);
      if (dx < 0 && body.x >= f.x + f.w + radius) x = Math.max(x, f.x + f.w + radius);
    }
  }
  for (const f of furniture) {
    if (x > f.x - radius && x < f.x + f.w + radius) {
      if (dy > 0 && body.y <= f.y - radius) y = Math.min(y, f.y - radius);
      if (dy < 0 && body.y >= f.y + f.h + radius) y = Math.max(y, f.y + f.h + radius);
    }
  }
  return { x, y };
}

function crossesBlock(a, b, box, pad) {
  let enter = 0, exit = 1;
  const axes = [[a.x, b.x, box.x - pad, box.x + box.w + pad],
    [a.y, b.y, box.y - pad, box.y + box.h + pad]];
  for (const [from, to, lo, hi] of axes) {
    const d = to - from;
    if (Math.abs(d) < 1e-6) {
      if (from <= lo || from >= hi) return false;
    } else {
      const t0 = (lo - from) / d, t1 = (hi - from) / d;
      enter = Math.max(enter, Math.min(t0, t1));
      exit = Math.min(exit, Math.max(t0, t1));
      if (exit <= enter) return false;
    }
  }
  return true;
}

const clear = (a, b) => !furniture.some(box => crossesBlock(a, b, box, 12));
const corners = furniture.flatMap(f => [[-16, -16], [f.w + 16, -16], [-16, f.h + 16], [f.w + 16, f.h + 16]]
  .map(([x, y]) => ({ x: f.x + x, y: f.y + y })))
  .filter(p => p.x > bounds.left + 12 && p.x < bounds.right - 12 && p.y > bounds.top + 12 && p.y < bounds.bottom - 12);
const links = corners.map(a => corners.map(b => a !== b && clear(a, b) ? distance(a, b) : Infinity));

export function pursuitWaypoint(from, goal) {
  if (clear(from, goal)) return goal;
  const cost = corners.map(p => clear(from, p) ? distance(from, p) : Infinity);
  const first = corners.map((_, i) => i);
  const done = new Set();
  let best = Infinity, waypoint = goal;
  for (;;) {
    let i = -1;
    for (let j = 0; j < cost.length; j++) {
      if (!done.has(j) && cost[j] < best && (i < 0 || cost[j] < cost[i])) i = j;
    }
    if (i < 0) return waypoint;
    done.add(i);
    if (clear(corners[i], goal)) {
      const total = cost[i] + distance(corners[i], goal);
      if (total < best) {
        best = total;
        waypoint = corners[first[i]];
      }
    }
    for (let j = 0; j < cost.length; j++) {
      const next = cost[i] + links[i][j];
      if (next < cost[j]) {
        cost[j] = next;
        first[j] = first[i];
      }
    }
  }
}
