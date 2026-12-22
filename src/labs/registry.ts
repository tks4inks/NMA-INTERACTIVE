import type { ComponentType } from "react";
import { ChooseATool } from "./choose-a-tool/Lab";
import { FaintPictures } from "./faint-pictures/Lab";
import { GoAndStop } from "./go-and-stop/Lab";
import { HalveAndDouble } from "./halve-and-double/Lab";
import { LetterMachine } from "./letter-machine/Lab";
import { MysteryMachines } from "./mystery-machines/Lab";
import { PlanTheDay } from "./plan-the-day/Lab";
import { PowersOfTen } from "./powers-of-ten/Lab";
import { SpikeThreshold } from "./spike-threshold/Lab";
import { StretchedAxis } from "./stretched-axis/Lab";
import { SumBoxes } from "./sum-boxes/Lab";
import { TiltedStripes } from "./tilted-stripes/Lab";
import { VoltageMeter } from "./voltage-meter/Lab";
import { ZoomLevels } from "./zoom-levels/Lab";

/** A lab calls `report` with its numbers whenever the learner changes something. */
export type LabProps = { report: (metrics: Record<string, number>) => void };

/** `best` is the furthest each number can go, so a test can prove that every goal is reachable. */
export const labs: Record<string, { Lab: ComponentType<LabProps>; best: Record<string, number> }> = {
  "zoom-levels": { Lab: ZoomLevels, best: { placed: 5 } },
  "spike-threshold": { Lab: SpikeThreshold, best: { spikes: 9 } },
  "go-and-stop": { Lab: GoAndStop, best: { blocked: 9 } },
  "faint-pictures": { Lab: FaintPictures, best: { tested: 6 } },
  "plan-the-day": { Lab: PlanTheDay, best: { inPlace: 6 } },
  "choose-a-tool": { Lab: ChooseATool, best: { solved: 5 } },
  "tilted-stripes": { Lab: TiltedStripes, best: { found: 1 } },
  "voltage-meter": { Lab: VoltageMeter, best: { solved: 5 } },
  "powers-of-ten": { Lab: PowersOfTen, best: { solved: 5 } },
  "letter-machine": { Lab: LetterMachine, best: { solved: 4 } },
  "stretched-axis": { Lab: StretchedAxis, best: { seen: 2 } },
  "mystery-machines": { Lab: MysteryMachines, best: { named: 3 } },
  "halve-and-double": { Lab: HalveAndDouble, best: { seen: 3 } },
  "sum-boxes": { Lab: SumBoxes, best: { solved: 4 } },
};
