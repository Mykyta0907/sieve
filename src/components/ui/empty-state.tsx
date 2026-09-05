import { Icon, type IconName } from "./icon.tsx";
import type { ReactNode } from "react";


interface EmptyStateProps {
  icon: IconName;
  title: string;
  body: string;
  hint?: string;
  action?: ReactNode;
}

export function EmptyState({ icon, title, body, hint, action }: EmptyStateProps) {
  return (
      <div className="flex flex-col items-center gap-3 text-center px-6 py-12">
      <span className="grid place-items-center size-11 rounded-lg bg-gray-100 border border-gray-200 text-gray-500 dark:bg-neutral-800 dark:border-neutral-700 dark:text-neutral-400">
        <Icon name={ icon } size={ 20 } />
      </span>
        <h3 className="text-base font-semibold">{ title }</h3>
        <p className="text-sm text-gray-500 max-w-[46ch] text-pretty dark:text-neutral-400">{ body }</p>
        { hint ? <p className="text-xs text-gray-400 dark:text-neutral-500">{ hint }</p> : null }
        { action ? <div>{ action }</div> : null }
      </div>
  );
}