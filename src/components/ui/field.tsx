import { type ReactNode } from "react";
import { cx } from "../../lib/cx.ts";
import { useId } from "react";


interface FieldProps {
  label: string;
  hint?: ReactNode;
  hideLabel?: boolean;
  children: (id: string) => ReactNode;
  className?: string;
}

export function Field({ label, hint, hideLabel, children, className }: FieldProps) {
  const id = useId();
  return (
      <div className={ cx("flex flex-col gap-2", className) }>
        <label
            className={ cx(
                "text-sm font-medium text-gray-500 dark:text-neutral-400",
                hideLabel && "sr-only",
            ) }
            htmlFor={ id }
        >
          { label }
        </label>
        { children(id) }
        { hint ? <p className="text-xs text-gray-400 dark:text-neutral-500">{ hint }</p> : null }
      </div>
  );
}
