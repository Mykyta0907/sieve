import type { ReactNode } from "react";
import { cx } from "../../lib/cx.ts";


interface PanelProps {
  title?: ReactNode;
  description?: ReactNode;
  actions?: ReactNode;
  flush?: boolean;
  children: ReactNode;
  className?: string;
  headingLevel?: 2 | 3;
}

export function Panel({
  title,
  description,
  actions,
  flush,
  children,
  className,
  headingLevel = 2,
}: PanelProps) {
  const Heading = headingLevel === 2 ? "h2" : "h3";
  return (
      <section
          className={ cx(
              "bg-white border border-gray-200 rounded-lg dark:bg-neutral-900 dark:border-neutral-800",
              className,
          ) }
      >
        { title ? (
            <header className="flex items-start justify-between gap-4 px-5 py-4 border-b border-gray-200 dark:border-neutral-800">
              <div>
                <Heading className="text-base font-semibold">{ title }</Heading>
                { description ? (
                    <p className="mt-1 text-sm text-gray-500 max-w-[60ch] dark:text-neutral-400">
                      { description }
                    </p>
                ) : null }
              </div>
              { actions ? <div className="flex items-center gap-2">{ actions }</div> : null }
            </header>
        ) : null }
        <div className={ cx(!flush && "p-5") }>{ children }</div>
      </section>
  );
}