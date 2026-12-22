import { intro } from "./build.ts";

/** One intro for each case, shown before its first investigation, and one for the finale. */
export const introsCases = [
  intro("1.1",
    ["A list of times", "You get a long list. Each number is the moment when one brain cell fired.", "Assistant: The model predicts it. So the cell is explained!"],
    ["What, how and why", "One model says what the cell does. That is a description.", "Another says how it does it, with parts and causes.", "A third asks why it makes sense at all. Which one do you need?"],
    ["Meet three models", "In this case, you will look at one cell three times: its gaps, its parts, and its purpose."],
    ["Name the answer", "By the end, you can hear any claim about the brain, and say which kind of answer it is."]),
  intro("2.1",
    ["Zero error", "Here is a model with no error at all. The report is ready to print.", "Assistant: We are going to be famous!"],
    ["Fit, doubt, test", "Every model misses a little. So first, you need a fair way to score the misses.", "Then ask how much the answer would change on another day.", "And last, test it on data it has never seen. What will be left of zero?"],
    ["Put it on trial", "In this case, you will fit lines and curves to a cell, and then try to catch them out."],
    ["Say how sure", "By the end, you can fit a model, say how sure you are, and test it fairly."]),
  intro("3.1",
    ["The train moves", "The train next to yours pulls out. For a moment, you feel that you are moving.", "Assistant: Let's model the whole brain!"],
    ["Small and sharp", "A topic is wide. A question is sharp, and it can turn out to be wrong.", "A model works the same way. It leaves things out on purpose.", "But what may you leave out, and what must stay?"],
    ["Mend and pack", "In this case, you will repair a vague question, and pack a model with as little as you can."],
    ["Your own question", "By the end, you have your own question about the mouse. You will answer it in the finale."]),
];
