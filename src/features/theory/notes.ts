import noteData from "../../data/notes.json";

/** What helps to remember a question, by its id. Questions that are easy to mix up share one. */
export const notes = new Map(
  noteData.flatMap(({ questions, note }) => questions.map((id) => [id, note] as const)),
);
