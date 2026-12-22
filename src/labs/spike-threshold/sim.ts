import { simulate } from "../neuron";

export const MAX_PUSH = 10;
export const DURATION = 200;
/** Each step of push lifts the voltage's target by 5 millivolts, so 1 to 4 are too weak. */
export const pushNeuron = (push: number) => simulate(push * 5, DURATION);
