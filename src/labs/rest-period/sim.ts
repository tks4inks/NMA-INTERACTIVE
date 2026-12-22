/** Spikes in one second from a leaky neuron that must sit still for `refractory` milliseconds after each spike. */
export function spikesIn(push: number, refractory: number): number[] {
  const step = 0.1;
  const spikes: number[] = [];
  let v = -70;
  let quiet = 0;
  for (let i = 0; i < 1000 / step; i++) {
    if (quiet > 0) quiet -= step;
    else {
      v += (step / 20) * (-70 + push - v);
      if (v >= -50) {
        spikes.push(i * step);
        v = -70;
        quiet = refractory;
      }
    }
  }
  return spikes;
}

export const requests = [
  { text: "Make the neuron fire more than 200 spikes a second.", ok: (rate: number) => rate > 200, yes: "Done. A strong push and almost no rest.", ask: "What slows it down: too little push, or too much rest?" },
  { text: "Put the push at its highest and leave it there. Now bring the rate under 100.", ok: (rate: number, push: number) => push === 200 && rate < 100, yes: "Yes. With ten milliseconds of rest, there isn't room for 100 spikes in a second, however hard you push.", ask: "The push is not to be touched. Which drawer is left to change?" },
];
