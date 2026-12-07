/** Small seeded PRNG (mulberry32) so a scenario's numbers can be reproduced from its seed. */
export interface Rng {
  next(): number; // [0,1)
  int(min: number, max: number): number; // inclusive
  step(min: number, max: number, step: number): number; // multiple of step in [min,max]
  pick<T>(arr: readonly T[]): T;
  shuffle<T>(arr: readonly T[]): T[];
  seed: number;
}

export function makeRng(seed: number = Math.floor(Math.random() * 2 ** 31)): Rng {
  let a = seed >>> 0;
  const next = () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  const int = (min: number, max: number) => min + Math.floor(next() * (max - min + 1));
  return {
    seed,
    next,
    int,
    step(min, max, step) {
      const lo = Math.ceil(min / step);
      const hi = Math.floor(max / step);
      return int(lo, hi) * step;
    },
    pick(arr) {
      return arr[Math.floor(next() * arr.length)];
    },
    shuffle(arr) {
      const out = [...arr];
      for (let i = out.length - 1; i > 0; i--) {
        const j = Math.floor(next() * (i + 1));
        [out[i], out[j]] = [out[j], out[i]];
      }
      return out;
    },
  };
}

export function newSeed(): number {
  return Math.floor(Math.random() * 2 ** 31);
}

export function uid(): string {
  return Math.random().toString(36).slice(2, 10) + Date.now().toString(36).slice(-4);
}
