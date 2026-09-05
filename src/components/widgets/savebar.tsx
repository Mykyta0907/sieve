import { Button } from "../ui/button.tsx";
interface SaveBarProps {
  message: string;
  cancelLabel: string;
  saveLabel: string;
  saving?: boolean;
  onCancel: () => void;
  onSave: () => void;
}

export function SaveBar({
  message,
  cancelLabel,
  saveLabel,
  saving,
  onCancel,
  onSave,
}: SaveBarProps) {
  return (
      <div className="sticky bottom-4 z-20 flex items-center justify-between gap-4 py-3 pr-3 pl-5 bg-gray-100 border border-gray-300 rounded-lg shadow-lg motion-safe:animate-[savebar-in_190ms_ease-out] dark:bg-neutral-800 dark:border-neutral-600">
        <span className="text-sm text-gray-500 dark:text-neutral-400">{ message }</span>
        <div className="flex gap-2">
          <Button variant="ghost" onClick={ onCancel }>
            { cancelLabel }
          </Button>
          <Button variant="primary" loading={ saving } onClick={ onSave }>
            { saveLabel }
          </Button>
        </div>
      </div>
  );
}
