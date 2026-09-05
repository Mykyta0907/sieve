import type { ButtonHTMLAttributes } from "react";
import { Icon, type IconName } from "./icon.tsx";
import { cx } from "../../lib/cx.ts";


type ButtonVariant = "primary" | "secondary" | "ghost" | "danger"

const BUTTON_VARIANT: Record<ButtonVariant, string> = {
  primary:
      "bg-amber-500 text-amber-950 font-semibold hover:bg-amber-400 active:bg-amber-600",
  secondary:
      "bg-gray-100 border border-gray-300 text-gray-900 hover:bg-gray-200 hover:border-gray-400 dark:bg-neutral-800 dark:border-neutral-700 dark:text-neutral-100 dark:hover:bg-neutral-700 dark:hover:border-neutral-600",
  ghost:
      "bg-transparent text-gray-500 hover:bg-gray-100 hover:text-gray-900 dark:text-neutral-400 dark:hover:bg-neutral-800 dark:hover:text-neutral-100",
  danger:
      "bg-transparent border border-red-300 text-red-600 hover:bg-red-50 dark:border-red-800 dark:text-red-400 dark:hover:bg-red-950",
};

const BUTTON_SIZE: Record<"sm" | "md" | "lg", string> = {
  sm: "h-8 px-3 text-sm",
  md: "h-9 px-4 text-sm",
  lg: "h-11 px-5 text-base",
};

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: "sm" | "md" | "lg";
  icon?: IconName;
  loading?: boolean;
}

export function Button({
  variant = "secondary",
  size = "md",
  icon,
  loading = false,
  disabled,
  children,
  className,
  type = "button",
  ...rest
}: ButtonProps) {
  return (
      <button
          type={ type }
          className={ cx(
              "inline-flex items-center justify-center gap-2 rounded-md font-medium whitespace-nowrap transition-colors duration-150 ease-out disabled:opacity-45 disabled:cursor-not-allowed",
              BUTTON_VARIANT[variant],
              BUTTON_SIZE[size],
              className,
          ) }
          disabled={ disabled || loading }
          { ...rest }
      >
        { loading ? (
            <Icon name="spinner" className="animate-spin motion-reduce:animate-none" />
        ) : icon ? (
            <Icon name={ icon } />
        ) : null }
        { children }
      </button>
  );
}
