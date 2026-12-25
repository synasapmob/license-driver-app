import type { PropsWithChildren } from "react";
import { NavLink, useLocation, useNavigate } from "react-router";
import { tv } from "tailwind-variants";

import { experienceOf } from "../features/sharing/experiences";
import { licences } from "../lib/licence";
import { saveLicence, useLicence } from "../lib/use-licence";
import { Flex } from "./layout";

const navItem = tv({
  base: "block flex-1 rounded-md px-3 py-2.5 text-lg font-bold",
  variants: {
    state: {
      active: "bg-white text-banner",
      idle: "text-white hover:bg-banner-deep",
      disabled: "cursor-not-allowed text-left text-white/45",
    },
  },
});

interface PartLinkProps extends PropsWithChildren {
  to: string;
  /** Off when the chosen class has nothing here. */
  enabled: boolean;
}

function PartLink({ to, enabled, children }: PartLinkProps) {
  if (!enabled) {
    return (
      <button disabled className={navItem({ state: "disabled" })}>
        {children}
      </button>
    );
  }

  return (
    <NavLink
      to={to}
      className={({ isActive }) => navItem({ state: isActive ? "active" : "idle" })}
    >
      {children}
    </NavLink>
  );
}

const licenceCard = tv({
  slots: {
    card: "flex flex-col rounded-md border px-2 py-1.5 text-left",
    age: "rounded-sm px-1 text-[0.6875rem] leading-4 font-bold tabular-nums",
  },
  variants: {
    active: {
      true: {
        card: "border-banner-ink bg-banner-ink text-banner-deep",
        age: "bg-banner-deep text-banner-ink",
      },
      false: {
        card: "border-white/40 text-white hover:bg-banner-deep",
        age: "bg-banner-ink text-banner-deep",
      },
    },
  },
});

export function Sidebar() {
  const licence = useLicence();
  const navigate = useNavigate();
  const { pathname } = useLocation();

  return (
    <aside className="space-y-3 bg-banner p-4 text-white lg:sticky lg:top-0 lg:h-dvh lg:space-y-5 lg:overflow-y-auto">
      <div className="space-y-2">
        <h2 className="font-bold">Hạng bằng:</h2>

        <div className="grid grid-cols-2 gap-2">
          {licences.map(({ id, label, minAge, note }) => {
            const { card, age } = licenceCard({ active: id === licence.id });

            return (
              <button
                key={id}
                aria-pressed={id === licence.id}
                className={card()}
                onClick={() => {
                  saveLicence(id);
                  // Leave the open chapter, whose questions belong to the old class.
                  navigate(`/${pathname.split("/")[1]}`);
                }}
              >
                <Flex className="items-center justify-between gap-1">
                  <span className="text-lg leading-tight font-bold">{label}</span>

                  <span className={age()}>+{minAge}</span>
                </Flex>

                <span className="text-[0.8125rem] leading-snug">{note}</span>
              </button>
            );
          })}
        </div>
      </div>

      <div className="space-y-2">
        <h2 className="font-bold">Phần thi:</h2>

        <nav className="flex gap-2 lg:flex-col">
          <PartLink to="/ly-thuyet" enabled>
            Lý thuyết
          </PartLink>

          <PartLink to="/mo-phong" enabled={licence.hasSimulation}>
            Mô phỏng
          </PartLink>

          <PartLink to="/chia-se" enabled={experienceOf(licence) !== undefined}>
            Chia sẻ
          </PartLink>
        </nav>
      </div>
    </aside>
  );
}
