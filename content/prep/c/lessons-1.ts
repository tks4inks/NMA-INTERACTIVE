import { hints, lesson, no, yes } from "../../build";

export const lessons = [
  lesson({
    id: "prep-c1", title: "Talking to a literal helper", minutes: 20, nmaSource: ["W0D1_T1"],
    question: "What happens when a computer doesn't understand you?",
    scene: "You are about to build a neuron out of [[code]], which means written instructions for a computer. The language is called [[Python]]. Your first message is print(\"Hello, neuron). The screen fills with red text. \"You broke it!\" cries your assistant. \"Close the lid before it spreads!\"",
    predict: {
      prompt: "The screen shows a red error message. What has happened?",
      options: [
        no("The computer is damaged.", "errors-break-things", "If you ask a shop for a \"blue bannana\", does the shop break?"),
        yes("Python couldn't read one line, and says where it stopped.", "Where in the message would you look first?"),
        no("I am not the coding type.", "errors-mean-failure", "Do you think people who code for a living ever see this message?"),
      ],
      hints: hints("What would you want a helper to do if your request made no sense?", "Compare \"it stopped\" with \"it broke\".", "A ticket machine rejects a crumpled note. The machine is fine. It wants the note again, flatter.", "This is a guess, so any answer lets you continue. In the lab, you will read four real error messages."),
    },
    lab: {
      lab: "error-clinic", goal: ["solved", 4],
      task: "Four lines are broken, and Python has left a message about each. Slide the pointer to the fault and press \"Fix it here\". A wrong guess costs nothing.",
      hints: hints("What does Python's message say is missing or unknown?", "Read the message first, then look along the line for the thing it names.", "\"name 'Colour' is not defined\" points at the word Colour. The rest of the line is fine.", "Line 1: the last bracket, where the quote belongs. Line 2: the big P. Line 3: the end of the line. Line 4: the t or the n in the middle."),
    },
    confront: { finding: "All four faults were tiny: a quote, a capital letter, a bracket, two swapped letters. Each message named the problem. Nothing broke, and one small change was enough.", ask: "How would you now explain the red text to your assistant?" },
    explain: {
      ask: "A friend is scared of error messages. What would you tell them?",
      keyIdeas: ["Python does exactly what the letters say", "An error means it stopped, not that something broke", "The message says what confused it and on which line", "You can change the line and run it again"],
      sample: "Python is a very literal helper. If one mark is missing, it stops and tells you where. Fix that spot and run it again. Everyone sees these messages every day.",
    },
    name: { term: "Code", meaning: "Instructions written in a language a computer can follow, such as Python. It runs from top to bottom, one line at a time. Anything after a # is a [[comment]], a note for people that Python skips. A recipe is a good comparison. But a cook will guess what \"a pinch\" means, and Python never guesses." },
    transfer: {
      prompt: "Python says: NameError: name 'Voltage' is not defined. The line above says voltage = -70. What is wrong?",
      options: [
        no("Python can't store negative numbers.", "blame-the-numbers", "Does the message mention the number, or the name?"),
        yes("One has a capital V, and the other doesn't.", "Which of the two would you change?"),
        no("The computer forgot the first line.", "errors-break-things", "If it had forgotten, would running it again help?"),
      ],
      hints: hints("Which word does the message put in quotes?", "Compare that word, letter by letter, with the line above.", "\"name 'Rate' is not defined\" after rate = 5. Python sees Rate and rate as two different names.", "Voltage and voltage differ in their first letter. Python treats them as different names, and only voltage was given a value."),
    },
    code: [
      {
        level: "run",
        task: "This program works. Guess what it will print, then run it. Next, change one thing: make it greet the \"mouse\" instead of the \"neuron\". Then run it again.",
        starter: '# My first program\nprint("Hello, neuron")\nprint(2 + 3)\n',
        solution: '# My first program\nprint("Hello, mouse")\nprint(2 + 3)\n',
        notes: { "# My first program": "A comment. Python skips everything after the #.", 'print("Hello, neuron")': "Shows the words between the quotes on the screen.", "print(2 + 3)": "Works out 2 + 3 first, then shows the answer." },
        tests: [
          { name: "It greets the mouse", code: 'assert "Hello, mouse" in printed', ask: "Which word sits between the quotes now?" },
          { name: "It still prints 5", code: 'assert "5" in printed.split()', ask: "Is the last line still as it was?" },
        ],
        hints: hints("Which part of the program holds the greeting?", "Change only the word neuron, inside the quotes on line 2.", "To greet a cat, the line would be print(\"Hello, cat\").", "Replace neuron with mouse, and leave the quotes and brackets alone."),
      },
      {
        level: "fill",
        task: "Fix this program. One quote is missing, and the note at the top is not marked as a note.",
        starter: '___ This prints a resting voltage\nprint("rest is -70)\n',
        solution: '# This prints a resting voltage\nprint("rest is -70")\n',
        notes: { "___ This prints a resting voltage": "A note for people. Which sign makes Python skip it?", 'print("rest is -70)': "Meant to show some words. Are both quotes there?" },
        tests: [
          { name: "It prints the words", code: 'assert "rest is -70" in printed', ask: "Is there a quote at each end of the words?" },
          { name: "The note is still there", code: 'assert "# This prints" in source or "#This prints" in source', ask: "Which sign starts a comment?" },
        ],
        hints: hints("What did you add to the first broken line in the lab?", "Put # in the gap. Then look at the end of the words on line 2.", "# Buy milk is a comment, and print(\"milk\") has a quote on both sides.", "The gap needs #. On line 2, add a quote after -70, before the bracket."),
      },
    ],
    clue: ["c-errors", "Python does exactly what each line says. An error message is directions, not damage."],
  }),
  lesson({
    id: "prep-c2", title: "Names and arithmetic", minutes: 20, nmaSource: ["W0D1_T1"],
    question: "If you copy a number and then change it, what happens to the copy?",
    scene: "A neuron's voltage keeps changing, so the program must remember it. In Python, voltage = -70 stores a number under a name. Your assistant writes after = voltage, to save a copy. Later the voltage drops by 5. \"Now after has dropped too,\" says the assistant. \"I tied them together.\"",
    predict: {
      prompt: "after = voltage runs first. Then voltage changes. What happens to after?",
      options: [
        no("It changes too, because the two are linked.", "names-are-linked", "If you photocopy a page and then scribble on the original, what does the copy show?"),
        yes("It keeps the number it was given.", "How could you make after catch up with the new voltage?"),
        no("Python stops with an error.", "equals-is-a-promise", "Which line would Python be unable to read?"),
      ],
      hints: hints("When does Python look at the right side: once, or for ever?", "Python runs one line, finishes it, and moves on.", "You write today's temperature on a card. Tomorrow is warmer. The card still says today's number.", "This is a guess, so any answer lets you continue. In the lab, you will watch each line run."),
    },
    lab: {
      lab: "trace-names", goal: ["answered", 4],
      task: "Run this program one line at a time. The boxes show what is stored. At four lines, the program waits for you to say what a name will hold next.",
      hints: hints("Which name is on the left of the = sign? Is that the only one that can change?", "Work out the right side first, using the numbers in the boxes. Then put the answer in the name on the left.", "With score = 4, the line score = score + 1 works out 4 + 1, then stores 5 under score.", "Line 3 gives -55. Line 4 changes only push, so voltage is still -55. Line 5 stores -55 in after. Line 6 leaves after at -55."),
    },
    confront: { finding: "voltage went from -55 to -60, and after stayed at -55. The line after = voltage copied a number once. It did not tie the names together.", ask: "What would your assistant need to run again to update after?" },
    explain: {
      ask: "In maths, x = x + 1 can never be true. Why does it make sense in Python?",
      keyIdeas: ["The = sign means store this, not is equal to", "Python works out the right side first", "Then it puts the result under the name on the left", "The old number is replaced"],
      sample: "In Python, = is an instruction. Work out the right side with the old number, then store the answer under that name. So x = x + 1 means make x one bigger.",
    },
    name: { term: "Variable", meaning: "A name that holds a value, such as voltage. It is like a labelled box whose contents you can replace. But a real box can be empty, and a Python name always holds something. A piece of text, such as \"mV\", is a [[string]]. Python also has [[f-strings]], which drop values into text: f\"{voltage:.1f} mV\" shows one place after the point." },
    transfer: {
      prompt: "rate = 10, then rate = rate * 2, then rate = rate + 1. What does rate hold now?",
      options: [
        yes("21", "What would it hold if the last two lines swapped places?"),
        no("10", "names-are-linked", "Does the second line store anything new under rate?"),
        no("22", "order-does-not-matter", "Which comes first here, the doubling or the adding?"),
      ],
      hints: hints("What is in the box after the second line?", "Do one line at a time. Use the newest number each time.", "n = 3, then n = n + 2 gives 5, then n = n * 10 gives 50.", "10 is doubled to 20. Then 1 is added, which gives 21."),
    },
    code: [
      {
        level: "fill",
        task: "Work out where the voltage ends up, then print it with one place after the point and its unit. The f before the quote lets you put a name inside { }.",
        starter: 'rest = -70\npush = 12.5\nvoltage = rest + ___\nprint(f"{voltage:.1f} mV")\n',
        solution: 'rest = -70\npush = 12.5\nvoltage = rest + push\nprint(f"{voltage:.1f} mV")\n',
        notes: { "rest = -70": "Stores the resting voltage.", "push = 12.5": "Stores how far the input lifts it.", "voltage = rest + ___": "Adds the push to the resting voltage, and stores the answer.", 'print(f"{voltage:.1f} mV")': "Shows the voltage with one place after the point, then the unit." },
        tests: [
          { name: "The voltage is right", code: "assert voltage == -57.5", ask: "What is -70 plus 12.5, and which names hold those two numbers?" },
          { name: "It prints -57.5 mV", code: 'assert "-57.5 mV" in printed', ask: "Is the print line still as it was?" },
        ],
        hints: hints("What lifts the voltage above rest?", "The gap needs the name of a box you already filled.", "price = 5 and tip = 1, so total = price + tip.", "The gap is push. Python then adds -70 and 12.5 to get -57.5."),
      },
      {
        level: "write",
        task: "A neuron fired 45 spikes in 3 seconds. Store those two numbers as spikes and seconds. Then store spikes divided by seconds as rate. Division is written with /.",
        starter: "", solution: "spikes = 45\nseconds = 3\nrate = spikes / seconds\n",
        tests: [
          { name: "Both numbers are stored", code: "assert spikes == 45 and seconds == 3", ask: "Are the names spelled spikes and seconds?" },
          { name: "The rate is 15", code: "assert rate == 15", ask: "Which number should be shared out, and between how many seconds?" },
        ],
        hints: hints("What are the three names you need?", "Write one line for each name, with the name on the left of the =.", "For 20 pages in 4 hours: pages = 20, hours = 4, speed = pages / hours.", "Store 45 as spikes and 3 as seconds. Then rate = spikes / seconds gives 15."),
      },
    ],
    clue: ["c-names", "A name holds the last value stored under it. Copies do not hear about later changes."],
  }),
  lesson({
    id: "prep-c3", title: "Lists", minutes: 20, nmaSource: ["W0D1_T1"],
    question: "Which spike is number 1?",
    scene: "The recording has arrived. A neuron fired at 12, 31, 45, 60 and 88 [[milliseconds]]. In Python, one name can hold them all: spike_times = [12, 31, 45, 60, 88]. Your assistant asks for spike_times[1], expecting the first. \"Easy,\" says the assistant. \"One means first.\"",
    predict: {
      prompt: "What will spike_times[1] give?",
      options: [
        no("12, the first spike", "counting-starts-at-one", "What if the number means steps from the start? How many steps to the first item?"),
        yes("31, the second spike", "Then which number gives the first?"),
        no("1, because that is the number asked for", "position-is-value", "Is the number in brackets a place in the list, or a thing in it?"),
      ],
      hints: hints("Is the number in the brackets a name for an item, or a distance?", "Imagine standing on the first item. How many steps have you taken?", "In many countries, the floor you enter on is floor 0. Go up one, and you are on floor 1.", "This is a guess, so any answer lets you continue. In the lab, you can try every number."),
    },
    lab: {
      lab: "pick-from-list", goal: ["solved", 4],
      task: "Slide the number in the brackets and watch which box lights up. Then pick out the four spike times that are asked for.",
      hints: hints("How many steps from the start is the box you want?", "The small number under each box is the one Python uses.", "In [\"a\", \"b\", \"c\"], number 0 is \"a\" and number 2 is \"c\".", "The first is 0. The fourth is 3. The 45 is at 2. The last, however long the list, is -1."),
    },
    confront: { finding: "spike_times[1] gave 31, the second spike. The first one sits at 0, because the number counts steps from the start.", ask: "What would you tell your assistant the number in the brackets means?" },
    explain: {
      ask: "Why might it help to think of the number as a distance?",
      keyIdeas: ["The first item is zero steps from the start", "So the last of five items is number 4", "A minus number counts back from the end", "Asking past the end gives an error"],
      sample: "The number says how far to walk from the start. You are already at the first item, so that is 0. In a list of five, the last one is 4 steps away.",
    },
    name: { term: "List and index", meaning: "A list holds several values in order, inside square brackets. An index is the number that picks one out, and it starts at 0. It works like a row of numbered lockers. But a list can grow: append adds an item to the end, and len counts them." },
    transfer: {
      prompt: "waits = [19, 14, 15, 28]. Which one gives the last wait?",
      options: [
        no("waits[4]", "counting-starts-at-one", "The first is number 0. If you count on from there, what number is the fourth?"),
        yes("waits[3]", "What is another way to ask for the last one?"),
        no("waits[28]", "position-is-value", "Does the bracket take a place in the list, or the value stored there?"),
      ],
      hints: hints("Which number does the first item have?", "Point at each wait and count: 0, 1, 2 and so on.", "In [8, 6, 7], the last item is number 2, though there are three items.", "19 is 0, 14 is 1, 15 is 2 and 28 is 3. So waits[3] is the last."),
    },
    code: [
      {
        level: "fill",
        task: "Find the wait between the first spike and the second. Then add a new spike at 95 to the end of the list.",
        starter: "spike_times = [12, 31, 45, 60, 88]\nfirst_wait = spike_times[1] - spike_times[___]\nspike_times.append(95)\nprint(first_wait, len(spike_times))\n",
        solution: "spike_times = [12, 31, 45, 60, 88]\nfirst_wait = spike_times[1] - spike_times[0]\nspike_times.append(95)\nprint(first_wait, len(spike_times))\n",
        notes: { "spike_times = [12, 31, 45, 60, 88]": "Stores five spike times, in order.", "first_wait = spike_times[1] - spike_times[___]": "Takes one spike time away from another, to get the wait between them.", "spike_times.append(95)": "Adds 95 to the end of the list.", "print(first_wait, len(spike_times))": "Shows the wait, and how many items the list has now." },
        tests: [
          { name: "The first wait is 19", code: "assert first_wait == 19", ask: "Which index holds the very first spike?" },
          { name: "The list has six spikes", code: "assert spike_times == [12, 31, 45, 60, 88, 95]", ask: "Is the append line still there?" },
        ],
        hints: hints("Which spike came right before the one at index 1?", "The gap needs an index, not a time.", "For prices = [5, 8], the rise is prices[1] - prices[0].", "The first spike has index 0. 31 - 12 is 19."),
      },
      {
        level: "write",
        task: "Make a list called voltages that holds -70, -65 and -58, in that order. Then store its last item under the name latest, using an index.",
        starter: "", solution: "voltages = [-70, -65, -58]\nlatest = voltages[-1]\n",
        tests: [
          { name: "The list is right", code: "assert voltages == [-70, -65, -58]", ask: "Are there square brackets around the values, and commas between them?" },
          { name: "latest is the last item", code: "assert latest == -58", ask: "Which index gives the end of the list?" },
          { name: "It uses an index", code: 'assert "voltages[" in source.replace(" ", "")', ask: "Can you take the value out of the list, and not type it again?" },
        ],
        hints: hints("What goes around a list, and what goes between its items?", "Use square brackets twice: once to make the list, once to pick from it.", "days = [\"Mon\", \"Tue\"] and then last_day = days[-1].", "Write voltages = [-70, -65, -58]. Then latest = voltages[-1], or voltages[2]."),
      },
    ],
    clue: ["c-lists", "A list keeps values in order. Its index counts steps from the start, so the first item is 0."],
  }),
  lesson({
    id: "prep-c4", title: "Doing it again", minutes: 25, nmaSource: ["W0D1_T1"],
    question: "How do you make a computer do something a thousand times?",
    scene: "The team has counts from three tries: 3, 0 and 4 [[spikes]]. They want the total. Tomorrow there will be a thousand tries. Your assistant starts typing: total = 3 + 0 + 4. \"For tomorrow,\" sighs the assistant, \"I will need a longer line. And more coffee.\"",
    predict: {
      prompt: "A loop runs total = total + count for each count in [3, 0, 4]. total starts at 0. What is it at the end?",
      options: [
        no("4, the last count", "loop-keeps-last", "Does the line store count, or something plus count?"),
        yes("7, all of them together", "What was total after the first turn?"),
        no("0, because it starts at 0", "loop-resets", "Is the line that sets total to 0 inside the loop, or before it?"),
      ],
      hints: hints("What does total remember from one turn to the next?", "Do the three turns by hand. Write down total after each.", "Drop 2 coins in a jar, then 5. The jar holds 7, not 5, because the first coins are still there.", "This is a guess, so any answer lets you continue. In the lab, you will walk through every turn."),
    },
    lab: {
      lab: "trace-loop", goal: ["answered", 5],
      task: "Step through the loop. Watch the lit line jump back up. The program waits five times for you to say what comes next.",
      hints: hints("Which value does count hold on this turn?", "Add count to the total in the box. That is the new total.", "If total is 10 and count is 2, then total = total + count stores 12.", "count starts at 3. Then total is 3, then 3 again, then 7. The list is now empty, so line 5 runs next."),
    },
    confront: { finding: "total grew from 0 to 3, stayed at 3, then reached 7. The same line ran three times, with a new count each time. Then the program moved on.", ask: "What would you change for a thousand counts?" },
    explain: {
      ask: "How would you explain a loop to someone who has never coded?",
      keyIdeas: ["It repeats the same lines", "Each turn uses the next item", "The indented lines are the ones that repeat", "When the items run out, it moves on"],
      sample: "It is like dealing with a pile of letters. Take one, do the same job, take the next. When the pile is empty, you carry on with your day.",
    },
    name: { term: "Loop", meaning: "Lines that run again for each item. The line for count in counts: takes one item at a time. The lines below it start with four spaces, called an [[indent]], and those are the ones that repeat. Use range(5) to count 0, 1, 2, 3, 4. A running track also goes round and round. But each turn of this loop brings something new." },
    transfer: {
      prompt: "for i in range(3): print(i). What does it print?",
      options: [
        no("1, 2, 3", "counting-starts-at-one", "Where did counting start in a list?"),
        yes("0, 1, 2", "How many numbers is that?"),
        no("3, three times", "loop-repeats-same", "Does i stay the same, or take the next number each turn?"),
      ],
      hints: hints("Which number does Python like to start from?", "range(3) gives three numbers, starting at 0.", "range(5) gives 0, 1, 2, 3, 4. It stops before 5.", "range(3) gives 0, then 1, then 2. The loop prints each one."),
    },
    code: [
      {
        level: "arrange",
        task: "These lines add up the waits between spikes, but they are out of order. Put them right. Only one line belongs inside the loop.",
        starter: "", solution: "waits = [19, 14, 15]\ntotal = 0\nfor wait in waits:\n    total = total + wait\nprint(total)\n",
        tests: [
          { name: "The total is 48", code: "assert total == 48", ask: "Does total start at 0 before the loop, and grow inside it?" },
          { name: "It prints once, at the end", code: 'assert printed.split() == ["48"]', ask: "Should the total be shown before or after the adding is done?" },
        ],
        hints: hints("Which lines must run before the loop can start?", "The line with four spaces goes right under the line that ends with a colon.", "To count sheep: first sheep = 0, then the for line, then the adding, then print.", "First waits, then total = 0. Then the for line, with the adding line below it. Last, print(total)."),
      },
      {
        level: "write",
        task: "The list counts holds spikes from four tries. Write a loop that adds them up in total. The first line is given. Do it without the ready-made sum.",
        starter: "counts = [5, 2, 0, 6]\n", solution: "counts = [5, 2, 0, 6]\ntotal = 0\nfor count in counts:\n    total = total + count\n",
        tests: [
          { name: "The total is 13", code: "assert total == 13", ask: "What should total be before the first turn, and what happens to it on each turn?" },
          { name: "It uses a loop", code: 'assert "for " in source and "sum(" not in source', ask: "Which word starts a loop?" },
        ],
        hints: hints("What do you need before the loop starts?", "Three lines: set total to 0, start the loop, then add inside it.", "For names in a list: letters = 0, then for name in names:, then letters = letters + len(name) with four spaces.", "Set total = 0. Write for count in counts: and, indented below it, total = total + count."),
      },
    ],
    clue: ["c-loops", "A loop runs the same lines for every item. A name set before it can collect a result."],
  }),
  lesson({
    id: "prep-c5", title: "Making decisions", minutes: 20, nmaSource: ["W0D2_T1"],
    question: "How does a program know when a neuron should fire?",
    scene: "Your neuron needs a rule: at -50 [[millivolts]] or higher, it fires. Your assistant writes three tests, one under the other. The first asks about -50, the second about -60, and the last catches the rest. \"At -45, two tests are true,\" says the assistant. \"So it will print twice.\"",
    predict: {
      prompt: "The program says: if the first test is true, do this. elif (else if) the second is true, do that. Both are true. What runs?",
      options: [
        no("Both parts run.", "all-true-branches-run", "If a sign says \"tea, or else coffee\", how many drinks do you get?"),
        yes("Only the first one.", "When does the second test get looked at, then?"),
        no("Neither, because Python is confused.", "ambiguity-stops-python", "Does Python read all the tests at once, or one after another?"),
      ],
      hints: hints("What does the word \"else\" suggest?", "Python goes from top to bottom. What does it do after a test passes?", "If it rains, take the bus. Else if it is cold, wear a coat and walk. When it is wet and cold, you take the bus.", "This is a guess, so any answer lets you continue. In the lab, the lit line shows what runs."),
    },
    lab: {
      lab: "which-branch", goal: ["solved", 3],
      task: "Slide the voltage. The lit line is the one that prints. Meet the three requests. Two of them are about the exact edge, where bugs love to hide.",
      hints: hints("At the edge, is the number itself let in or kept out?", "The sign >= lets the number itself in. The sign > keeps it out.", "\"Age >= 18\" lets an 18-year-old in. \"Age > 18\" makes them wait a year.", "Any voltage from -59 to -51 prints close. The lowest that prints spike is -50. The highest that prints quiet is -60."),
    },
    confront: { finding: "Only one line was ever lit. Above -50, the first test passed, and Python skipped the rest. The second test only mattered when the first had failed.", ask: "What would happen if the two tests swapped places?" },
    explain: {
      ask: "How would you describe if, elif and else to a friend?",
      keyIdeas: ["Python checks the tests from top to bottom", "The first true one wins", "The others are skipped", "else catches everything that is left"],
      sample: "It is a row of doors. You try each one in turn and go through the first that opens. If none opens, else is the way out at the end.",
    },
    name: { term: "Condition", meaning: "A question whose answer is True or False, such as voltage >= -50. A value that is True or False is called a [[Boolean]]. Two equals signs, ==, ask if things are the same, because a single = stores. A light switch also has two states. But a condition is worked out afresh each time the line runs." },
    transfer: {
      prompt: "The rule is: if voltage >= -50, the neuron fires. The voltage is exactly -50. Does it fire?",
      options: [
        yes("Yes, because >= includes the number itself.", "What would change if the sign were > instead?"),
        no("No, it has to go above -50.", "edge-is-outside", "What does the small line under the > sign add to its meaning?"),
        no("It fires half the time.", "ambiguity-stops-python", "Can a test in Python be half true?"),
      ],
      hints: hints("How would you read >= out loud?", "It means more than, or equal to. Which part of that fits here?", "A lift that takes people with height >= 120 lets in someone who is exactly 120.", "-50 is equal to -50, so voltage >= -50 is True. The neuron fires."),
    },
    code: [
      {
        level: "fill",
        task: "Count how many of these voltages reach the threshold. Fill the gap with the sign that lets -50 itself count.",
        starter: "voltages = [-62, -50, -55, -47]\nspikes = 0\nfor voltage in voltages:\n    if voltage ___ -50:\n        spikes = spikes + 1\nprint(spikes)\n",
        solution: "voltages = [-62, -50, -55, -47]\nspikes = 0\nfor voltage in voltages:\n    if voltage >= -50:\n        spikes = spikes + 1\nprint(spikes)\n",
        notes: { "voltages = [-62, -50, -55, -47]": "Four voltages to look at.", "spikes = 0": "Nothing has been counted yet.", "for voltage in voltages:": "Takes the voltages one at a time.", "if voltage ___ -50:": "Asks whether this voltage has reached the threshold.", "spikes = spikes + 1": "Runs only when the answer is True. It adds one.", "print(spikes)": "Shows the count after the loop has ended." },
        tests: [
          { name: "It counts 2", code: "assert spikes == 2", ask: "Which two voltages should count? Is -50 one of them?" },
        ],
        hints: hints("Should -50 itself be counted?", "You need the sign that means more than, or equal to.", "To count tests with 40 marks or more: if marks >= 40:", "The gap is >=. Then -50 and -47 count, which makes 2."),
      },
      {
        level: "write",
        task: "voltage is given. Store the word \"spike\" under state if voltage is -50 or higher. Otherwise, store \"rest\". Use if and else.",
        starter: "voltage = -48\n", solution: 'voltage = -48\nif voltage >= -50:\n    state = "spike"\nelse:\n    state = "rest"\n',
        tests: [
          { name: "At -48, the state is spike", code: 'assert state == "spike"', ask: "Is \"spike\" in quotes, and stored under state?" },
          { name: "Other voltages work too", code: 'for v, want in [(-50, "spike"), (-51, "rest"), (-70, "rest")]:\n    s = {}\n    exec(source.replace("voltage = -48", f"voltage = {v}", 1), s)\n    assert s["state"] == want', ask: "What does your program store when the voltage is -50? And at -51?" },
        ],
        hints: hints("Which two things could be stored, and what decides between them?", "Write an if line that ends in a colon. Its next line starts with four spaces. Then else: and one more indented line.", "if score >= 50: then result = \"pass\" below it. Then else: with result = \"try again\" below.", "Write if voltage >= -50: with state = \"spike\" below it. Then else: with state = \"rest\" below it."),
      },
    ],
    clue: ["c-decisions", "Python takes the first test that is true and skips the rest. The edge needs care: >= lets it in."],
  }),
  lesson({
    id: "prep-c6", title: "Your own tools", minutes: 25, nmaSource: ["W0D2_T1"],
    question: "How do you teach Python a trick it can repeat?",
    scene: "You keep writing the same two lines: add the push to rest, then give back the answer. Python lets you wrap them up as a tool and name it settle. Your assistant types the tool and waits. Nothing appears. \"It's broken,\" says the assistant. \"I wrote def, and it did nothing at all.\"",
    predict: {
      prompt: "The program starts with def settle(rest, push): and two lines below it. What happens when Python reaches them?",
      options: [
        no("It runs them straight away.", "def-runs-now", "What numbers would it use for rest and push?"),
        yes("It learns the recipe and runs nothing yet.", "What would make it run?"),
        no("It skips them, like a comment.", "unused-is-useless", "If it forgot them, could you use settle later?"),
      ],
      hints: hints("Does writing a recipe put dinner on the table?", "The word def is short for define.", "You show a friend how to make tea. No tea appears until you ask for a cup.", "This is a guess, so any answer lets you continue. In the lab, you will see which line runs next."),
    },
    lab: {
      lab: "trace-tool", goal: ["answered", 4],
      task: "Step through this program. Watch where the lit line jumps. The program waits four times for your answer. The boxes change when you go inside the tool.",
      hints: hints("Has anyone used the tool yet?", "When a line uses settle, the work starts at line 2, with new values in rest and push.", "def double(n): return n * 2 does nothing alone. Later, double(4) sends 4 in as n and gives back 8.", "After line 1 comes line 5. Line 5 jumps to line 2. There, end is -70 + 10, which is -60. The second time, it is -65 + 12, which is -53."),
    },
    confront: { finding: "Python went from line 1 straight to line 5. The lines inside ran only when settle was used, and they ran again, with new numbers, the second time.", ask: "What did your assistant forget to do?" },
    explain: {
      ask: "Why bother wrapping two lines into a tool?",
      keyIdeas: ["You write the steps once and use them often", "Inputs let the same steps work on new numbers", "return hands the answer back", "A good name says what it does"],
      sample: "Write the recipe once, then cook with any ingredients. If you find a mistake, you fix it in one place. And settle(-70, 10) is easier to read than the sum.",
    },
    name: {
      term: "Function", meaning: "A named set of steps. Values go in through the brackets, and [[return]] hands one back. It is the same idea as the input and output machines in Track B. Think of a coffee machine: beans in, coffee out. But a function starts fresh every time, and forgets its inner boxes when it finishes.",
      equation: {
        spoken: "Settle takes a resting voltage and a push, and gives back their sum.", numbers: "settle(-70, 10) gives -70 + 10 = -60",
        parts: [{ show: "f", means: "The name of the function. In code, ours is settle." }, "(", { show: "E", means: "The first input: the resting voltage." }, ",", { show: "I", means: "The second input: the push." }, ") = E + I"],
        code: "def settle(rest, push):\n    return rest + push",
      },
    },
    transfer: {
      prompt: "def double(n): return n * 2. Then x = double(double(3)). What is x?",
      options: [
        no("6", "first-call-only", "The inner double gives 6. Where does that 6 go next?"),
        yes("12", "Which double finishes first?"),
        no("An error, because it is used twice", "tools-wear-out", "In the lab, did settle work a second time?"),
      ],
      hints: hints("Which part would you work out first?", "Start inside: double(3). Then send that answer into the outer one.", "add_one(add_one(5)): the inner gives 6, and the outer turns 6 into 7.", "double(3) gives 6. Then double(6) gives 12."),
    },
    code: [
      {
        level: "fill",
        task: "Finish this function. It should hand back the firing rate: spikes divided by seconds. Without the last word, the answer would never leave the function.",
        starter: "def firing_rate(spikes, seconds):\n    rate = spikes / seconds\n    ___ rate\n\nprint(firing_rate(30, 2))\n",
        solution: "def firing_rate(spikes, seconds):\n    rate = spikes / seconds\n    return rate\n\nprint(firing_rate(30, 2))\n",
        notes: { "def firing_rate(spikes, seconds):": "Names the function and its two inputs.", "rate = spikes / seconds": "Works out the rate, inside the function.", "___ rate": "Should hand the rate back to whoever asked.", "print(firing_rate(30, 2))": "Uses the function, and shows what comes back." },
        tests: [
          { name: "30 spikes in 2 seconds is 15", code: "assert firing_rate(30, 2) == 15", ask: "Does the function hand its answer back?" },
          { name: "It works for other numbers", code: "assert firing_rate(8, 4) == 2", ask: "Does it use its inputs, or fixed numbers?" },
        ],
        hints: hints("Which word handed back end in the lab?", "Look at line 3 of the lab's program.", "def half(n): on one line, then return n / 2 on the next.", "The gap is return. It hands rate back, so 30 / 2 gives 15."),
      },
      {
        level: "write",
        task: "Write a function called is_spike. It takes one input, voltage. It returns True if voltage is -50 or higher, and False if not.",
        starter: "", solution: "def is_spike(voltage):\n    return voltage >= -50\n",
        tests: [
          { name: "At -45 it says True", code: "assert is_spike(-45) == True", ask: "What does your function hand back for a high voltage?" },
          { name: "At -60 it says False", code: "assert is_spike(-60) == False", ask: "Does it always hand something back, even below the line?" },
          { name: "Exactly -50 counts", code: "assert is_spike(-50) == True", ask: "Which sign lets the edge itself in?" },
        ],
        hints: hints("What goes in, and what should come back?", "The first line starts with def and ends with a colon. The next is indented and starts with return.", "def is_hot(degrees): and then return degrees > 30. The test itself is already True or False.", "Write def is_spike(voltage): and, below it with four spaces, return voltage >= -50."),
      },
    ],
    clue: ["c-functions", "A function stores steps under a name. It runs only when used, and return hands back the answer."],
  }),
  lesson({
    id: "prep-c7", title: "Drawing results", minutes: 25, nmaSource: ["W0D1_T1", "W0D2_T1"],
    question: "Can the same numbers draw two different pictures?",
    scene: "You have 21 waits between spikes, and nobody can read 21 numbers at a glance. Your assistant sorts them into bars and proudly shows the result: one wide block. \"All the waits are between 0 and 60,\" says the assistant. \"The picture shows it. Nothing interesting here.\"",
    predict: {
      prompt: "The waits stay the same, but you use more and thinner bars. What could change?",
      options: [
        no("Nothing. The same numbers give the same picture.", "one-true-picture", "If you photograph a town from space and from a street, do you see the same things?"),
        yes("A pattern could appear that the wide bar was hiding.", "Could too many bars hide it again?"),
        no("The picture gets better with every bar.", "more-bars-better", "If every bar held one single wait, what would the picture show?"),
      ],
      hints: hints("What does one wide bar hide?", "Think about where the waits sit inside the bar. Can you tell?", "A class has ten 5-year-olds and ten 60-year-old teachers. One bar from 0 to 60 hides that nobody is 30.", "This is a guess, so any answer lets you continue. In the lab, you choose the number of bars."),
    },
    lab: {
      lab: "bar-count", goal: ["solved", 2],
      task: "Slide the number of bars. First find a picture with two separate hills. Then add so many bars that the picture falls to bits.",
      hints: hints("Can you see an empty space between two groups?", "Go up slowly from 1, and watch the middle of the picture.", "Waits of 5, 6, 40 and 41 in 60 thin bars look like four crumbs. In 6 bars, they look like two groups.", "About 5 bars shows two hills. About 60 bars breaks them into bits."),
    },
    confront: { finding: "One bar hid everything. A few bars showed two hills: short waits inside a burst, and long rests between. Too many bars lost the hills again.", ask: "How would you choose the number of bars for a report?" },
    explain: {
      ask: "Why should you try more than one number of bars?",
      keyIdeas: ["Each bar counts the values that fall inside it", "Wide bars can hide a gap", "Thin bars can turn a shape into crumbs", "The numbers never change, only the view does"],
      sample: "The bars are a choice, not a fact. Try a few. If a shape shows up in several of them, it is more likely to be real.",
    },
    name: { term: "Histogram", meaning: "Bars that show how many values fall in each stretch of numbers. Each stretch is called a [[bin]]. In Python, a toolbox called [[Matplotlib]] draws it: plt.hist for bars, and plt.plot for a line. It is like sorting coins into jars. But you choose how wide each jar's opening is, and that choice shapes the picture." },
    transfer: {
      prompt: "Your graph shows voltage over time. A friend can't tell what it means. What do you add first?",
      options: [
        no("More colours", "decoration-explains", "Would colour tell your friend what the upright line measures?"),
        yes("A name and unit on each axis", "What would you write on the flat axis?"),
        no("Nothing. The shape speaks for itself.", "data-speaks", "Could the same shape be money over years?"),
      ],
      hints: hints("What did Track B tell you to read first on a graph?", "Your friend doesn't know what the two axes measure.", "A line climbs from 1 to 9. With \"Age (years)\" below and \"Height (cm)\" beside it, it starts to make sense.", "Without names, a line is only a line. Label the axes: Time (ms) below, Voltage (mV) at the side."),
    },
    code: [
      {
        level: "fill",
        task: "Draw the voltage as a line, with a name on each axis. The first line opens the drawing toolbox and gives it the short name plt. This task loads more tools, so its first run is slower.",
        packages: ["matplotlib"],
        starter: 'import matplotlib.pyplot as plt\ntimes = [0, 10, 20, 30, 40]\nvoltages = [-70, -62, -57, -54, -52]\nplt.plot(times, ___)\nplt.xlabel("Time (ms)")\nplt.ylabel("Voltage (mV)")\n',
        solution: 'import matplotlib.pyplot as plt\ntimes = [0, 10, 20, 30, 40]\nvoltages = [-70, -62, -57, -54, -52]\nplt.plot(times, voltages)\nplt.xlabel("Time (ms)")\nplt.ylabel("Voltage (mV)")\n',
        notes: { "import matplotlib.pyplot as plt": "Opens the drawing toolbox and calls it plt.", "times = [0, 10, 20, 30, 40]": "Where each point sits along the flat axis.", "voltages = [-70, -62, -57, -54, -52]": "How high each point sits.", "plt.plot(times, ___)": "Joins the points with a line. First the flat positions, then the heights.", 'plt.xlabel("Time (ms)")': "Names the flat axis, called x.", 'plt.ylabel("Voltage (mV)")': "Names the upright axis, called y." },
        tests: [
          { name: "The line shows the voltages", code: "import matplotlib.pyplot as plt\nline = plt.gca().lines[0]\nassert list(line.get_xdata()) == times and list(line.get_ydata()) == voltages", ask: "Which list holds the heights of the points?" },
          { name: "Both axes have names", code: "import matplotlib.pyplot as plt\nassert plt.gca().get_xlabel() and plt.gca().get_ylabel()", ask: "Are the two label lines still there?" },
        ],
        hints: hints("What should be on the upright axis?", "plt.plot takes the flat positions first, then the heights.", "To draw height by age: plt.plot(ages, heights).", "The gap is voltages. The line then runs from -70 up to -52."),
      },
      {
        level: "write",
        task: "The waits are given, and the toolbox is open. Draw a histogram of waits with 6 bins, using plt.hist(waits, bins=6). Name the x axis \"Wait (ms)\".",
        packages: ["matplotlib"],
        starter: "import matplotlib.pyplot as plt\nwaits = [4, 6, 6, 7, 8, 9, 11, 40, 43, 47]\n",
        solution: 'import matplotlib.pyplot as plt\nwaits = [4, 6, 6, 7, 8, 9, 11, 40, 43, 47]\nplt.hist(waits, bins=6)\nplt.xlabel("Wait (ms)")\n',
        tests: [
          { name: "There are 6 bars that hold every wait", code: "import matplotlib.pyplot as plt\nbars = plt.gca().patches\nassert len(bars) == 6 and sum(b.get_height() for b in bars) == 10", ask: "Did you give plt.hist the waits, and tell it bins=6?" },
          { name: "The x axis has its name", code: 'import matplotlib.pyplot as plt\nassert plt.gca().get_xlabel() == "Wait (ms)"', ask: "Which line names the flat axis? Is the text exactly Wait (ms)?" },
        ],
        hints: hints("Which two commands do you need?", "One line draws the bars. The next names the axis.", "For ages: plt.hist(ages, bins=10), then plt.xlabel(\"Age (years)\").", "Add plt.hist(waits, bins=6) and then plt.xlabel(\"Wait (ms)\")."),
      },
    ],
    clue: ["c-drawing", "A picture of data depends on choices. Try several bin counts, and name both axes."],
  }),
];
