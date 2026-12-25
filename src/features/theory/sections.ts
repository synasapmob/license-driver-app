import questionData from "../../data/questions.json";
import { EXAM_SLUG } from "../../lib/exam";
import { type Licence, paperSize } from "../../lib/licence";
import { shuffle } from "../../lib/shuffle";

export interface Question {
  id: number;
  chapter: number;
  text: string;
  images: string[];
  answers: string[];
  /** The right answer, counted from 1. */
  correct: number;
}

export interface TheorySection {
  slug: string;
  label: string;
  title: string;
  range: string;
  questions: Question[];
}

export const RANDOM_SLUG = "ngau-nhien";

export const questions = questionData as Question[];

const chapterTitles = [
  "Quy định chung và quy tắc giao thông đường bộ",
  "Văn hóa giao thông, đạo đức người lái xe, kỹ năng phòng cháy, chữa cháy và cứu hộ, cứu nạn",
  "Kỹ thuật lái xe",
  "Cấu tạo và sửa chữa",
  "Báo hiệu đường bộ",
  "Giải thế sa hình và kỹ năng xử lý tình huống giao thông",
];

export const poolOf = ({ questionIds }: Licence) =>
  questionIds ? questions.filter(({ id }) => questionIds.has(id)) : questions;

/** The chapters keep their number from the book, so a class may skip one. */
export function theorySections(licence: Licence): TheorySection[] {
  const pool = poolOf(licence);

  const chapters = chapterTitles.flatMap((title, index) => {
    const items = pool.filter(({ chapter }) => chapter === index + 1);
    if (items.length === 0) return [];

    return {
      slug: `chuong-${index + 1}`,
      label: `Chương ${index + 1}`,
      title,
      range: `${items.length} câu`,
      questions: items,
    };
  });

  return [
    ...chapters,
    {
      slug: "diem-liet",
      label: "Điểm liệt",
      title: `${licence.criticalIds.size} câu về tình huống mất an toàn giao thông nghiêm trọng`,
      range: "Sai một câu loại này là trượt",
      questions: pool.filter(({ id }) => licence.criticalIds.has(id)),
    },
  ];
}

/** Draws a paper in book order: theory first, then signs, then road layouts. */
function drawPaper(licence: Licence, seed: number): Question[] {
  const pool = shuffle(poolOf(licence), seed);
  const critical = pool.filter(({ id }) => licence.criticalIds.has(id));
  const ordinary = pool.filter(({ id }) => !licence.criticalIds.has(id));

  return [
    critical[0],
    ...licence.paper.flatMap(({ chapters, count }) =>
      ordinary.filter(({ chapter }) => chapters.includes(chapter)).slice(0, count),
    ),
  ].sort((a, b) => a.id - b.id);
}

export function findTheorySection(
  licence: Licence,
  slug: string | undefined,
  seed: number,
): TheorySection | undefined {
  if (slug === RANDOM_SLUG || slug === EXAM_SLUG) {
    return {
      slug,
      label: slug === EXAM_SLUG ? "Thi thử" : "Luyện tập",
      title: `${paperSize(licence)} câu theo cấu trúc đề hạng ${licence.label}`,
      range: "",
      questions: drawPaper(licence, seed),
    };
  }

  return theorySections(licence).find((section) => section.slug === slug);
}
