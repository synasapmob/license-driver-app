import { existsSync } from "node:fs";
import { expect, test } from "vitest";

import {
  findTheorySection,
  poolOf,
  questions,
  RANDOM_SLUG,
  theorySections,
} from "../features/theory/sections";
import { simulations, simulationSections } from "../features/simulation/sections";
import { licences, paperSize } from "../lib/licence";
import experiences from "./experiences.json";
import notes from "./notes.json";

test("the bank holds questions 1 to 600, each with one valid answer", () => {
  expect(questions.map(({ id }) => id)).toEqual(
    Array.from({ length: 600 }, (_, index) => index + 1),
  );

  for (const { answers, correct, text } of questions) {
    expect(text).not.toBe("");
    expect(answers.length).toBeGreaterThanOrEqual(2);
    expect(answers.every(Boolean)).toBe(true);
    expect(answers[correct - 1]).toBeDefined();
  }
});

test("every picture exists on disk", () => {
  const missing = questions
    .flatMap(({ images }) => images)
    .filter((name) => !existsSync(`public/questions/${name}`));

  expect(missing).toEqual([]);
});

test("every class has the questions and critical ones that 2262 lists", () => {
  expect(
    Object.fromEntries(
      licences.map((licence) => [
        licence.id,
        theorySections(licence).map((section) => section.questions.length),
      ]),
    ),
  ).toEqual({
    a1: [100, 10, 15, 90, 35, 20],
    b: [180, 25, 58, 37, 185, 115, 60],
  });
});

test("the simulations match the sizes of their official chapters", () => {
  expect(simulations).toHaveLength(120);
  expect(simulationSections.map((section) => section.simulations.length)).toEqual(
    [29, 14, 20, 10, 17, 30],
  );
});

test("a question has at most one note, in a few short lines", () => {
  const ids = notes.flatMap((group) => group.questions);

  expect(new Set(ids).size).toBe(ids.length);
  expect(ids.every((id) => questions[id - 1]?.id === id)).toBe(true);

  const tooLong = notes.filter(({ note }) => {
    const lines = note.split("\n");

    return lines.length > 5 || lines.some((line) => !line || line.length > 120);
  });
  expect(tooLong).toEqual([]);
});

test("every simulation has a scoring window of a plausible length", () => {
  const broken = simulations.filter(({ window: scoring }) => {
    const [start, end] = scoring ?? [0, 0];

    return start < 3 || end - start < 1.5 || end - start > 8;
  });

  expect(broken).toEqual([]);
});

test("every experience belongs to a class in the app", () => {
  const ids = licences.map(({ id }) => id);

  expect(experiences.filter(({ licence }) => !ids.includes(licence))).toEqual([]);
});

test("a random round has no repeats and depends only on its seed", () => {
  for (const licence of licences) {
    const ids = (seed: number) =>
      findTheorySection(licence, RANDOM_SLUG, seed)!.questions.map(({ id }) => id);

    expect(new Set(ids(7)).size).toBe(paperSize(licence));
    expect(ids(7)).toEqual(ids(7));
    expect(ids(7)).not.toEqual(ids(8));
  }
});

// Next to the critical question: chapters 1, 2, 3 with 4, 5 and 6.
test.each([
  ["a1", [8, 1, 1, 8, 6]],
  ["b", [8, 1, 2, 9, 9]],
])("a random round for %s is a real paper", (id, shares) => {
  const licence = licences.find((item) => item.id === id)!;
  const pool = new Set(poolOf(licence));

  for (let seed = 0; seed < 200; seed++) {
    const paper = findTheorySection(licence, RANDOM_SLUG, seed)!.questions;
    const ordinary = paper.filter((item) => !licence.criticalIds.has(item.id));
    const count = (...chapters: number[]) =>
      ordinary.filter(({ chapter }) => chapters.includes(chapter)).length;

    expect([count(1), count(2), count(3, 4), count(5), count(6)]).toEqual(shares);
    expect(paper.length - ordinary.length).toBe(1);
    expect(paper.every((question) => pool.has(question))).toBe(true);

    // Book order puts theory first, then signs, then layouts.
    expect(paper).toEqual([...paper].sort((a, b) => a.id - b.id));
  }
});
