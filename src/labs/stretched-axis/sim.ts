export const BEFORE = 50;
export const AFTER = 54;
export const TOP = 60;
export const MAX_START = 49;

/** How many times taller the second bar looks when the axis starts here. */
export const looks = (start: number) => (AFTER - start) / (BEFORE - start);
export const TRUE_RATIO = AFTER / BEFORE;
