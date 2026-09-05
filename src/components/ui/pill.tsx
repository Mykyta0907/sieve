import { Icon, type IconName } from "./icon.tsx";
import type { ReactNode } from "react";
import { cx } from "../../lib/cx.ts";


export type PillTone = "neutral" | "ok" | "warn" | "bad" | "accent"

const PILL_TONE: Record<PillTone, string> = {
  neutral: "bg-gray-100 border-gray-200 text-gray-600 dark:bg-neutral-800 dark:border-neutral-700 dark:text-neutral-300",
  ok: "bg-green-50 border-green-200 text-green-700 dark:bg-green-950 dark:border-green-900 dark:text-green-400",
  warn: "bg-amber-50 border-amber-200 text-amber-700 dark:bg-amber-950 dark:border-amber-900 dark:text-amber-400",
  bad: "bg-red-50 border-red-200 text-red-700 dark:bg-red-950 dark:border-red-900 dark:text-red-400",
  accent: "bg-blue-50 border-blue-200 text-blue-700 dark:bg-blue-950 dark:border-blue-900 dark:text-blue-400",
};

interface PillProps {
  tone?: PillTone;
  icon?: IconName;
  mono?: boolean;
  children: ReactNode;
  className?: string;
  title?: string;
}

export function Pill({ tone = "neutral", icon, mono, children, className, title }: PillProps) {
  return (
      <span
          className={ cx(
              "inline-flex items-center gap-1 rounded-sm border px-2 py-0.5 text-xs font-medium leading-none whitespace-nowrap",
              PILL_TONE[tone],
              mono && "font-mono text-[0.6875rem] tracking-wide",
              className,
          ) }
          title={ title }
      >
      { icon ? <Icon name={ icon } size={ 12 } /> : null }
        { children }
    </span>
  );
}

