export type Misconception = { belief: string; tempting: string; counterexample: string };

/** The beliefs behind the wrong options. Every wrong option names one of these. */
export const misconceptions: Record<string, Misconception> = {
  "smaller-is-deeper": { belief: "The smallest parts explain everything.", tempting: "Taking things apart often works.", counterexample: "Knowing every drop of ink does not tell you what a letter says." },
  "only-behaviour-matters": { belief: "Only what the animal does matters.", tempting: "Behaviour is what we can see.", counterexample: "A medicine that changes one tiny channel can change what an animal does." },
  "bigger-push-bigger-spike": { belief: "A stronger input makes a bigger spike.", tempting: "Louder voices carry bigger news.", counterexample: "In the lab, every spike reached the same height." },
  "neuron-is-a-switch": { belief: "A neuron is on or off, and nothing in between.", tempting: "A single spike is all or nothing.", counterexample: "The number of spikes per second rises smoothly with the input." },
  "voltage-stays-put": { belief: "The voltage stays wherever a push leaves it.", tempting: "Most things stay where you put them.", counterexample: "The voltage leaks back to rest between pushes." },
  "only-go-messages": { belief: "Neurons can only push each other to fire.", tempting: "We talk about signals switching things on.", counterexample: "Stop messages block spikes while go messages continue." },
  "quiet-means-broken": { belief: "A quiet neuron is a damaged one.", tempting: "We expect working things to be busy.", counterexample: "Remove the stop messages and the spikes return." },
  "seeing-is-a-switch": { belief: "Above some exact strength you always see, and below it you never do.", tempting: "Seeing feels all or nothing.", counterexample: "The same faint picture gets a mix of yes and no." },
  "behaviour-is-noise": { belief: "People's answers are too messy to measure.", tempting: "Single answers do vary.", counterexample: "Averaged over many tries, the answers follow a clear curve." },
  "count-is-percent": { belief: "A count and a percentage are the same thing.", tempting: "They are the same when there are 100 tries.", counterexample: "15 out of 20 is 75%." },
  "data-speaks": { belief: "Enough data can answer any question.", tempting: "More data often helps.", counterexample: "A recording of a sitting mouse cannot show how it chooses." },
  "find-a-pattern-later": { belief: "It is fine to look for a pattern first and call it the prediction.", tempting: "Patterns found this way look convincing.", counterexample: "Clouds contain faces if you look at enough of them." },
  "topic-is-hypothesis": { belief: "A topic or an opinion is a hypothesis.", tempting: "Both are statements about the subject.", counterexample: "No result could show that \"the brain is amazing\" is wrong." },
  "plan-is-hypothesis": { belief: "Saying what you will do is a hypothesis.", tempting: "Both come before the experiment.", counterexample: "\"We will record\" does not say what you expect to find." },
  "one-best-tool": { belief: "One recording tool is the best for everything.", tempting: "Shops rank products from best to worst.", counterexample: "The finest tool needs surgery, so it can't be used on healthy volunteers." },
  "whole-brain-sees-all": { belief: "A tool that covers more shows more of everything.", tempting: "A wider picture feels complete.", counterexample: "fMRI covers the brain but blends many thousands of cells together." },
  "neuron-detects-thing": { belief: "A neuron says yes or no to a whole kind of thing.", tempting: "It is easy to name a neuron after what set it off.", counterexample: "The same neuron barely answers stripes at the wrong tilt." },
  "one-neuron-one-thing": { belief: "One neuron stands for one exact thing.", tempting: "It gives a tidy list of cells and meanings.", counterexample: "Two different tilts can give the same count." },
  "favourite-means-shown": { belief: "If a neuron fires at all, its favourite was shown.", tempting: "Firing sounds like recognition.", counterexample: "A medium count means the tilt was some way from the peak." },
};
