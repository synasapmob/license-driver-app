/** The slug of a mock exam, which keeps its answers hidden until it is handed in. */
export const EXAM_SLUG = "thi-thu";

/** Asks before handing in a paper that is not complete yet. */
export const confirmHandIn = (left: number) =>
  left === 0 || window.confirm(`Còn ${left} câu chưa làm. Nộp bài luôn?`);
