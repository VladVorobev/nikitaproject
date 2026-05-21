import { RotateCcw, X } from "lucide-react";
import { Button } from "@/components/ui/button";

export function DraftRestoreBanner({
  onRestore,
  onDismiss,
}: {
  onRestore: () => void;
  onDismiss: () => void;
}) {
  return (
    <div className="mb-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-lg border border-amber-200 bg-amber-50 dark:border-amber-900 dark:bg-amber-950/40 px-4 py-3 no-print">
      <p className="text-sm">
        Найден несохранённый черновик формы. Восстановить?
      </p>
      <div className="flex gap-2 shrink-0">
        <Button size="sm" variant="default" onClick={onRestore}>
          <RotateCcw className="w-4 h-4 mr-1" />
          Восстановить
        </Button>
        <Button size="sm" variant="ghost" onClick={onDismiss} aria-label="Скрыть">
          <X className="w-4 h-4" />
        </Button>
      </div>
    </div>
  );
}
