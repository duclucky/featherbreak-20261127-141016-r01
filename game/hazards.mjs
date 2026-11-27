import { distance } from './collision.mjs';
import { knives, ovens } from './level.mjs';

export const threat = run => Math.min(1, run.count * .18 + run.elapsed / 105);
export const SWEEP = 1.48;

export function hazardPhase(hazard, run, type) {
  if (run.elapsed < 1.6) return { state: 'quiet', progress: 0 };
  const pressure = threat(run);
  const cycle = hazard.cycle;
  const jitter = (run.seed % 17) / 55;
  const age = (run.elapsed + hazard.offset + jitter + pressure * .65 * Math.sin(run.elapsed * .24)) % cycle;
  const warning = type === 'heat' ? 1.24 : 1.08;
  const active = type === 'heat' ? .9 : .42;
  const begins = 1.85 - pressure * 1.05;
  if (age < begins) return { state: 'quiet', progress: 0 };
  if (age < begins + warning) return { state: 'warn', progress: (age - begins) / warning };
  if (age < begins + warning + active) return { state: 'strike', progress: (age - begins - warning) / active };
  return { state: 'cool', progress: (age - begins - warning - active) / (cycle - begins - warning - active) };
}

export function dangerAt(point, run) {
  for (const oven of ovens) {
    if (hazardPhase(oven, run, 'heat').state === 'strike' &&
        Math.hypot(point.x - oven.x, point.y - oven.vent) < oven.radius + 7) return 'heat';
  }
  for (const knife of knives) {
    const phase = hazardPhase(knife, run, 'knife');
    if (phase.state !== 'strike' || distance(point, knife) > knife.radius + 8) continue;
    const tip = knife.angle - SWEEP + SWEEP * 2 * phase.progress;
    const angle = Math.atan2(point.y - knife.y, point.x - knife.x) - tip;
    if (distance(point, knife) < 16 || Math.abs(Math.atan2(Math.sin(angle), Math.cos(angle))) < .34) return 'knife';
  }
  return '';
}
