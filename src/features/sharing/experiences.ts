import experiences from "../../data/experiences.json";
import type { Licence } from "../../lib/licence";

export type Experience = (typeof experiences)[number];

export const experienceOf = (licence: Licence): Experience | undefined =>
  experiences.find((experience) => experience.licence === licence.id);
