/** The short name a learner sees, made from a content id: prep-a1 is A1, c01-2 is 1.2, c01-report is 1.R and c05-cold1 is 5.C1. */
export function codeOf(id: string): string {
  if (id === "qualifying") return "Q";
  if (id === "finale") return "Finale";
  const inCase = /^c0?(\d+)-(.+)$/.exec(id);
  if (inCase) return `${inCase[1]}.${inCase[2] === "report" ? "R" : inCase[2]!.replace("cold", "C")}`;
  return id.replace("prep-", "").toUpperCase();
}
/** The track, case or project a code belongs to: A, 1, Q or Finale. */
export const groupOf = (code: string) => (code.includes(".") ? code.split(".")[0]! : /^[A-G]\d/.test(code) ? code.charAt(0) : code);
