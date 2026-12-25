import { useNavigate } from "react-router";

import { Button } from "../../components/button";
import { Flex } from "../../components/layout";
import { SectionList } from "../../components/section-list";
import { EXAM_SLUG } from "../../lib/exam";
import { paperSize } from "../../lib/licence";
import { newSeed } from "../../lib/shuffle";
import { useLicence } from "../../lib/use-licence";
import { poolOf, RANDOM_SLUG, theorySections } from "./sections";

export function TheoryPage() {
  const navigate = useNavigate();
  const licence = useLicence();

  return (
    <div className="mx-auto max-w-5xl space-y-6 p-4 lg:p-8">
      <header className="space-y-1">
        <Flex className="flex-wrap items-center justify-between gap-x-4 gap-y-2">
          <h1 className="font-title text-4xl font-bold text-frame">Lý thuyết</h1>

          <Flex className="gap-2">
            <Button
              tone="primary"
              onClick={() =>
                navigate(`/ly-thuyet/${RANDOM_SLUG}?luot=${newSeed()}`)
              }
            >
              Luyện tập (Ngẫu nhiên)
            </Button>

            <Button
              onClick={() => navigate(`/ly-thuyet/${EXAM_SLUG}?luot=${newSeed()}`)}
            >
              Thi thử
            </Button>
          </Flex>
        </Flex>

        <p className="text-muted">
          Học {poolOf(licence).length} câu, đề thi {paperSize(licence)} câu, đạt{" "}
          {licence.passMark} để đậu.
        </p>
      </header>

      <SectionList basePath="/ly-thuyet" sections={theorySections(licence)} />
    </div>
  );
}
