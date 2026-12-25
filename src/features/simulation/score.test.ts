import { expect, test } from "vitest";

import { scorePress } from "./score";

test.each([
  [undefined, 0],
  [9.9, 0],
  [10, 5],
  [10.9, 5],
  [11.1, 4],
  [12.1, 3],
  [13.1, 2],
  [14.1, 1],
  [15, 1],
  [15.1, 0],
])("a press at %s scores %i in a window from 10 to 15", (pressedAt, score) => {
  expect(scorePress(pressedAt, [10, 15])).toBe(score);
});
