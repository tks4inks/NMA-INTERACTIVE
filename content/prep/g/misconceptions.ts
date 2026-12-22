/** Track G, how a machine learns. */
export const misconceptionsG = {
  "stored-is-learned": { belief: "A machine that repeats stored answers has learned.", tempting: "It is never wrong on what it stored.", counterexample: "A list of four answers had nothing to say about a fifth mix." },
  "new-means-unknowable": { belief: "Nobody can say anything about a case they have not seen.", tempting: "It really is new.", counterexample: "The weights 2 and −1 gave an answer for a mix that was never tried." },
  "inputs-are-tuned": { belief: "Learning changes the data.", tempting: "Something has to change.", counterexample: "Only the two weights moved. The trials stayed as they were." },
  "bigger-steps-better": { belief: "The bigger the steps, the faster the learning.", tempting: "Bigger steps cover more ground.", counterexample: "At step size 1.1, every step landed further from the best weight." },
  "path-does-not-matter": { belief: "Any step size ends at the bottom.", tempting: "The bottom stays where it is.", counterexample: "With steps that were too big, the error grew without end." },
  "more-steps-fix-it": { belief: "More steps always help.", tempting: "They did, at step size 0.1.", counterexample: "At step size 1.1, each extra step made it worse." },
  "zero-error-is-best": { belief: "A model with no error on its data is the best one.", tempting: "Zero misses sounds perfect.", counterexample: "The curve with practice error 0 had the largest error on hidden points." },
  "average-both-scores": { belief: "Average the practice score and the test score.", tempting: "Two scores seem fairer than one.", counterexample: "The practice score only showed what was memorised." },
  "total-is-answer": { belief: "The weighted total is the answer, whatever the question.", tempting: "It was, for spikes.", counterexample: "A total of 3.7 is not a chance. It has to be squashed first." },
  "number-or-kind": { belief: "Every prediction works the same way.", tempting: "The start of the machine is the same.", counterexample: "Left or right needed an output rule that a spike count didn't." },
  "links-balance": { belief: "Two linked cells always balance each other.", tempting: "Balance sounds natural.", counterexample: "With 1.2 in both directions, each one only pushes the other higher." },
  "loops-die": { belief: "Activity in a loop dies away without fresh input.", tempting: "Most things run down.", counterexample: "Multiplied by 1.2 at every step, it grows for ever." },
};
