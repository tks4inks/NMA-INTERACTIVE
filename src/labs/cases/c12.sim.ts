export const bell = (x: number, middle: number, spread: number) => Math.exp(-((x - middle) ** 2) / (2 * spread ** 2)) / (spread * Math.sqrt(2 * Math.PI));

/** A hundred imagined days. The fish are on the left on `left` of them. A friend fishes on the left, and bites on 70% of days there and on 20% elsewhere. */
export function days(left: number) {
  return Array.from({ length: 100 }, (_, i) => { const fishLeft = i < left; const place = fishLeft ? i : i - left; const of = fishLeft ? left : 100 - left; return { fishLeft, caught: place < Math.round(of * (fishLeft ? 0.7 : 0.2)) }; });
}
export const kept = (left: number, seen: number) => days(left).filter((d) => !seen || d.caught === (seen === 1));
export const belief = (left: number, seen: number) => { const k = kept(left, seen); return k.filter((d) => d.fishLeft).length / k.length; };

/** Two bell curves multiplied: an expectation around 0 and a reading at `read`. */
export function blend(read: number, wide: number, noisy: number) {
  const pull = 1 / noisy ** 2 / (1 / wide ** 2 + 1 / noisy ** 2);
  return { middle: pull * read, spread: Math.sqrt(1 / (1 / wide ** 2 + 1 / noisy ** 2)) };
}

/** What a guess costs on average, when each unit too far right costs `right` and each unit too far left costs 1. The belief lies around 0. */
export function cost(guess: number, spread: number, right: number) {
  let [sum, all] = [0, 0];
  for (let s = -20; s <= 20; s += 0.05) { const p = bell(s, 0, spread); all += p; sum += p * (guess > s ? right * (guess - s) : s - guess); }
  return sum / all;
}

/** Where a voice seems to come from, if it is the puppet's (around 0) with the chance `same`, and otherwise from anywhere. */
export function heard(at: number, same: number) {
  const a = same * bell(at, 0, Math.sqrt(1.25));
  const b = (1 - same) * bell(at, 0, Math.sqrt(101));
  const puppet = a / (a + b);
  return { puppet, seems: puppet * at * 0.2 + (1 - puppet) * at * (100 / 101) };
}
