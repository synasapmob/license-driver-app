import simulationData from "../../data/simulations.json";
import { EXAM_SLUG } from "../../lib/exam";
import { shuffle } from "../../lib/shuffle";
import type { ScoringWindow } from "./score";

export interface Simulation {
  id: number;
  chapter: number;
  title: string;
  /** Missing until the video is added, because it depends on how it was cut. */
  window?: ScoringWindow;
}

export interface SimulationSection {
  slug: string;
  label: string;
  title: string;
  range: string;
  simulations: Simulation[];
}

export const RANDOM_SLUG = "ngau-nhien";
export const RANDOM_SIZE = 10;
/** Time for a mock exam. The ten longest videos take under seven minutes. */
export const EXAM_MINUTES = 10;

export const simulations = simulationData as Simulation[];
export const playable = simulations.filter(({ window }) => window);

export const simulationSections = [
  "Giao thông trên đường phố đô thị",
  "Giao thông trên đường nông thôn",
  "Giao thông trên đường cao tốc",
  "Giao thông trên đường núi, đèo dốc",
  "Giao thông trên đường quốc lộ",
  "Tình huống hỗn hợp và tai nạn điển hình",
].map((title, index): SimulationSection => {
  const items = simulations.filter(({ chapter }) => chapter === index + 1);

  return {
    slug: `chuong-${index + 1}`,
    label: `Chương ${index + 1}`,
    title,
    range: `${items.length} câu`,
    simulations: items,
  };
});

export function findSimulationSection(slug: string | undefined, seed: number) {
  if (slug === RANDOM_SLUG || slug === EXAM_SLUG) {
    return {
      slug,
      label: slug === EXAM_SLUG ? "Thi thử" : "Luyện tập",
      title: `${RANDOM_SIZE} tình huống bất kỳ`,
      range: "",
      simulations: shuffle(
        playable.length > 0 ? playable : simulations,
        seed,
      ).slice(0, RANDOM_SIZE),
    };
  }

  return simulationSections.find((section) => section.slug === slug);
}
