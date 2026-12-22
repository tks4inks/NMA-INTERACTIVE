import { seeded } from "../../engine/random";
import { normal } from "../../report/sims";
import { mean } from "./c01.sim";

/** A light, and juice ten steps later. Learns what to expect at each step, and returns the surprises of the last trial. */
export const LIGHT = 5;
export const JUICE = 15;
export function surprises(trials: number, last = 1, rate = 0.2) {
  const V = new Float64Array(22);
  let out: number[] = [];
  for (let k = 0; k <= trials; k++) {
    const juice = k === trials ? last : 1;
    out = Array.from({ length: 21 }, (_, t) => {
      const miss = (t === JUICE ? juice : 0) + (t < JUICE ? V[t + 1]! : 0) - V[t]!;
      if (t >= LIGHT && t <= JUICE && k < trials) V[t]! += rate * miss;
      return miss;
    });
  }
  return out;
}

/** Four slot machines. Agents try them, learn what each pays, and now and then pick one at random. */
const SHAKY = 0.6;
export const pays = [2, 2.4, 3, 2.2];
export function play(explore: number, rate: number, agents = 300, plays = 200) {
  const r = seeded(141);
  const total = Array.from({ length: plays }, () => 0);
  let best = 0;
  for (let a = 0; a < agents; a++) {
    const q = [0, 0, 0, 0];
    for (let t = 0; t < plays; t++) {
      const pick = r() < explore ? Math.floor(4 * r()) : q.indexOf(Math.max(...q));
      const got = pays[pick]! + SHAKY * normal(r);
      q[pick]! += rate * (got - q[pick]!);
      total[t]! += pays[pick]! / agents;
    }
    best += Number(q.indexOf(Math.max(...q)) === 2) / agents;
  }
  return { curve: total, mean: mean(total), best };
}

/** Two small mazes. "#" is a wall, S the start and G the goal. In the second one, a gap can open in the wall. */
export const maze = ["......G", ".####..", "....#..", "S...#.."];
export const longWay = ["......G", ".######", ".......", "...S..."];
export const GAP = [6, 1] as const;
type Cell = readonly [number, number];
const moves = [[0, -1], [1, 0], [0, 1], [-1, 0]] as const;
/** Q-learning in a grid, with `dreams` replayed steps from memory after each real one. */
export function explorer({ rows, later = 0.9, dreams = 0, runs, seed = 142, opens = -1, gap, rate = 0.5, explore = 0.1, most = 1500 }: { rows: readonly string[]; later?: number; dreams?: number; runs: number; seed?: number; opens?: number; gap?: Cell; rate?: number; explore?: number; most?: number }) {
  const r = seeded(seed);
  const [H, W] = [rows.length, rows[0]!.length];
  const Q = Array.from({ length: H * W }, () => [0, 0, 0, 0]);
  const find = (c: string): Cell => { const y = rows.findIndex((row) => row.includes(c)); return [rows[y]!.indexOf(c), y]; };
  const [start, goal] = [find("S"), find("G")];
  let open = false;
  const wall = (x: number, y: number) => x < 0 || y < 0 || x >= W || y >= H || (rows[y]![x] === "#" && !(open && gap && gap[0] === x && gap[1] === y));
  const at = (c: Cell) => c[1] * W + c[0];
  const step = (c: Cell, m: number): Cell => { const [x, y] = [c[0] + moves[m]![0], c[1] + moves[m]![1]]; return wall(x, y) ? c : [x, y]; };
  const best = (s: number) => { const top = Math.max(...Q[s]!); const all = [0, 1, 2, 3].filter((m) => Q[s]![m] === top); return all[Math.floor(r() * all.length)]!; };
  const memory = new Map<number, readonly [number, number, number, number]>();
  const learn = (s: number, m: number, next: number, reward: number) => { Q[s]![m]! += rate * (reward + (reward ? 0 : later * Math.max(...Q[next]!)) - Q[s]![m]!); };
  const real = (c: Cell, m: number) => {
    const n = step(c, m);
    const reward = n[0] === goal[0] && n[1] === goal[1] ? 1 : 0;
    learn(at(c), m, at(n), reward);
    memory.set(at(c) * 4 + m, [at(c), m, at(n), reward]);
    if (dreams) { const known = [...memory.values()]; for (let i = 0; i < dreams; i++) learn(...known[Math.floor(r() * known.length)]!); }
    return n;
  };
  const lengths: number[] = [];
  for (let k = 0; k < runs; k++) {
    if (k === opens && gap) { open = true; for (const [m, [dx, dy]] of moves.entries()) { const c: Cell = [gap[0] - dx, gap[1] - dy]; if (!wall(c[0], c[1])) real(c, m); for (const [m2] of moves.entries()) real(gap, m2); } }
    let c = start;
    let n = 0;
    while (at(c) !== at(goal) && n < most) { c = real(c, r() < explore ? Math.floor(4 * r()) : best(at(c))); n++; }
    lengths.push(n);
  }
  return { value: Q.map((q) => Math.max(...q)), lengths, W, H, start, goal };
}
/** Average steps to the goal in each run, over several agents. */
export function average(options: Parameters<typeof explorer>[0], agents = 30) {
  const all = Array.from({ length: agents }, (_, i) => explorer({ ...options, seed: 200 + i }).lengths);
  return all[0]!.map((_, k) => mean(all.map((l) => l[k]!)));
}

/** Two sides, of which one pays more often. They swap halfway. Returns how often the agents chose the better side at each trial, and their juice. */
export const OFTEN = 0.8;
export function twoSides(rate: number, explore: number, trials: number, agents = 400, seed = 143) {
  const r = seeded(seed);
  const good = Array.from({ length: trials }, () => 0);
  let juice = 0;
  for (let a = 0; a < agents; a++) {
    const q = [0, 0];
    for (let t = 0; t < trials; t++) {
      const best = t < trials / 2 ? 1 : 0;
      const side = r() < explore || q[0] === q[1] ? Number(r() < 0.5) : Number(q[1]! > q[0]!);
      const got = Number(r() < (side === best ? OFTEN : 1 - OFTEN));
      q[side]! += rate * (got - q[side]!);
      good[t]! += Number(side === best) / agents;
      juice += got / agents;
    }
  }
  return { good, juice };
}
