import { z } from "zod";

const question = z.string().refine((s) => s.trim().endsWith("?"), "must be a question");
const tutorialId = z.string().regex(/^W\dD\d_T\d{1,2}$/);

/** Nothing opens until it is built. Later phases change this to "open". */
const status = z.enum(["not-open", "open"]).default("not-open");

const Lesson = z.object({
  id: z.string().regex(/^[A-G]\d{1,2}$/),
  title: z.string().min(1),
  canDo: z.string().min(1),
  nmaSource: z.array(tutorialId),
});

export const Track = z
  .object({
    id: z.string().regex(/^prep-[a-g]$/),
    letter: z.string().length(1),
    title: z.string().min(1),
    startsFrom: z.string().min(1),
    status,
    lessons: z.array(Lesson).min(1),
  })
  .superRefine((track, ctx) => {
    track.lessons.forEach((lesson, i) => {
      if (lesson.id !== `${track.letter}${i + 1}`)
        ctx.addIssue({ code: "custom", message: `${track.id}: lesson ${lesson.id} is out of order` });
      // Tracks B and G are additions with no NMA source.
      if (!lesson.nmaSource.length && !["B", "G"].includes(track.letter))
        ctx.addIssue({ code: "custom", message: `${lesson.id}: needs an NMA source` });
    });
  });

export const Case = z.object({
  id: z.string().regex(/^c\d{2}$/),
  number: z.number().int().positive(),
  act: z.number().int().min(1).max(4),
  title: question,
  nmaDay: z.string().regex(/^W\dD\d$/),
  nmaTopic: z.string().min(1),
  nmaSource: z.array(tutorialId).min(1),
  coldCases: z.array(tutorialId),
  status,
  investigations: z.array(question).min(2).max(5),
});

export type Track = z.infer<typeof Track>;
export type TrackInput = z.input<typeof Track>;
export type Case = z.infer<typeof Case>;
export type CaseInput = z.input<typeof Case>;
