/** Four broken lines. `from` to `to` are the tiles where pointing counts as finding the fault. */
export const faults = [
  { line: 'print("Hello, neuron)', from: 19, to: 20, message: "SyntaxError: unterminated string literal", fixed: 'print("Hello, neuron")', prints: "Hello, neuron",
    text: "Python says a piece of text never ends. Where should the missing quote go?", ask: "The text opens with a quote. Where would you close it?" },
  { line: 'Print("spike")', from: 0, to: 0, message: "NameError: name 'Print' is not defined", fixed: 'print("spike")', prints: "spike",
    text: "Python has never heard of Print. Point at the letter that is wrong.", ask: "Python treats big and small letters as different. Which letter is big?" },
  { line: 'print("rest"', from: 10, to: 11, message: "SyntaxError: '(' was never closed", fixed: 'print("rest")', prints: "rest",
    text: "Something was opened and never closed. Where should the closing bracket go?", ask: "Find the opening bracket. Where does its partner belong?" },
  { line: 'pritn("threshold")', from: 3, to: 4, message: "NameError: name 'pritn' is not defined. Did you mean: 'print'?", fixed: 'print("threshold")', prints: "threshold",
    text: "Two letters swapped places. Point at one of them.", ask: "Spell the command out loud, letter by letter. Where does it go wrong?" },
];
