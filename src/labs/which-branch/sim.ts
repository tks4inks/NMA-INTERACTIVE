/** The line of the program that prints, for a voltage. */
export const branch = (voltage: number) => (voltage >= -50 ? 2 : voltage > -60 ? 4 : 6);
export const words: Record<number, string> = { 2: "spike", 4: "close", 6: "quiet" };
export const code = `if voltage >= -50:
    print("spike")
elif voltage > -60:
    print("close")
else:
    print("quiet")`;

export const requests = [
  { text: "Make the program print \"close\".", ok: (v: number) => branch(v) === 4, yes: "Yes. The first test failed, and the second one passed.", ask: "Which voltages fail the first test and pass the second?" },
  { text: "Find the lowest voltage that prints \"spike\".", ok: (v: number) => v === -50, yes: "Yes, -50. The sign >= means more than, or equal to.", ask: "What happens one step lower? And one step higher?" },
  { text: "Find the highest voltage that prints \"quiet\".", ok: (v: number) => v === -60, yes: "Yes, -60. The sign > does not include the number itself, so -60 falls through to else.", ask: "Does -60 count as more than -60?" },
];
