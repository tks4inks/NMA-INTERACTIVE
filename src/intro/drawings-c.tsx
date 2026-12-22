import type { Scene } from "../engine/schema";
import { Arrow, Beside, Board, Cells, Columns, Drawer, Knob, Rows, Screen, achieve, ease, mix, paint, Pop, spring, turn } from "./kit";
import { track } from "./motion";
import { Card, Label } from "./props";
import { idea, note, type Draw } from "./stage";

const text = (x: number, y: number, words: string, size = 24, color: string = paint.ink) => <Label x={x} y={y} size={size} bold color={color}>{words}</Label>;
const waits = [4, 5, 6, 6, 7, 7, 7, 8, 8, 9, 10, 11, 12, 13, 38, 40, 42, 43, 45, 47, 51];
const spikeRows = (seed: number) => Array.from({ length: 5 }, (_, r) => Array.from({ length: 4 }, (_, i) => 0.12 + i * 0.24 + Math.sin(seed * 7 + r * 5 + i * 3) * 0.09));

/** Track C, Python from zero. */
export const drawingsC: Record<string, Record<Scene["kind"], Draw>> = {
  C1: {
    puzzle: ({ at }) => (
      <Beside notes={[note(at(0) - 1.6, "One line of code,", "then red words"), idea(at(1) - 0.2, "You broke it!")]}>
        <Screen y={70} lines={['print("Hello)', "", "SyntaxError:", "unterminated string"]} shown={at(0) < 1.4 ? 1 : 4} bad={at(0) > 1.4 ? 2 : undefined} size={24} />
      </Beside>
    ),
    principle: ({ at }) => (
      <Beside notes={[note(at(0) - 1.5, "It reads from", "top to bottom"), note(at(1) - 0.4, "It never guesses", "what you meant"), note(at(2) - 1.4, "One mark missing?", "It stops there")]}>
        <Screen y={64} lines={['print("one")', 'print("two")', 'print("three)', 'print("four")']} lit={at(2) > 0 ? undefined : turn(at(0) - 1.5, 3, 1)} bad={at(2) > 0.3 ? 2 : undefined} size={25} />
        {at(2) > 1.4 && <Pop t={at(2) - 1.4} x={262} y={206}><Label x={0} y={0} size={44} bold color={paint.glow}>"</Label></Pop>}
      </Beside>
    ),
    do: ({ t }) => {
      const line = 'print("rest"';
      const p = Math.round(track(t, [[0.8, 0], [3, 7], [4, 7], [5.4, 11]]));
      return (
        <Beside notes={[note(t - 0.6, "Read the message"), note(t - 3, "Slide to", "the fault")]}>
          <g transform="translate(24 130)">{[...line].map((c, i) => <g key={i} transform={`translate(${i * 29} 0)`}><rect width="26" height="42" rx="4" fill={i === p ? paint.amber : "#fff"} stroke="none" /><Label x={13} y={30} size={25} bold>{c}</Label></g>)}</g>
          <Knob x={64} y={250} at={p / 11} label="Pointer" />
        </Beside>
      );
    },
    achieve: achieve("Run and change code", "Write a comment", "Read an error calmly"),
  },
  C2: {
    puzzle: ({ at }) => (
      <Beside notes={[note(at(0) - 2, "A copy is made,", "then a change"), idea(at(1) - 0.2, "They are tied", "together")]}>
        <Drawer x={105} y={140} name="voltage" value={at(0) > 5 ? "-60" : "-55"} w={130} />
        <Arrow from={[178, 140]} to={[226, 140]} k={ease(at(0) - 2, 0.6)} />
        {at(0) > 2.4 && <Drawer x={300} y={140} name="after" value={at(0) > 6 ? "?" : "-55"} open={at(0) - 2.4} w={130} color={paint.mint} />}
        {at(1) > 0 && <path d="M170 174 Q202 214 234 174" stroke={paint.coral} strokeWidth="6" strokeDasharray="6 9" fill="none" strokeLinecap="round" />}
      </Beside>
    ),
    principle: ({ at }) => (
      <Beside notes={[note(at(0) - 1.6, "A name is a", "labelled box"), note(at(1) - 0.8, "= means", "store this"), note(at(2) - 0.4, "New value in,", "old value gone")]}>
        <Screen y={46} w={340} x={28} lines={[at(2) > 0 ? "push = 12" : "push = 10 + 5"]} size={29} />
        <Arrow from={[198, 134]} to={[198, 186]} k={at(2) > 0 ? ease(at(2), 0.6) : ease(at(1) - 2, 0.8)} />
        <Drawer x={198} y={232} name="push" value={at(2) > 0.6 ? "12" : "15"} open={at(2) > 0.6 ? at(2) - 0.6 : at(1) - 2.8} w={150} />
      </Beside>
    ),
    do: ({ t }) => (
      <Beside notes={[note(t - 0.6, "Run one line", "at a time"), note(t - 3, "What will each", "box hold?")]}>
        <Screen y={40} lines={["push = 15", "voltage = -70", "voltage = voltage + push"]} lit={turn(t - 0.8, 3, 1.6)} size={23} />
        <Drawer x={110} y={246} name="push" value="15" open={t - 2.2} />
        <Drawer x={280} y={246} name="voltage" value={t > 5.4 ? "?" : "-70"} open={t - 3.8} color={paint.mint} />
      </Beside>
    ),
    achieve: achieve("Store a value", "Calculate with names", "Print a tidy result"),
  },
  C3: {
    puzzle: ({ at }) => (
      <Beside notes={[note(at(0) - 0.8, "Five spike times", "in a list"), idea(at(1) - 0.2, "One means first")]}>
        <Cells x={24} y={110} values={[12, 31, 45, 60, 88]} numbers={false} size={66} shown={at(0) * 2.5} />
        <Pop t={at(0) - 3.4} x={198} y={250}>{text(0, 0, "spike_times[1]", 32, paint.plum)}</Pop>
      </Beside>
    ),
    principle: ({ at }) => {
      const steps = at(2) > 0 ? 0 : track(at(1), [[1.4, 0], [2.4, 1], [3, 1], [4, 2]]);
      return (
        <Beside notes={[note(at(0) - 0.6, "Many values,", "one name"), note(at(1) - 2.4, "Index: steps", "from the start"), note(at(2) - 1.4, "No steps yet.", "Which number?")]}>
          <Cells x={24} y={120} values={[12, 31, 45, 60, 88]} numbers={false} size={66} shown={at(0) * 2} />
          {at(1) > 1 && <g transform={`translate(${57 + steps * 72} ${104 - Math.abs(Math.sin(steps * Math.PI)) * 26})`}><path d="M0 8 L-13 -14 H13 Z" fill={paint.coral} stroke="none" /></g>}
          {at(1) > 1 && <Pop t={at(1) - 1} x={198} y={256}>{text(0, 0, at(2) > 0 ? "steps: ?" : `steps: ${Math.round(steps)}`, 32, paint.plum)}</Pop>}
        </Beside>
      );
    },
    do: ({ t }) => {
      const i = Math.round(track(t, [[1, 1], [2.6, 3], [3.6, 3], [5, 2]]));
      return (
        <Beside notes={[note(t - 0.6, "Slide the index"), note(t - 3, "Pick what the", "team needs")]}>
          <Cells x={24} y={90} values={[12, 31, 45, 60, 88]} size={66} lit={(n) => n === i} />
          <Knob x={78} y={260} at={i / 4} label="Index" />
        </Beside>
      );
    },
    achieve: achieve("Store many values", "Pick one out", "Count from zero"),
  },
  C4: {
    puzzle: ({ at }) => (
      <Beside notes={[note(at(0) - 0.6, "Three are easy"), note(at(0) - 3, "A thousand?"), idea(at(1) - 0.2, "Type a", "longer line")]}>
        {at(0) < 2.8 ? <Cells x={96} y={140} values={[3, 0, 4]} numbers={false} size={64} /> : Array.from({ length: 120 }, (_, i) => i < (at(0) - 2.8) * 70 && <rect key={i} x={24 + (i % 15) * 24} y={70 + Math.floor(i / 15) * 27} width="19" height="21" rx="3" fill={["#fff", paint.mint, paint.amber][i % 3]} stroke="none" />)}
      </Beside>
    ),
    principle: ({ at }) => {
      const i = at(2) > 0 ? 3 : turn(at(1) - 0.8, 3, 1.3);
      const going = at(1) > 0.8;
      return (
        <Beside notes={[note(at(0) - 2, "Same lines,", "again and again"), note(at(1) - 0.6, "Next item", "each time"), note(at(2) - 0.6, "A box collects", "the results")]}>
          <Cells x={40} y={52} values={["a", "b", "c"]} numbers={false} size={58} lit={(n) => going && n === i} />
          <g transform="translate(290 180)" fill="none" strokeLinecap="round"><path d="M0 -52 A52 52 0 1 1 -45 -26" stroke={paint.plum} strokeWidth="9" /><path d="M-47 -44 L-45 -24 L-26 -28" stroke={paint.plum} strokeWidth="8" /><g transform={`rotate(${at(0) * 130})`}><circle cy="-52" r="10" fill={paint.amber} /></g>{text(0, 9, "loop", 25)}</g>
          {at(2) > 0 && <Drawer x={120} y={246} name="results" value={["a", "ab", "abc"][turn(at(2) - 0.6, 3, 0.8)]} w={150} />}
        </Beside>
      );
    },
    do: ({ t }) => (
      <Beside notes={[note(t - 0.6, "Step through", "the loop"), note(t - 3, "Say what", "comes next")]}>
        <Screen y={70} lines={["total = 0", "for n in counts:", "    total = total + n", "print(total)"]} lit={[0, 1, 2, 1, 2, 1, 3][turn(t - 0.6, 7, 0.85)]} />
      </Beside>
    ),
    achieve: achieve("Write a for loop", "Trace it by hand"),
  },
  C5: {
    puzzle: ({ at }) => {
      const v = track(at(0), [[1, -70], [3, -46], [4.2, -46], [5.6, -66]]);
      const y = 290 - ((v + 80) / 40) * 220;
      return (
        <Beside notes={[note(at(0) - 1.8, "Above the line:", "fire"), note(at(0) - 4.4, "Below it:", "stay quiet"), idea(at(1) - 0.2, "Two rules fit,", "so do both")]}>
          <rect x="150" y="60" width="90" height="236" rx="16" fill="#fff" stroke="none" />
          <rect x="160" y={y} width="70" height={288 - y} rx="8" fill={v > -50 ? paint.amber : paint.teal} stroke="none" />
          <path d="M112 125 H278" stroke={paint.plum} strokeWidth="5" strokeDasharray="10 9" />
          {text(326, 132, "-50")}
        </Beside>
      );
    },
    principle: ({ at }) => {
      const k = at(1) > 0 ? ease(at(1) - 0.6, 1) : 0;
      const no = at(1) > 3;
      return (
        <Beside notes={[note(at(0) - 1.8, "True or false,", "nothing else"), note(at(1) - 0.8, "True? Take", "this path"), note(at(2) - 1.8, "And the exact", "edge?")]}>
          <g transform="translate(198 90)"><Card w={230} h={60} fill="#fff">{text(0, 9, "voltage >= -50 ?", 24)}</Card></g>
          <Arrow from={[150, 124]} to={[92, 214]} k={k} color={paint.teal} />
          <Arrow from={[246, 124]} to={[304, 214]} k={no ? ease(at(1) - 3, 0.8) : 0} color={paint.coral} />
          <Pop t={at(1) - 1.4} x={92} y={250}><Card w={120} h={56} fill={paint.mint}>{text(0, 9, "True")}</Card></Pop>
          <Pop t={at(1) - 3.6} x={304} y={250}><Card w={130} h={56} fill={paint.rose}>{text(0, 9, "ask again", 22)}</Card></Pop>
        </Beside>
      );
    },
    do: ({ t }) => {
      const k = track(t, [[0.8, 0], [3, 0.55], [4, 0.55], [5.6, 1]]);
      return (
        <Beside notes={[note(t - 0.6, "Slide the voltage"), note(t - 3, "Which line", "lights up?")]}>
          <Screen y={36} lines={["if voltage >= -50:", '    print("spike")', "else:", '    print("quiet")']} lit={k > 0.7 ? 1 : 3} />
          <Knob x={78} y={290} at={k} label="Voltage" />
        </Beside>
      );
    },
    achieve: achieve("Compare two values", "Use if and else", "Mind the edge"),
  },
  C6: {
    puzzle: ({ at }) => (
      <Beside notes={[note(at(0) - 0.8, "A new trick", "with a name"), idea(at(1) - 0.2, "It did nothing,", "so it is broken")]}>
        <Screen y={80} lines={["def settle(rest, push):", "    end = rest + push", "    return end", "", ">>> _"]} shown={1 + at(0) * 1.6} />
      </Beside>
    ),
    principle: ({ at }) => {
      const go = at(2);
      return (
        <Beside notes={[note(at(0) - 1.2, "Steps wrapped", "under one name"), note(at(1) - 1.4, "Written down,", "not yet used"), note(at(2) - 0.8, "Inputs go in,", "a result comes out")]}>
          <g transform="translate(198 190)" stroke="none">
            <rect x="-90" y="-62" width="180" height="124" rx="18" fill={paint.violet} />
            <rect x="-64" y="-38" width="128" height="76" rx="8" fill="#fff" />{text(0, 9, "settle", 30, paint.plum)}
          </g>
          {go > 0.4 && go < 3 && [["-70", -30], ["10", 26]].map(([v, dx]) => <g key={v} transform={`translate(${198 + Number(dx)} ${mix(40, 118, ease(go - 0.4, 1))})`} opacity={1 - ease(go - 1.6, 0.4)}><Card w={50} h={38} fill={paint.amber}>{text(0, 8, String(v), 21)}</Card></g>)}
          {go > 3 && <g transform={`translate(${mix(260, 340, ease(go - 3, 0.8))} 190)`}><Card w={70} h={48} fill={paint.coral}>{text(0, 9, "-60", 26, "#fff")}</Card></g>}
        </Beside>
      );
    },
    do: ({ t }) => (
      <Beside notes={[note(t - 0.6, "In, and out again"), note(t - 3, "Where does", "it jump next?")]}>
        <Screen y={70} lines={["def double(n):", "    return n * 2", "", "x = double(4)", "print(x)"]} lit={t < 4 ? [0, 3][turn(t - 0.6, 2, 1.6)] : undefined} />
        {t > 4 && <Pop t={t - 4} x={334} y={130}>{text(0, 0, "?", 54, paint.glow)}</Pop>}
      </Beside>
    ),
    achieve: achieve("Write a function", "Hand in inputs", "Get a result back"),
  },
  C7: {
    puzzle: ({ at }) => (
      <Beside notes={[note(at(0) - 0.6, "21 waits"), note(at(0) - 3, "One wide bar"), idea(at(1) - 0.2, "Nothing", "interesting here")]}>
        <Board>
          {at(0) < 2.8 ? waits.map((w, i) => i < at(0) * 10 && <Label key={i} x={58 + (i % 7) * 48} y={120 + Math.floor(i / 7) * 60} size={25} bold>{w}</Label>)
            : <Columns x={70} y={258} w={280} h={170} heights={[1]} grow={spring(at(0) - 2.8)} side="How many" bottom="Wait" />}
        </Board>
      </Beside>
    ),
    principle: ({ at }) => (
      <Beside notes={[note(at(0) - 1.4, "Each bar", "counts values"), note(at(1) - 1, "You choose", "the width"), note(at(2) - 0.6, "Name both axes")]}>
        <Board>
          <Columns x={70} y={258} w={280} h={170} heights={at(1) > 1 ? [0.3, 0.7, 1, 0.8, 0.45, 0.2] : [0.6, 1, 0.5]} grow={at(1) > 1 ? spring(at(1) - 1) : spring(at(0) - 1.2)} side={at(2) > 0.6 ? "How many" : undefined} bottom={at(2) > 1.2 ? "Height (cm)" : undefined} />
        </Board>
      </Beside>
    ),
    do: ({ t }) => {
      const n = Math.round(track(t, [[0.8, 1], [2, 2], [3, 3], [5.6, 3]]));
      return (
        <Beside notes={[note(t - 0.6, "Change the", "number of bars"), note(t - 3, "What was", "hiding?")]}>
          <Board y={24} h={214}><Columns x={70} y={196} w={280} h={140} heights={[[1], [1, 0.6], [0.9, 0.3, 0.6]][n - 1]!} bottom="Wait" side="How many" /></Board>
          <Knob x={78} y={302} at={(n - 1) / 6} label="Number of bars" />
        </Beside>
      );
    },
    achieve: achieve("Draw a line", "Draw a histogram", "Name the axes"),
  },
  C8: {
    puzzle: ({ at }) => (
      <Beside notes={[note(at(0) - 0.8, "Heading up"), note(at(0) - 3, "A tenth of the", "gap each step"), idea(at(1) - 0.2, "Ten steps, and", "we are there")]}>
        <Board>
          <path d="M60 100 H350" stroke={paint.plum} strokeWidth="4" strokeDasharray="10 8" />{text(300, 90, "goal", 21, paint.plum)}
          <circle cx="90" cy="250" r="12" fill={paint.teal} stroke="none" />
          <Arrow from={[90, 232]} to={[90, 112]} k={ease(at(0) - 1, 1.2)} color={paint.amber} />
          {at(0) > 3 && Array.from({ length: 11 }, (_, i) => <Pop key={i} t={at(0) - 3 - i * 0.08} x={150} y={250 - i * 15}><path d="M-14 0 H14" stroke={paint.ink} strokeWidth="4" /></Pop>)}
        </Board>
      </Beside>
    ),
    principle: ({ at }) => {
      const moved = at(2) > 0.6 ? ease(at(2) - 0.6, 0.8) : 0;
      const y = mix(250, 220, moved);
      return (
        <Beside notes={[note(at(0) - 1.6, "Small steps,", "one by one"), note(at(1) - 0.8, "Look at the gap"), note(at(2) - 0.6, "Move a share,", "then look again")]}>
          <Board>
            <path d="M50 100 H350" stroke={paint.plum} strokeWidth="4" strokeDasharray="10 8" />{text(304, 90, "heading here", 20, paint.plum)}
            <circle cx={mix(120, 180, moved)} cy={y} r="13" fill={paint.teal} stroke="none" />
            {at(1) > 0.8 && <><path d={`M${mix(120, 180, moved) + 34} 104 V${y}`} stroke={paint.coral} strokeWidth="6" /><Label x={mix(120, 180, moved) + 70} y={(100 + y) / 2 + 8} size={24} bold color={paint.coral}>gap</Label></>}
            {moved > 0 && <circle cx="120" cy="250" r="13" fill={paint.teal} opacity="0.35" stroke="none" />}
          </Board>
        </Beside>
      );
    },
    do: ({ t }) => (
      <Beside notes={[note(t - 0.6, "Choose the push"), note(t - 2.6, "Take the steps")]}>
        <Board y={24} h={200}><path d="M60 80 H350" stroke={paint.plum} strokeWidth="4" strokeDasharray="10 8" /><circle cx="70" cy="190" r="10" fill={paint.teal} stroke="none" />{t > 3 && text(210, 150, "?", 60, paint.coral)}</Board>
        <Knob x={78} y={292} at={track(t, [[0.8, 0], [2.4, 0.7]])} label="Push" />
      </Beside>
    ),
    achieve: achieve("Step the voltage", "Save every step"),
  },
  C9: {
    puzzle: ({ at }) => (
      <Beside notes={[note(at(0) - 0.8, "Light on for", "three boxes"), idea(at(1) - 0.2, "From 3 to 5,", "easy")]}>
        <rect x={16 + 3 * 46} y="96" width="140" height="96" rx="10" fill={paint.glow} stroke="none" opacity={ease(at(0) - 0.8)} />
        <Cells x={18} y={118} values={[2, 3, 1, 9, 12, 9, 3, 1]} size={40} />
        <Pop t={at(1) - 0.6} x={198} y={262}>{text(0, 0, "counts[3:5]", 32, paint.plum)}</Pop>
      </Beside>
    ),
    principle: ({ at }) => {
      const big = at(1) > 2.4;
      return (
        <Beside notes={[note(at(0) - 1.4, "A start", "and a stop"), note(at(1) - 2, "One change", "reaches them all"), note(at(2) - 0.6, "No loop needed")]}>
          <Cells x={40} y={130} values={[1, 2, 3, 4, 5].map((v) => (big ? v * 10 : v))} numbers={false} size={58} lit={() => big} />
          {at(1) < 0 && <><Arrow from={[70, 76]} to={[70, 122]} k={ease(at(0) - 1.6, 0.6)} /><Arrow from={[260, 76]} to={[260, 122]} k={ease(at(0) - 3, 0.6)} color={paint.coral} />{text(70, 64, "start", 22)}{at(0) > 3 && text(260, 64, "stop", 22)}</>}
          {at(1) > 1.4 && <Pop t={at(1) - 1.4} x={198} y={250}>{text(0, 0, "× 10", 38, paint.plum)}</Pop>}
        </Beside>
      );
    },
    do: ({ t }) => (
      <Beside notes={[note(t - 0.6, "Set the start", "and the stop"), note(t - 3, "Which boxes", "do you get?")]}>
        <Cells x={18} y={70} values={[2, 3, 1, 9, 12, 9, 3, 1]} size={40} />
        <Knob x={78} y={206} at={track(t, [[1, 0], [2.4, 0.4]])} label="Start at" />
        <Knob x={78} y={292} at={track(t, [[2.6, 0.2], [4, 0.75]])} label="Stop before" />
      </Beside>
    ),
    achieve: achieve("Cut out a slice", "Change it all at once", "Average it"),
  },
  C10: {
    puzzle: ({ at }) => <Beside notes={[note(at(0) - 0.6, "3 neurons,", "4 tries each"), idea(at(1) - 0.2, "Any direction", "will do")]}><Table lit={() => false} shown={at(0) * 5} /></Beside>,
    principle: ({ at }) => (
      <Beside notes={[note(at(0) - 1.4, "Rows: neurons", "Columns: tries"), note(at(1) - 0.4, "Along a row:", "one neuron"), note(at(2) - 0.4, "Down a column:", "one try")]}>
        <Table lit={(r, c) => (at(2) > 0 ? c === 2 : at(1) > 0 && r === 1)} names={at(0) > 1.4} />
      </Beside>
    ),
    do: ({ t }) => {
      const k = turn(t - 0.8, 3, 1.6);
      return <Beside notes={[note(t - 0.6, "One box, a row", "or a column"), note(t - 3, "Three questions", "to answer")]}><Table names lit={(r, c) => [r === 0 && c === 3, r === 2, c === 0][k]!} /></Beside>;
    },
    achieve: achieve("Find one number", "Average a row", "Average a column"),
  },
  C11: {
    puzzle: ({ at }) => (
      <Beside notes={[note(at(0) - 1, "Chance shakes", "every spike"), note(at(0) - 5, "Show me", "yesterday’s?"), idea(at(1) - 0.2, "Gone for ever")]}>
        <Board><g opacity={at(0) > 5 ? 0.25 : 1}><Rows x={50} y={106} w={296} rows={spikeRows(1)} drawn={at(0) / 3} /></g>{at(0) > 5 && text(198, 200, "?", 90, paint.coral)}</Board>
      </Beside>
    ),
    principle: ({ at }) => {
      const page = at(2) > 0 || at(1) > 1.6;
      return (
        <Beside notes={[note(at(0) - 1, "A rule that", "looks like chance"), note(at(1) - 0.8, "Seed: where", "it starts"), note(at(2) - 0.6, "Same page,", "same numbers")]}>
          <g transform="translate(198 180)" stroke="none">
            <path d="M0 -92 Q-90 -112 -168 -92 V92 Q-90 72 0 92 Q90 72 168 92 V-92 Q90 -112 0 -92 Z" fill="#fff" /><path d="M0 -92 V92" stroke={paint.wallDark} strokeWidth="4" />
            {["4 9 1 7", "0 3 8 8", "6 2 5 1"].map((l, i) => <Pop key={l} t={page ? Math.max(at(1) - 1.6 - i * 0.2, at(2) > 0 ? 1 : 0) : at(0) - 1 - i * 0.4} x={-84} y={-40 + i * 38}>{text(0, 0, l, 25)}</Pop>)}
            {["2 7 7 0", "9 5 3 4", "1 8 6 2"].map((l, i) => <Pop key={l} t={page ? 1 : at(0) - 2 - i * 0.4} x={84} y={-40 + i * 38}>{text(0, 0, l, 25)}</Pop>)}
            {page && <Pop t={Math.max(at(1) - 1.6, at(2) > 0 ? 1 : 0)} x={-84} y={74}><Card w={92} h={34} fill={paint.amber}>{text(0, 7, "seed 13", 20)}</Card></Pop>}
          </g>
        </Beside>
      );
    },
    do: ({ t }) => {
      const s = turn(t - 1, 5, 0.9);
      return (
        <Beside notes={[note(t - 0.6, "Add noise"), note(t - 2.6, "Hunt for", "the lost seed")]}>
          <Board y={24} h={206}><Rows x={50} y={62} w={296} rows={spikeRows(s + 2)} gap={32} /></Board>
          <Knob x={78} y={296} at={s / 9} label={`Seed: ${s + 1}`} />
        </Beside>
      );
    },
    achieve: achieve("Seed the chance", "Find the spikes", "Draw a raster"),
  },
  C12: {
    puzzle: ({ at, t }) => (
      <Beside notes={[note(at(0) - 0.8, "Push hard,", "fire non-stop"), note(at(0) - 4, "Something", "is missing"), idea(at(1) - 0.2, "Real neurons", "are lazy")]}>
        <Board>{Array.from({ length: 34 }, (_, i) => i < t * 14 && <path key={i} d={`M${40 + i * 9.6} 230 V120`} stroke={paint.coral} strokeWidth="4" strokeLinecap="round" />)}</Board>
      </Beside>
    ),
    principle: ({ at }) => (
      <Beside notes={[note(at(0) - 1, "A short rest", "after a spike"), note(at(1) - 0.6, "Loose numbers", "get mixed up"), note(at(2) - 0.8, "Labels keep", "them in order")]}>
        {at(1) < 0 ? (
          <Board>{[0, 1, 2].map((i) => at(0) > 0.6 + i && <g key={i} transform={`translate(${70 + i * 100} 0)`}><path d="M0 240 V110" stroke={paint.teal} strokeWidth="6" strokeLinecap="round" /><rect x="8" y="180" width={70 * ease(at(0) - 0.8 - i, 0.6)} height="60" rx="6" fill={paint.rose} stroke="none" />{at(0) > 1.4 + i && text(43, 217, "rest", 21)}</g>)}</Board>
        ) : (
          [["rest", "-70"], ["threshold", "-50"], ["push", "20"], ["refractory", "5"]].map(([n, v], i) => <Drawer key={n} x={110 + (i % 2) * 176} y={112 + Math.floor(i / 2) * 120} w={150} name={at(2) > 0.4 + i * 0.3 ? n! : "?"} value={v} color={[paint.amber, paint.mint, "#8fc6e8", paint.rose][i]} />)
        )}
      </Beside>
    ),
    do: ({ t }) => (
      <Beside notes={[note(t - 0.6, "Push as hard", "as you can"), note(t - 3, "Then add a rest")]}>
        <Knob x={78} y={130} at={track(t, [[0.8, 0.1], [2.4, 1]])} label="Push" />
        <Knob x={78} y={250} at={track(t, [[3, 0], [4.8, 0.7]])} label="Refractory" />
      </Beside>
    ),
    achieve: achieve("Look up by label", "Add a drawer", "Give it a rest"),
  },
  C13: {
    puzzle: ({ at }) => (
      <Beside notes={[note(at(0) - 0.8, "It runs", "with no error"), note(at(0) - 3.4, "Can the average", "be that small?"), idea(at(1) - 0.2, "No red text,", "so it is fine")]}>
        <Screen y={90} lines={["average of 20 and 30", "", ">>> 16.7"]} shown={at(0) > 2 ? 3 : 1} size={26} />
      </Beside>
    ),
    principle: ({ at }) => {
      const k = at(2) > 0 ? 4 : Math.min(4, Math.max(0, (at(1) - 0.6) * 0.9));
      return (
        <Beside notes={[note(at(0) - 1.4, "Written well,", "still wrong"), note(at(1) - 2, "Right before it,", "wrong after it"), note(at(2) - 0.6, "Find the first", "wrong value")]}>
          {["line 1", "line 2", "line 3", "line 4"].map((l, i) => (
            <g key={l} transform={`translate(70 ${76 + i * 64})`}>
              <Card w={110} h={46}>{text(0, 8, l, 23)}</Card>
              {k > i && at(1) > 0 && <Pop t={at(2) > 0 ? 1 : (k - i) * 1.1} x={200} y={0}><Card w={150} h={46} fill={i < 2 ? paint.mint : paint.rose}>{text(0, 8, i < 2 ? "right" : "wrong", 23)}</Card></Pop>}
              {i === 2 && at(2) > 0.6 && <rect x="-64" y="-31" width="346" height="62" rx="10" fill="none" stroke={paint.coral} strokeWidth="6" />}
            </g>
          ))}
        </Beside>
      );
    },
    do: ({ t }) => (
      <Beside notes={[note(t - 0.6, "Three programs,", "three bugs"), note(t - 3, "Look after", "each line")]}>
        <Screen y={50} lines={["spikes = 12", "seconds = 0.5", "rate = ...", "print(rate)"]} lit={turn(t - 0.8, 4, 1.2)} />
        <Drawer x={198} y={284} name="stored" value={["12", "0.5", "?", "?"][turn(t - 0.8, 4, 1.2)]} w={150} />
      </Beside>
    ),
    achieve: achieve("Find the first fault", "Test your code", "Read the leaflet"),
  },
  C14: {
    puzzle: ({ at }) => (
      <Beside notes={[note(at(0) - 0.6, "One works"), note(at(0) - 2.4, "Now a hundred"), idea(at(1) - 0.2, "Copy the code", "100 times")]}>
        {Array.from({ length: 100 }, (_, i) => (i === 0 || i < (at(0) - 2.4) * 60) && <circle key={i} cx={42 + (i % 10) * 35} cy={40 + Math.floor(i / 10) * 31} r="11" fill={i ? paint.cell : paint.coral} stroke="none" />)}
      </Beside>
    ),
    principle: ({ at }) => (
      <Beside notes={[note(at(0) - 0.8, "Class:", "the blueprint"), note(at(1) - 0.6, "Each one keeps", "its own values"), note(at(2) - 1.6, "Toolboxes", "you can borrow")]}>
        <g transform="translate(198 88)" stroke="none"><rect x="-120" y="-52" width="240" height="104" rx="8" fill="#2f5f9e" /><path d="M-120 -18 H120 M-120 18 H120 M-60 -52 V52 M0 -52 V52 M60 -52 V52" stroke="#6f9bd1" strokeWidth="1.5" />{text(0, 10, "Neuron", 34, "#fff")}</g>
        {at(1) > 0.4 && [["-70", 84], ["-61", 198], ["-55", 312]].map(([v, x], i) => (
          <g key={v}><Arrow from={[198, 146]} to={[Number(x), 206]} k={ease(at(1) - 0.4 - i * 0.4, 0.5)} width={4} /><Pop t={at(1) - 0.8 - i * 0.4} x={Number(x)} y={250}><circle r="38" fill={[paint.cell, paint.mint, paint.amber][i]} stroke="none" />{text(0, 9, String(v), 26)}</Pop></g>
        ))}
      </Beside>
    ),
    do: ({ t }) => (
      <Beside notes={[note(t - 0.6, "Two neurons,", "one plan"), note(t - 3, "What do", "they share?")]}>
        <Drawer x={104} y={130} name="a" value="-70" w={130} /><Drawer x={292} y={130} name="b" value="-70" w={130} color={paint.mint} />
        <Pop t={t - 2} x={104} y={262}><Card w={150} h={50} fill={paint.coral}>{text(0, 9, "a.push(5)", 25, "#fff")}</Card></Pop>
        <Arrow from={[104, 232]} to={[104, 194]} k={ease(t - 2.6, 0.6)} />
      </Beside>
    ),
    achieve: achieve("Borrow a tool", "Read a class", "Add a method"),
  },
};

/** Three neurons by four tries. */
function Table({ lit, names = false, shown = 12 }: { lit: (r: number, c: number) => boolean; names?: boolean; shown?: number }) {
  const rows = [[4, 6, 5, 5], [1, 0, 2, 1], [9, 8, 10, 9]];
  return (
    <g stroke="none">
      {rows.map((row, r) => row.map((v, c) => r * 4 + c < shown && (
        <g key={`${r}${c}`} transform={`translate(${116 + c * 66} ${96 + r * 66})`}>
          <rect width="58" height="58" rx="8" fill={lit(r, c) ? paint.teal : "#fff"} />
          <Label x={29} y={39} size={27} bold color={lit(r, c) ? "#fff" : paint.ink}>{v}</Label>
        </g>
      )))}
      {names && rows.map((_, r) => <Label key={r} x={62} y={134 + r * 66} size={20} bold>{`Neuron ${r}`}</Label>)}
      {names && rows[0]!.map((_, c) => <Label key={c} x={145 + c * 66} y={82} size={20} bold>{`Try ${c}`}</Label>)}
    </g>
  );
}
