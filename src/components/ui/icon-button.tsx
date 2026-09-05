import type { ButtonHTMLAttributes } from "react";
import { Icon, type IconName } from "./icon.tsx";
import { cx } from "../../lib/cx.ts";


interface IconButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  icon: IconName;
  label: string;
}

export function IconButton({ icon, label, className, ...rest }: IconButtonProps) {
  return (
      <button
          type="button"
          className={ cx(
              "inline-flex items-center justify-center size-8 rounded-md text-gray-500 transition-colors duration-150 ease-out hover:bg-gray-100 hover:text-gray-900 disabled:opacity-45 disabled:cursor-not-allowed dark:text-neutral-400 dark:hover:bg-neutral-800 dark:hover:text-neutral-100",
              className,
          ) }
          title={ label }
          { ...rest }
      >
        <Icon name={ icon } />
        <span className="sr-only">{ label }</span>
      </button>
  );
}
