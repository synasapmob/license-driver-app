import { Navigate, Route, Routes } from "react-router";

import { Sidebar } from "./components/sidebar";
import { experienceOf } from "./features/sharing/experiences";
import { SharingPage } from "./features/sharing/sharing-page";
import { SimulationPage } from "./features/simulation/simulation-page";
import { SimulationSessionRoute } from "./features/simulation/simulation-session";
import { TheoryPage } from "./features/theory/theory-page";
import { TheorySessionRoute } from "./features/theory/theory-session";
import { useLicence } from "./lib/use-licence";

export function App() {
  const licence = useLicence();
  const experience = experienceOf(licence);

  return (
    <div className="min-h-dvh lg:grid lg:grid-cols-[17rem_minmax(0,1fr)]">
      <Sidebar />

      <main className="min-w-0">
        <Routes>
          <Route path="/ly-thuyet" element={<TheoryPage />} />
          <Route path="/ly-thuyet/:slug" element={<TheorySessionRoute />} />

          {licence.hasSimulation && (
            <>
              <Route path="/mo-phong" element={<SimulationPage />} />
              <Route path="/mo-phong/:slug" element={<SimulationSessionRoute />} />
            </>
          )}

          {experience && (
            <Route
              path="/chia-se"
              element={<SharingPage experience={experience} />}
            />
          )}

          <Route path="*" element={<Navigate to="/ly-thuyet" replace />} />
        </Routes>
      </main>
    </div>
  );
}
