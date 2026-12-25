import { useNavigate } from "react-router";

import { Button } from "../../components/button";
import { Flex } from "../../components/layout";
import { SectionList } from "../../components/section-list";
import { EXAM_SLUG } from "../../lib/exam";
import { newSeed } from "../../lib/shuffle";
import {
  playable,
  RANDOM_SLUG,
  simulations,
  simulationSections,
} from "./sections";

export function SimulationPage() {
  const navigate = useNavigate();

  return (
    <div className="mx-auto max-w-5xl space-y-6 p-4 lg:p-8">
      <header className="space-y-1">
        <Flex className="flex-wrap items-center justify-between gap-x-4 gap-y-2">
          <h1 className="font-title text-4xl font-bold text-frame">Mô phỏng</h1>

          <Flex className="gap-2">
            <Button
              tone="primary"
              onClick={() => navigate(`/mo-phong/${RANDOM_SLUG}?luot=${newSeed()}`)}
            >
              Luyện tập (Ngẫu nhiên)
            </Button>

            <Button
              onClick={() => navigate(`/mo-phong/${EXAM_SLUG}?luot=${newSeed()}`)}
            >
              Thi thử
            </Button>
          </Flex>
        </Flex>

        <p className="text-muted">
          Bấm phím SPACE ngay khi thấy nguy hiểm, bấm phím mũi tên phải để qua
          tình huống kế.
        </p>
      </header>

      {playable.length < simulations.length && (
        <p className="rounded-md border border-question bg-white px-4 py-3">
          Mới có video cho {playable.length}/{simulations.length} tình huống.
        </p>
      )}

      <SectionList basePath="/mo-phong" sections={simulationSections} />
    </div>
  );
}
