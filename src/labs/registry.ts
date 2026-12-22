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
import { ErrorClinic } from "./error-clinic/Lab";
import { PickFromList } from "./pick-from-list/Lab";
import { WhichBranch } from "./which-branch/Lab";
import { BarCount } from "./bar-count/Lab";
import { StepTheVoltage } from "./step-the-voltage/Lab";
import { CutASlice } from "./cut-a-slice/Lab";
import { RowsAndColumns } from "./rows-and-columns/Lab";
import { NoisyRaster } from "./noisy-raster/Lab";
import { RestPeriod } from "./rest-period/Lab";
import { BugHunt } from "./bug-hunt/Lab";
import { Blueprint } from "./blueprint/Lab";
import type { LabSpec } from "./make";
import { labsD } from "./d/labs";
import { labsE } from "./e/labs";
import { labsF } from "./f/labs";
import { labsG } from "./g/labs";
import { labsC01 } from "./cases/c01";
import { labsC04 } from "./cases/c04";
import { labsC05 } from "./cases/c05";
import { labsC06 } from "./cases/c06";
import { labsC07 } from "./cases/c07";
import { labsC08 } from "./cases/c08";
import { labsC09 } from "./cases/c09";
import { labsC10 } from "./cases/c10";
import { labsC11 } from "./cases/c11";
import { labsC12 } from "./cases/c12";
import { labsC13 } from "./cases/c13";
import { labsC14 } from "./cases/c14";
import { labsC15 } from "./cases/c15";
import { labsFinale } from "./finale/labs";
import { labsC03 } from "./cases/c03";
import { labsC02 } from "./cases/c02";
import { tracerFor } from "./tracer/Lab";

/** A lab calls `report` with its numbers whenever the learner changes something. */
export type LabProps = { report: (metrics: Record<string, number>) => void };

/** `best` is the furthest each number can go, so a test can prove that every goal is reachable. */
export const labs: Record<string, { Lab: ComponentType<LabProps>; best: Record<string, number>; spec?: LabSpec }> = {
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
  "error-clinic": { Lab: ErrorClinic, best: { solved: 4 } },
  "pick-from-list": { Lab: PickFromList, best: { solved: 4 } },
  "which-branch": { Lab: WhichBranch, best: { solved: 3 } },
  "bar-count": { Lab: BarCount, best: { solved: 2 } },
  "step-the-voltage": { Lab: StepTheVoltage, best: { solved: 3 } },
  "cut-a-slice": { Lab: CutASlice, best: { solved: 3 } },
  "rows-and-columns": { Lab: RowsAndColumns, best: { solved: 3 } },
  "noisy-raster": { Lab: NoisyRaster, best: { solved: 3 } },
  "rest-period": { Lab: RestPeriod, best: { solved: 2 } },
  "bug-hunt": { Lab: BugHunt, best: { solved: 3 } },
  "blueprint": { Lab: Blueprint, best: { solved: 3 } },
  "trace-names": { Lab: tracerFor("names"), best: { answered: 4 } },
  "trace-loop": { Lab: tracerFor("loop"), best: { answered: 5 } },
  "trace-tool": { Lab: tracerFor("tool"), best: { answered: 4 } },
  ...labsD,
  ...labsE,
  ...labsF,
  ...labsG,
  ...labsC01,
  ...labsC02,
  ...labsC03,
  ...labsC04,
  ...labsC05,
  ...labsC06,
  ...labsC07,
  ...labsC08,
  ...labsC09,
  ...labsC10,
  ...labsC11,
  ...labsC12,
  ...labsC13,
  ...labsC14,
  ...labsC15,
  ...labsFinale,
};
