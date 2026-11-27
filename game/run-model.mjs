import { clamp, distance, moveBody, pursuitWaypoint, unit } from './collision.mjs';
import { dangerAt, threat } from './hazards.mjs';
import { bounds, farmerStart, gate, LIMIT, seals, start } from './level.mjs';

export const SCURRY_COOLDOWN = 2.7;
const SCURRY_TIME = .23;
const TURKEY_RADIUS = 12;

export function freshRun(seed = 24, mode = 'title') {
  return {
    mode, seed, elapsed: 0, remaining: LIMIT, score: 0, lives: 3, collected: 0, count: 0,
    turkey: { ...start, vx: 0, vy: 0, face: 1 },
    farmer: { ...farmerStart, vx: 0, vy: 0, face: -1 },
    cooldown: 0, burst: 0, burstX: 0, burstY: 0, immunity: 0,
    route: farmerStart, routeIn: 0, locked: false, event: '', eventId: 0, ending: '',
  };
}

export function command(run, action) {
  if (action === 'start') return freshRun(run.seed, 'playing');
  if (action === 'restart') return freshRun(run.seed, 'playing');
  if (action === 'pause' && run.mode === 'playing') return { ...run, mode: 'paused' };
  if (action === 'pause' && run.mode === 'paused') return { ...run, mode: 'playing' };
  if (action === 'title') return freshRun(run.seed);
  return run;
}

function mark(run, name) {
  run.event = name;
  run.eventId++;
}

function steer(turkey, input) {
  if (input.x || input.y) return unit(input.x || 0, input.y || 0);
  if (input.target && distance(turkey, input.target) > 5) {
    return unit(input.target.x - turkey.x, input.target.y - turkey.y);
  }
  return { x: 0, y: 0 };
}

function moveTurkey(run, input, dt) {
  const old = run.turkey;
  const direction = steer(old, input);
  if (input.dash && run.cooldown === 0) {
    const dash = (direction.x || direction.y) ? direction : { x: old.face, y: 0 };
    run.burstX = dash.x;
    run.burstY = dash.y;
    run.burst = SCURRY_TIME;
    run.cooldown = SCURRY_COOLDOWN;
    mark(run, 'dash');
  }
  const vx = run.burst ? run.burstX * 455 : direction.x * 209;
  const vy = run.burst ? run.burstY * 455 : direction.y * 209;
  const p = moveBody(old, vx * dt, vy * dt, TURKEY_RADIUS);
  run.turkey = { ...p, vx: (p.x - old.x) / dt, vy: (p.y - old.y) / dt, face: Math.abs(vx) > 6 ? Math.sign(vx) : old.face };
}

function moveFarmer(run, dt) {
  const old = run.farmer;
  if (run.elapsed < .65) return;
  run.routeIn -= dt;
  if (run.routeIn <= 0 || distance(old, run.route) < 8) {
    const p = run.turkey;
    const pressure = threat(run);
    const predict = { x: clamp(p.x + p.vx * pressure * .36, bounds.left + 12, bounds.right - 12),
      y: clamp(p.y + p.vy * pressure * .36, bounds.top + 12, bounds.bottom - 12) };
    // Avoid predicting a target through a piece of furniture.
    const target = moveBody(p, predict.x - p.x, predict.y - p.y, TURKEY_RADIUS);
    run.route = pursuitWaypoint(old, target);
    run.routeIn = .15;
  }
  const direction = unit(run.route.x - old.x, run.route.y - old.y);
  const speed = (119 + 84 * threat(run)) * (run.immunity > .78 ? .62 : 1);
  const velocity = Math.min(speed * dt, distance(old, run.route));
  const p = moveBody(old, direction.x * velocity, direction.y * velocity, 12);
  run.farmer = { ...p, vx: (p.x - old.x) / dt, vy: (p.y - old.y) / dt,
    face: Math.abs(direction.x) > .1 ? Math.sign(direction.x) : old.face };
}

function resolveHit(run) {
  if (run.immunity || run.burst || run.elapsed < 1.65) return;
  const t = run.turkey;
  const hit = distance(t, run.farmer) < 34 ? 'farmer' : dangerAt(t, run);
  if (!hit) return;
  run.lives--;
  run.immunity = 1.48;
  if (run.lives === 0) {
    run.mode = 'caught';
    run.ending = hit;
  } else if (hit === 'farmer') {
    const away = unit(t.x - run.farmer.x, t.y - run.farmer.y);
    run.turkey = { ...t, ...moveBody(t, away.x * 36, away.y * 36, TURKEY_RADIUS) };
  }
  mark(run, hit);
}

function resolveObjective(run) {
  for (const [i, seal] of seals.entries()) {
    const bit = 1 << i;
    if (!(run.collected & bit) && distance(run.turkey, seal) <= 29) {
      run.collected |= bit;
      run.count++;
      run.score += 300;
      mark(run, 'seal');
    }
  }
  if (distance(run.turkey, gate) < 33) {
    if (run.count === seals.length) {
      run.mode = 'escaped';
      run.ending = 'gate';
      run.score += 100 * run.lives + Math.floor(run.remaining * 10);
      mark(run, 'escape');
    } else if (!run.locked) {
      run.locked = true;
      mark(run, 'locked');
    }
  } else run.locked = false;
}

export function step(previous, input, dt) {
  if (previous.mode !== 'playing' || !(dt > 0)) return previous;
  dt = Math.min(dt, 1 / 30);
  const elapsed = Math.min(LIMIT, previous.elapsed + dt);
  const run = { ...previous, elapsed, remaining: LIMIT - elapsed,
    cooldown: Math.max(0, previous.cooldown - dt),
    burst: Math.max(0, previous.burst - dt), immunity: Math.max(0, previous.immunity - dt) };
  if (!run.remaining) {
    run.mode = 'caught';
    run.ending = 'bell';
    mark(run, 'bell');
    return run;
  }
  moveTurkey(run, input, dt);
  moveFarmer(run, dt);
  resolveHit(run);
  if (run.mode === 'playing') resolveObjective(run);
  return run;
}
