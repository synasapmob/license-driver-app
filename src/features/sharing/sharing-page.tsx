import type { Experience } from "./experiences";

interface SharingPageProps {
  experience: Experience;
}

export function SharingPage({ experience }: SharingPageProps) {
  return (
    <div className="mx-auto max-w-5xl space-y-6 p-4 lg:p-8">
      <header className="space-y-1">
        <h1 className="font-title text-4xl font-bold text-frame">Chia sẻ</h1>

        <p className="text-muted">{experience.intro}</p>
      </header>

      <ol className="divide-y divide-line rounded-lg border-2 border-frame bg-white">
        {experience.steps.map(({ title, points }, index) => (
          <li
            key={title}
            className="grid gap-x-6 gap-y-2 px-5 py-4 md:grid-cols-[13rem_minmax(0,1fr)]"
          >
            <h2 className="font-title text-xl leading-snug font-bold text-frame">
              {index + 1}. {title}
            </h2>

            <ul className="list-disc space-y-1.5 pl-5 text-lg leading-snug marker:text-frame">
              {points.map((point) => (
                <li key={point}>{point}</li>
              ))}
            </ul>
          </li>
        ))}
      </ol>
    </div>
  );
}
