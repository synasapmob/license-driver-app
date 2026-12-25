import { Link } from "react-router";

interface SectionListProps {
  basePath: string;
  sections: { slug: string; label: string; title: string; range: string }[];
}

export function SectionList({ basePath, sections }: SectionListProps) {
  return (
    <ul className="divide-y divide-line overflow-hidden rounded-lg border-2 border-frame bg-white">
      {sections.map((section) => (
        <li key={section.slug}>
          <Link
            to={`${basePath}/${section.slug}`}
            className="grid gap-x-6 gap-y-3 px-5 py-4 hover:bg-cell sm:grid-cols-[6.5rem_minmax(0,1fr)] sm:items-center"
          >
            <span className="font-title text-xl font-bold text-frame">
              {section.label}
            </span>

            <span className="space-y-1">
              <span className="block text-lg leading-snug font-bold">
                {section.title}
              </span>

              <span className="block text-muted">{section.range}</span>
            </span>
          </Link>
        </li>
      ))}
    </ul>
  );
}
