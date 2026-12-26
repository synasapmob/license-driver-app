import criticalIds from "../data/critical-questions.json";
import motorbike from "../data/motorbike-questions.json";

export interface Licence {
  id: string;
  label: string;
  /** What the class lets you drive, short enough for the sidebar. */
  note: string;
  minAge: number;
  /** Missing when the class studies the whole bank of 600. */
  questionIds?: ReadonlySet<number>;
  criticalIds: ReadonlySet<number>;
  /** What a paper holds next to its one critical question. */
  paper: { chapters: number[]; count: number }[];
  /** Right answers a paper needs. A wrong critical question fails it anyway. */
  passMark: number;
  /** Time for a paper. */
  minutes: number;
  hasSimulation: boolean;
}

/** Question pools and papers from 2262/CSGT-P5, in force since 1 June 2025. */
export const licences: Licence[] = [
  {
    id: "a1",
    label: "A1",
    minAge: 18,
    note: "Mô tô hai bánh đến 125 cm³",
    questionIds: new Set(motorbike.a.questions),
    criticalIds: new Set(motorbike.a.critical),
    paper: [
      { chapters: [1], count: 8 },
      { chapters: [2], count: 1 },
      { chapters: [3, 4], count: 1 },
      { chapters: [5], count: 8 },
      { chapters: [6], count: 6 },
    ],
    passMark: 21,
    minutes: 19,
    hasSimulation: false,
  },
  {
    id: "b",
    label: "B",
    minAge: 18,
    note: "Ô tô đến 8 chỗ, tải đến 3,5 tấn",
    criticalIds: new Set(criticalIds),
    paper: [
      { chapters: [1], count: 8 },
      { chapters: [2], count: 1 },
      { chapters: [3], count: 1 },
      { chapters: [4], count: 1 },
      { chapters: [5], count: 9 },
      { chapters: [6], count: 9 },
    ],
    passMark: 27,
    minutes: 20,
    hasSimulation: __HAS_VIDEOS__,
  },
];

export const paperSize = ({ paper }: Licence) =>
  paper.reduce((total, { count }) => total + count, 1);
