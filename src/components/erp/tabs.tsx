import type { ReactNode } from "react";

export function WorkspaceTabs({ sections }: { sections: { id: string; label: string; content: ReactNode }[] }) {
  return (
    <div className="space-y-4">
      <div className="flex gap-2 overflow-x-auto border-b border-zinc-200 dark:border-zinc-800">
        {sections.map((section) => (
          <a key={section.id} href={`#${section.id}`} className="whitespace-nowrap border-b-2 border-transparent px-3 py-2 text-sm font-medium text-zinc-500 transition hover:border-zinc-300 hover:text-zinc-950 dark:text-zinc-400 dark:hover:border-zinc-700 dark:hover:text-zinc-100">
            {section.label}
          </a>
        ))}
      </div>
      {sections.map((section) => (
        <section key={section.id} id={section.id} className="scroll-mt-20">
          {section.content}
        </section>
      ))}
    </div>
  );
}
