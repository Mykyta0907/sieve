
interface PageHeadProps {
  title: string;
  subtitle?: string;
}

export function PageHead({ title, subtitle }: PageHeadProps) {
  return (
      <header className="flex items-end justify-between gap-4 flex-wrap">
      <div>
          <h1 className="text-2xl sm:text-3xl font-semibold tracking-tight">{ title }</h1>
  { subtitle ? (
      <p className="mt-1 text-sm text-gray-500 dark:text-neutral-400">{ subtitle }</p>
  ) : null }
  </div>
  </header>
);
}
