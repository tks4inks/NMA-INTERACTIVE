import type { InvestigationInput } from "../../../src/engine/schema";

/** Track A, Meet the brain. [[double brackets]] mark words that open their glossary entry. */
export const lessons: InvestigationInput[] = [
  {
    id: "prep-a1",
    title: "From cells to a mind",
    question: "How far in should you zoom to explain what a mouse did?",
    minutes: 15,
    nmaSource: ["W0D0_T1", "W0D0_T12"],
    beats: [
      {
        id: "s1", kind: "scene",
        text: "A mouse looks at two pictures and turns a small wheel to the left. The whole team wants to know why. Your assistant has already ordered the strongest microscope in the shop. \"If I can see the smallest parts,\" says the assistant, \"I can explain everything.\"",
      },
      {
        id: "p1", kind: "predict", prompt: "Will the strongest microscope explain why the mouse turned left?",
        options: [
          { id: "a", text: "Yes. Small parts explain everything above them.", misconception: "smaller-is-deeper",
            followUp: "If you knew every drop of ink in a letter, would you know what the letter says?" },
          { id: "b", text: "Partly. Some questions need a wider view.", correct: true,
            followUp: "Which question about the mouse would the microscope miss?" },
          { id: "c", text: "No. Small parts never matter.", misconception: "only-behaviour-matters",
            followUp: "If a medicine changed one tiny part of a cell, could the mouse act differently?" },
        ],
        hints: {
          nudge: "What would you see through that microscope, and what would you not see?",
          pointer: "Look at what the team wants to know: why the mouse turned left.",
          similar: "A traffic jam is made of cars. To explain it, you look at the roads and lights, not at one engine.",
          walkthrough: "A microscope shows tiny parts. Turning left involves many cells working together, and a whole animal. So the microscope helps with some questions and misses others.",
        },
      },
      {
        id: "l1", kind: "lab", lab: "zoom-levels",
        task: "Five questions arrived from the team. Move the zoom until the picture could answer the question. Then press \"Ask it here\". Place all five.",
        goal: { metric: "placed", op: ">=", value: 5 },
        hints: {
          nudge: "What would you need to have in view to answer this question?",
          pointer: "Look for the thing each question names. Is it a tiny part, one cell, a group, a whole brain or an animal?",
          similar: "\"Why is this street always full?\" needs a view of the street. One car is too close, and the whole country is too far.",
          walkthrough: "The channel question goes to molecule. One neuron goes to cell. The connected group goes to circuit. Comparing areas goes to brain. The mouse's choices go to behaviour.",
        },
      },
      {
        id: "k1", kind: "confront", predictId: "p1",
        finding: "Each question fitted one zoom. None of them could be answered everywhere, and the closest view answered only one.",
        ask: "What would you tell your assistant about that microscope?",
      },
      {
        id: "e1", kind: "explain", ask: "How would you explain to a friend why scientists don't always zoom in?",
        keyIdeas: ["The brain is built in levels, from tiny parts to a whole animal", "Different questions fit different levels", "The levels are linked, so a change in one can change another"],
        sample: "A brain is like a city. You can study a brick, a house, a street or the whole city. Which one you choose depends on what you want to know.",
      },
      {
        id: "n1", kind: "name", term: "Level of organisation",
        meaning: "The scale you choose to look at. This course uses five: [[molecule]], [[cell]], [[circuit]], brain and [[behaviour]]. A city also has levels, from brick to street. But a city's streets don't rebuild themselves as they are used, and a brain's connections do.",
      },
      {
        id: "t1", kind: "transfer", prompt: "A team asks how two hundred linked neurons keep a memory for five seconds. Where should they look?",
        options: [
          { id: "a", text: "Molecule", misconception: "smaller-is-deeper", followUp: "Could one tiny part show you how two hundred cells work together?" },
          { id: "b", text: "Circuit", correct: true, followUp: "What would the team miss if they recorded only one of those neurons?" },
          { id: "c", text: "Behaviour", misconception: "only-behaviour-matters", followUp: "Watching the animal shows that it remembers. Would it show how the cells do it?" },
        ],
        hints: {
          nudge: "Is this question about one thing, or about a group working together?",
          pointer: "Look at the words \"two hundred linked neurons\".",
          similar: "\"How does a football team keep the ball?\" is about the team. One player's shoe won't tell you, and neither will the league table.",
          walkthrough: "The question names a group of connected cells. A group of connected cells is a circuit, so the circuit level fits.",
        },
      },
      { id: "z1", kind: "clue", clueId: "a-levels", text: "A brain works at many levels. The question decides which one to look at." },
    ],
  },
  {
    id: "prep-a2",
    title: "What is a spike?",
    question: "When does a brain cell send a message?",
    minutes: 15,
    nmaSource: ["W0D0_T5"],
    beats: [
      {
        id: "s1", kind: "scene",
        text: "You have one brain cell, called a [[neuron]], connected to a meter. The meter shows its [[voltage]], a tiny electrical push like the one in a battery. While the cell rests, the needle hardly moves. You can feed it a gentle push. Your assistant leans in. \"Push it twice as hard,\" says the assistant, \"and its message will be twice as big!\"",
      },
      {
        id: "p1", kind: "predict", prompt: "The neuron already sends pulses. What will change if you push it harder?",
        options: [
          { id: "a", text: "Each pulse gets taller.", misconception: "bigger-push-bigger-spike",
            followUp: "If you press a doorbell harder, does it ring louder?" },
          { id: "b", text: "The pulses come more often.", correct: true,
            followUp: "If each pulse stays the same, how could the next cell tell a strong push from a weak one?" },
          { id: "c", text: "Nothing changes.", misconception: "neuron-is-a-switch",
            followUp: "If nothing changed, how could you ever feel the difference between a tap and a shove?" },
        ],
        hints: {
          nudge: "Which could change here: the size of each pulse, or how many there are?",
          pointer: "Think about what your assistant claimed, and how you could check it.",
          similar: "Water drips from a tap. Open the tap a little more, and drops fall more often. Each drop stays about the same size.",
          walkthrough: "This is a guess, so any answer lets you continue. The lab will show whether height or number changes.",
        },
      },
      {
        id: "l1", kind: "lab", lab: "spike-threshold",
        task: "Move \"Push\" slowly to the right. Find where the first pulse appears. Then keep going until you count at least 8 pulses. Watch the height of each one.",
        goal: { metric: "spikes", op: ">=", value: 8 },
        hints: {
          nudge: "Which readout grows as you push, and which one stays the same?",
          pointer: "Watch the dashed line. What happens each time the trace reaches it?",
          similar: "A toilet tank fills, then empties all at once at a certain level. Fill it faster and it empties more often, not more fully.",
          walkthrough: "Move Push to its maximum. The pulse count climbs past 8, while the tallest point stays at +30.",
        },
      },
      {
        id: "k1", kind: "confront", predictId: "p1",
        finding: "Weak pushes gave no pulse at all. Past the dashed line, stronger pushes gave more pulses. Every pulse reached the same height.",
        ask: "What does that say about your assistant's idea of a bigger message?",
      },
      {
        id: "e1", kind: "explain", ask: "How would you describe what makes this neuron send a pulse?",
        keyIdeas: ["The voltage rests at a low value", "A push raises it, and it leaks back", "Reaching the line sets off a full pulse", "A stronger push gives more pulses, not bigger ones"],
        sample: "The cell sits quietly at a low voltage. Pushes raise it, but it leaks. If it climbs to the line, it fires one full pulse and starts again.",
      },
      {
        id: "n1", kind: "name", term: "Spike",
        meaning: "The quick, full-size pulse a [[neuron]] fires. It lasts about a thousandth of a second. The quiet level is the [[resting voltage]], and the dashed line is the [[threshold]]. A leaky bucket that tips when full is a good picture of this. But a bucket only empties, while a real spike first shoots upwards.",
      },
      {
        id: "t1", kind: "transfer", prompt: "Another neuron's threshold is -50. A push lifts it from -70 to -52, then it stops. What happens?",
        options: [
          { id: "a", text: "It fires a small spike.", misconception: "bigger-push-bigger-spike", followUp: "In the lab, did you ever see a half-size pulse?" },
          { id: "b", text: "It fires no spike and drifts back to rest.", correct: true, followUp: "What would a second push, arriving straight away, be able to do?" },
          { id: "c", text: "It stays at -52.", misconception: "voltage-stays-put", followUp: "What did the trace do between pushes: hold still, or slide back?" },
        ],
        hints: {
          nudge: "Did the voltage reach the line?",
          pointer: "Compare -52 with -50. Which one is higher up the meter?",
          similar: "A threshold of -40 and a push that reaches -45: the voltage stops 5 short, so no spike.",
          walkthrough: "The line is at -50. The push stops at -52, which is 2 below it. So there is no spike, and the leak brings the voltage back to -70.",
        },
      },
      { id: "z1", kind: "clue", clueId: "a-spike", text: "A neuron fires a full spike when its voltage reaches a threshold. Below it, nothing is sent." },
    ],
  },
  {
    id: "prep-a3",
    title: "How neurons talk",
    question: "How can one brain cell quiet another?",
    minutes: 15,
    nmaSource: ["W0D0_T11"],
    beats: [
      {
        id: "s1", kind: "scene",
        text: "One neuron in your dish will not stop firing. Many others keep sending it messages that say \"go\". Your assistant wants to cut those wires. \"It's the only way to calm it down,\" says the assistant. But a healthy brain calms its neurons every moment, and it never cuts a wire.",
      },
      {
        id: "p1", kind: "predict", prompt: "The go messages keep coming. How could the brain quiet this neuron?",
        options: [
          { id: "a", text: "It can't. The go messages must end first.", misconception: "only-go-messages",
            followUp: "Can a car slow down while your foot is still on the pedal?" },
          { id: "b", text: "Other neurons could send it a different kind of message.", correct: true,
            followUp: "What would that message have to do to the voltage?" },
          { id: "c", text: "The neuron must be damaged.", misconception: "quiet-means-broken",
            followUp: "If every quiet neuron were broken, how would your brain ever rest a muscle?" },
        ],
        hints: {
          nudge: "What else could a message do, besides pushing the voltage up?",
          pointer: "Remember the dashed line. The neuron fires only when it gets there.",
          similar: "A room is warm because the heater is on. You could turn the heater off. You could also open a window.",
          walkthrough: "This is a guess, so any answer lets you continue. The lab gives you two kinds of message to try.",
        },
      },
      {
        id: "l1", kind: "lab", lab: "go-and-stop",
        task: "Turn up the go messages until the neuron is busy. Leave them there. Now add stop messages, until at least 6 spikes have been blocked.",
        goal: { metric: "blocked", op: ">=", value: 6 },
        hints: {
          nudge: "Which slider pushes the trace up, and which one holds it down?",
          pointer: "Set go messages high first. There must be spikes before any can be blocked.",
          similar: "In a tug of war, a team can stop moving even though it pulls hard. The other team is pulling too.",
          walkthrough: "Set go messages to 10. Then raise stop messages to 10. The spike count falls and \"Spikes blocked\" passes 6.",
        },
      },
      {
        id: "k1", kind: "confront", predictId: "p1",
        finding: "The go messages never stopped. Stop messages held the voltage below the line, so the spikes disappeared.",
        ask: "What could the brain do with both kinds that it couldn't do with one?",
      },
      {
        id: "e1", kind: "explain", ask: "How would you explain to your assistant how neurons send messages to each other?",
        keyIdeas: ["There is a tiny gap between most neurons", "A chemical crosses the gap", "Some messages push towards firing", "Others hold the neuron back"],
        sample: "A spike reaches the end of one neuron. A chemical is released and crosses the gap. It nudges the next neuron towards firing, or away from it.",
      },
      {
        id: "n1", kind: "name", term: "Excitation and inhibition",
        meaning: "A go message is [[excitation]]. A stop message is [[inhibition]]. The chemical that carries them is a [[neurotransmitter]], and the meeting point is a [[synapse]]. Think of a car's pedal and brake. But a car has one of each, while a neuron may have thousands. A few synapses use no chemical and pass current straight across.",
      },
      {
        id: "t1", kind: "transfer", prompt: "A medicine makes stop messages stronger across the brain. What would you expect?",
        options: [
          { id: "a", text: "Neurons fire less, and the person may feel sleepy.", correct: true, followUp: "Why might a doctor want that for someone whose neurons fire too much?" },
          { id: "b", text: "Neurons fire more, because all messages are stronger.", misconception: "only-go-messages", followUp: "Which kind of message did the medicine strengthen?" },
          { id: "c", text: "Neurons stop working for good.", misconception: "quiet-means-broken", followUp: "When you lowered the stop messages in the lab, did the spikes return?" },
        ],
        hints: {
          nudge: "In the lab, what happened when you raised the stop messages?",
          pointer: "Look at which kind of message the medicine changes.",
          similar: "A medicine that weakened stop messages would do the opposite. Neurons would fire more, and might fire too much.",
          walkthrough: "Stop messages hold neurons below their threshold. Stronger stop messages mean fewer spikes. Several real sleeping and calming medicines work this way.",
        },
      },
      { id: "z1", kind: "clue", clueId: "a-talk", text: "Neurons send each other go and stop messages. The balance decides whether the next one fires." },
    ],
  },
  {
    id: "prep-a4",
    title: "Measuring behaviour",
    question: "How can you measure what someone else sees?",
    minutes: 15,
    nmaSource: ["W0D0_T2", "W0D0_T3"],
    beats: [
      {
        id: "s1", kind: "scene", visual: "faint-discs",
        text: "A volunteer sits in front of a screen. Striped pictures appear, some bold and some very faint. After each one, the volunteer says \"I saw it\" or \"I didn't\". Your assistant wants to finish early. \"Show each picture once,\" says the assistant. \"Then we'll know exactly where seeing begins.\"",
      },
      {
        id: "p1", kind: "predict", prompt: "The same faint picture is shown twenty times. What will the volunteer say?",
        options: [
          { id: "a", text: "The same answer all twenty times.", misconception: "seeing-is-a-switch",
            followUp: "Have you ever heard your phone buzz on one day and missed the same buzz on another?" },
          { id: "b", text: "Sometimes yes and sometimes no.", correct: true,
            followUp: "If the picture is the same each time, what else might be changing?" },
          { id: "c", text: "Nothing useful, because people only guess.", misconception: "behaviour-is-noise",
            followUp: "If it were all guessing, would bold pictures get the same answers as faint ones?" },
        ],
        hints: {
          nudge: "What happens when you listen for a very quiet sound, again and again?",
          pointer: "Think about a picture right at the edge of what you can see.",
          similar: "You call a friend across a noisy street ten times. They may hear you six times, even though you shout the same way.",
          walkthrough: "This is a guess, so any answer lets you continue. The lab shows twenty tries at each strength.",
        },
      },
      {
        id: "l1", kind: "lab", lab: "faint-pictures",
        task: "Choose how strong the stripes are, then press \"Show it 20 times\". Test all six strengths. Watch where each dot lands.",
        goal: { metric: "tested", op: ">=", value: 6 },
        hints: {
          nudge: "Which strengths have no dot yet?",
          pointer: "The slider has six stops. Each one needs its own test.",
          similar: "To learn how hot water feels, you would test cold, cool, warm and hot. One cup would not show you the pattern.",
          walkthrough: "Move the slider to each stop, from 0% to 10%, and press the button once at each. The sixth dot completes the curve.",
        },
      },
      {
        id: "k1", kind: "confront", predictId: "p1",
        finding: "Invisible pictures almost never got a yes. Bold ones almost always did. In between, the same picture got a mix of answers.",
        ask: "What would your assistant have missed by showing each picture once?",
      },
      {
        id: "e1", kind: "explain", ask: "How would you explain what this curve shows?",
        keyIdeas: ["Along the bottom is how strong the picture is", "Up the side is how often it was seen", "The curve climbs gradually instead of jumping", "Many tries turn answers into a number"],
        sample: "The stronger the picture, the more often people say they saw it. There is no sharp edge. There is a stretch where they see it some of the time.",
      },
      {
        id: "n1", kind: "name", term: "Psychometric curve",
        meaning: "A graph of how often something is noticed, for each strength it is shown at. [[Contrast]] is the strength of the stripes. The point where people say yes half the time is often called the [[detection threshold]]. It is like a dimmer, not a switch. But a dimmer gives the same light each time, and people don't.",
      },
      {
        id: "t1", kind: "transfer", prompt: "At 4% strength, a mouse notices the picture on 15 of 20 tries. What can you say?",
        options: [
          { id: "a", text: "It sees every 4% picture.", misconception: "seeing-is-a-switch", followUp: "What happened on the other 5 tries?" },
          { id: "b", text: "It notices a 4% picture about 75% of the time.", correct: true, followUp: "What would you test next, to find the strength it notices half the time?" },
          { id: "c", text: "It sees 15% of pictures.", misconception: "count-is-percent", followUp: "15 is a count. Out of how many tries was it?" },
        ],
        hints: {
          nudge: "15 out of 20: is that more than half, or less?",
          pointer: "Turn the count into \"out of 100\". How many twenties are in 100?",
          similar: "9 out of 10 tries is the same as 90 out of 100, which is 90%.",
          walkthrough: "There are five twenties in 100. So 15 out of 20 is the same as 75 out of 100, which is 75%.",
        },
      },
      { id: "z1", kind: "clue", clueId: "a-behaviour", text: "Show the same thing many times and count the answers. Then behaviour becomes a curve you can read." },
    ],
  },
  {
    id: "prep-a5",
    title: "A day in the lab",
    question: "What should happen before anyone records a neuron?",
    minutes: 15,
    nmaSource: ["W0D0_T4"],
    beats: [
      {
        id: "s1", kind: "scene",
        text: "Your assistant runs in with a full hard drive. \"A thousand neurons, all recorded!\" says the assistant. You ask what the mouse was doing. The assistant thinks. \"Sitting?\" You ask what the recording was meant to find out. There is a long silence.",
      },
      {
        id: "p1", kind: "predict", prompt: "Can a good question be added now, after the recording?",
        options: [
          { id: "a", text: "Yes. With enough data, the answer is in there.", misconception: "data-speaks",
            followUp: "If the mouse never made a choice, how could the data show how it chooses?" },
          { id: "b", text: "Only some. The recording limits what you can ask.", correct: true,
            followUp: "What would the assistant have done differently with a question in hand?" },
          { id: "c", text: "Yes, and you should pick whatever looks interesting.", misconception: "find-a-pattern-later",
            followUp: "If you stare at clouds long enough, will you find a face in one?" },
        ],
        hints: {
          nudge: "What was the mouse doing while it was being recorded?",
          pointer: "Think of a question about choosing left or right. Could this recording answer it?",
          similar: "You film an empty kitchen all night. Later, you wonder who ate the cake in the garden. More film of the kitchen won't help.",
          walkthrough: "This is a guess, so any answer lets you continue. The lab asks you to plan the day in a better order.",
        },
      },
      {
        id: "l1", kind: "lab", lab: "plan-the-day",
        task: "These six cards are out of order. Move them until each step has what it needs from the one before. The counter shows how many are in place.",
        goal: { metric: "inPlace", op: ">=", value: 6 },
        hints: {
          nudge: "Which card could you do with nothing prepared at all?",
          pointer: "Start with the question. Then ask what you must decide before touching any equipment.",
          similar: "To bake for a friend: choose the cake, buy the food, bake, taste, then change the recipe. You can't taste before you bake.",
          walkthrough: "The order is: ask a question, predict, design a task, train and record, compare with the prediction, then share it and ask again.",
        },
      },
      {
        id: "k1", kind: "confront", predictId: "p1",
        finding: "Recording came fourth. The question, the prediction and the task all had to come before it.",
        ask: "Which of those three was missing from your assistant's day?",
      },
      {
        id: "e1", kind: "explain", ask: "Why write down a prediction before you see the results?",
        keyIdeas: ["It says what you expect in advance", "It could turn out to be wrong", "It stops you changing the story afterwards"],
        sample: "If I write my guess down first, the results can prove me wrong. If I guess afterwards, I can always make the story fit.",
      },
      {
        id: "n1", kind: "name", term: "Hypothesis",
        meaning: "A possible answer that a test could show to be wrong. The [[task]] is what the animal or person does while you measure. A [[hypothesis]] is like a bet placed before the race. But one lost bet ends the game, and one result rarely settles a question in science. Real days also loop back, and exploring without a hypothesis has its place.",
      },
      {
        id: "t1", kind: "transfer", prompt: "Which of these is a hypothesis you could test?",
        options: [
          { id: "a", text: "The brain is amazing and complicated.", misconception: "topic-is-hypothesis", followUp: "What result could ever show that this is wrong?" },
          { id: "b", text: "Mice choose faster when the stripes are bold.", correct: true, followUp: "What would you need to measure to find out?" },
          { id: "c", text: "We will record from many neurons.", misconception: "plan-is-hypothesis", followUp: "That says what you will do. What do you expect to find?" },
        ],
        hints: {
          nudge: "For each one, can you imagine a result that would prove it wrong?",
          pointer: "Look for a statement that says what will happen, and when.",
          similar: "\"Plants are nice\" can't fail. \"Plants grow taller by a window than in a cupboard\" can.",
          walkthrough: "If mice chose at the same speed for bold and faint stripes, the second statement would be wrong. The other two can't fail, so they can't be tested.",
        },
      },
      { id: "z1", kind: "clue", clueId: "a-experiment", text: "The question and a prediction that could fail come before the recording." },
    ],
  },
  {
    id: "prep-a6",
    title: "Ways to listen",
    question: "Which tool should you use to listen to a brain?",
    minutes: 20,
    nmaSource: ["W0D0_T5", "W0D0_T6", "W0D0_T7", "W0D0_T8", "W0D0_T9"],
    beats: [
      {
        id: "s1", kind: "scene",
        text: "The lab has money for new equipment. Your assistant has a catalogue open, and a red pen. \"I've read all the reviews,\" says the assistant. \"I'm going to buy the best brain recorder in the world. Then we'll never need another one.\"",
      },
      {
        id: "p1", kind: "predict", prompt: "Is there one best tool for listening to a brain?",
        options: [
          { id: "a", text: "Yes. The one that shows the smallest details.", misconception: "one-best-tool",
            followUp: "Would you use a magnifying glass to watch a football match?" },
          { id: "b", text: "Yes. The one that shows the whole brain.", misconception: "whole-brain-sees-all",
            followUp: "From the roof of a stadium, could you hear what one person whispers?" },
          { id: "c", text: "No. It depends on what you need to know.", correct: true,
            followUp: "What would you ask your assistant before spending any money?" },
        ],
        hints: {
          nudge: "What might you gain and lose by moving closer?",
          pointer: "Think of the stadium from the cartoon. What does each microphone miss?",
          similar: "A map of the world and a map of your street are both good maps. You wouldn't swap one for the other.",
          walkthrough: "This is a guess, so any answer lets you continue. The lab has five missions, and each needs something different.",
        },
      },
      {
        id: "l1", kind: "lab", lab: "choose-a-tool",
        task: "Five missions need a tool. Read what each mission needs, then pick a tool from the chart. Tools lower down see finer detail. Tools further left are faster.",
        goal: { metric: "solved", op: ">=", value: 5 },
        hints: {
          nudge: "Does this mission need speed, fine detail, or no surgery?",
          pointer: "Rule out tools first. If the mission has a healthy volunteer, cross out every tool that needs surgery.",
          similar: "To see which rooms of a house are heated, a slow picture of the whole house is fine. To catch a door slam, you need something fast.",
          walkthrough: "One neuron's spikes: spike recording. A healthy person's busy areas: fMRI. A healthy person's split-second timing: EEG or MEG. Hundreds of glowing cells: calcium imaging. A neighbourhood's hum: LFP.",
        },
      },
      {
        id: "k1", kind: "confront", predictId: "p1",
        finding: "The five missions needed five different tools. Each winner on one mission failed on another.",
        ask: "What would you write on the assistant's catalogue?",
      },
      {
        id: "e1", kind: "explain", ask: "How would you help a new student choose a tool?",
        keyIdeas: ["Ask how fast the event is", "Ask how fine the detail must be", "Ask whether surgery is possible", "Every tool gives something up"],
        sample: "Start from the question. How quick is the thing you want to catch? How small is it? Can you open the skull? Then pick the tool that fits.",
      },
      {
        id: "n1", kind: "name", term: "Resolution",
        meaning: "How fine a tool's detail is. Detail in time is speed: can it catch a [[spike]]? Detail in space is sharpness: can it tell two cells apart? A camera also has both, in its shutter and its lens. But a camera sees light directly. [[fMRI]] follows blood, and [[calcium imaging]] follows a glow, so both are signs of activity, not the spikes themselves.",
      },
      {
        id: "t1", kind: "transfer", prompt: "Which tool could show, in a healthy adult, which brain area works harder during music?",
        options: [
          { id: "a", text: "Spike recording", misconception: "one-best-tool", followUp: "It is fast and fine. What would you have to do to a healthy adult to use it?" },
          { id: "b", text: "fMRI", correct: true, followUp: "What would it miss about the rhythm of the music?" },
          { id: "c", text: "Calcium imaging", misconception: "whole-brain-sees-all", followUp: "It needs cells that have been made to glow. Would a healthy volunteer have those?" },
        ],
        hints: {
          nudge: "Which tools can you use without surgery?",
          pointer: "The mission needs a map of areas. It does not ask about split-second timing.",
          similar: "For split-second timing in a healthy adult, EEG would fit. It is fast and sits on the scalp, but its map is blurry.",
          walkthrough: "A healthy adult rules out surgery and glowing cells. Finding which area works harder needs a map of the whole brain. fMRI gives that map without surgery, though slowly.",
        },
      },
      { id: "z1", kind: "clue", clueId: "a-tools", text: "Every recording tool trades speed, detail and safety. The question picks the tool." },
    ],
  },
  {
    id: "prep-a7",
    title: "What a neuron stands for",
    question: "How can you tell what a neuron responds to?",
    minutes: 20,
    nmaSource: ["W0D0_T10"],
    beats: [
      {
        id: "s1", kind: "scene", visual: "tilted-discs",
        text: "You are listening to one neuron in the part of the brain that handles sight. Upright stripes appear, and it stays almost silent. Then the stripes tilt, and it fires again and again. \"Solved!\" says your assistant. \"This neuron says yes when it sees stripes.\"",
      },
      {
        id: "p1", kind: "predict", prompt: "You turn the stripes slowly through every tilt. What will the neuron do?",
        options: [
          { id: "a", text: "Fire the same amount for all stripes.", misconception: "neuron-detects-thing",
            followUp: "It stayed almost silent for the upright stripes. How does that fit?" },
          { id: "b", text: "Fire most near one tilt, and less further away.", correct: true,
            followUp: "How would you find that tilt without testing every possible one?" },
          { id: "c", text: "Fire at one exact tilt and never at any other.", misconception: "one-neuron-one-thing",
            followUp: "If you moved the stripes by a hair, would you expect total silence?" },
        ],
        hints: {
          nudge: "What did it do for upright stripes, and what did it do for tilted ones?",
          pointer: "Compare two tilts that are almost the same. Would the neuron treat them very differently?",
          similar: "Turn a radio dial. Your station is loudest at one spot. A little to either side, it is still there but weaker.",
          walkthrough: "This is a guess, so any answer lets you continue. The lab lets you turn the stripes yourself.",
        },
      },
      {
        id: "l1", kind: "lab", lab: "tilted-stripes",
        task: "Turn the stripes and press \"Count spikes\". Each test adds a dot. Test at least 5 tilts, and find one that gives 35 spikes or more in a second.",
        goal: { metric: "found", op: ">=", value: 1 },
        hints: {
          nudge: "Which way did the count go when you last turned the stripes?",
          pointer: "Look at your two highest dots. Test a tilt between them or right beside them.",
          similar: "To find a hilltop in fog, walk and notice whether you go up or down. Turn round when you start going down.",
          walkthrough: "Test 0, 30, 60, 90 and 120 degrees. The count is highest near 60, where it passes 35.",
        },
      },
      {
        id: "k1", kind: "confront", predictId: "p1",
        finding: "The dots made a hill. The neuron fired most near 60 degrees, and less on both sides.",
        ask: "If you heard only a medium count, could you say which tilt was shown?",
      },
      {
        id: "e1", kind: "explain", ask: "What does this neuron tell the rest of the brain, and what does it leave unclear?",
        keyIdeas: ["It fires most for one tilt", "It fires less as the tilt moves away", "Two tilts, one on each side, can give the same count"],
        sample: "It says how close the stripes are to its favourite tilt. It can't say which side they are on. For that, you would need to ask other neurons.",
      },
      {
        id: "n1", kind: "name", term: "Tuning curve",
        meaning: "A graph of how much a neuron fires for each version of what you show it. How much it fires is its [[firing rate]], in spikes per second. The peak marks its [[preferred stimulus]]. It works like a radio dial. But a radio has one station per spot, while a neuron can also change with attention, tiredness and more.",
      },
      {
        id: "t1", kind: "transfer", prompt: "A neuron fires most at 90 degrees. It gives equal counts at 70 and 110. You see that count. What was shown?",
        options: [
          { id: "a", text: "70 degrees", misconception: "one-neuron-one-thing", followUp: "Which other tilt gives this neuron the very same count?" },
          { id: "b", text: "It could be 70 or 110. This neuron alone can't say.", correct: true, followUp: "Which kind of second neuron would settle it?" },
          { id: "c", text: "90 degrees, because that is its favourite", misconception: "favourite-means-shown", followUp: "Is the count you saw as high as the one at 90?" },
        ],
        hints: {
          nudge: "How many places on the hill are at the same height?",
          pointer: "Imagine a flat line across the hill, halfway up. Count where it crosses.",
          similar: "A tide is at the same height twice: once coming in and once going out. The height alone can't tell you the time.",
          walkthrough: "The hill has two sides. The same count appears at 70 on one side and at 110 on the other. So one count from one neuron fits two tilts.",
        },
      },
      { id: "z1", kind: "clue", clueId: "a-tuning", text: "A tuning curve shows what a neuron answers most. One neuron alone can still leave two possibilities." },
    ],
  },
];
