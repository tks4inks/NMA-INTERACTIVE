import { z } from "zod";

/** A project at research level. Its Python notebook is in research/notebooks/<file>.ipynb. */
export const Project = z.object({
  file: z.string().regex(/^(c\d{2}|s\d|finale)_[a-z_]+$/),
  title: z.string().min(1),
  /** What the learner does, in one or two sentences. */
  does: z.string().min(1),
  canDo: z.array(z.string().min(1)).min(2).max(4),
  /** What to know first. */
  first: z.string().min(1),
  data: z.enum(["Real data", "Simulated data", "Real and simulated data"]),
});

export type Project = z.infer<typeof Project>;
