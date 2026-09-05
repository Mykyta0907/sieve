import type { InputHTMLAttributes, SelectHTMLAttributes, TextareaHTMLAttributes } from "react";
import { cx } from "../../lib/cx.ts";
import { Icon } from "./icon.tsx";


const FIELD_CONTROL =
    "w-full h-9 rounded-md border border-gray-300 bg-white px-3 text-sm text-gray-900 transition-colors duration-150 ease-out hover:border-gray-400 focus-visible:border-amber-500 focus-visible:outline-offset-1 dark:border-neutral-700 dark:bg-black dark:text-neutral-50 dark:hover:border-neutral-600";

export function Input({ className, ...rest }: InputHTMLAttributes<HTMLInputElement>) {
  return <input className={ cx(FIELD_CONTROL, className) } { ...rest } />;
}



export function Textarea({
  className,
  ...rest
}: TextareaHTMLAttributes<HTMLTextAreaElement>) {
  return (
      <textarea
          className={ cx(FIELD_CONTROL, "h-auto py-3 leading-snug font-sans resize-y", className) }
          { ...rest }
      />
  );
}

export function Select({
  className,
  children,
  ...rest
}: SelectHTMLAttributes<HTMLSelectElement>) {
  return (
      <span className="relative block">
      <select
          className={ cx(FIELD_CONTROL, "appearance-none pr-8 cursor-pointer", className) }
          { ...rest }
      >
        { children }
      </select>
      <Icon
          name="chevron"
          className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-gray-500 dark:text-neutral-400"
          size={ 14 }
      />
    </span>
  );
}