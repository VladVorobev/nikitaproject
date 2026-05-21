import type { UseCalculatorReturn } from "@/hooks/useCalculator";
import { formatBYN } from "@/lib/format";

export function StickyTotalBar({
  total,
  livePreview,
}: {
  total: number;
  livePreview: UseCalculatorReturn["livePreview"];
}) {
  const displayTotal = livePreview?.total ?? total;
  if (!displayTotal || displayTotal <= 0) return null;

  return (
    <div className="fixed bottom-0 left-0 right-0 z-40 border-t bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/80 p-3 shadow-lg md:hidden no-print print:hidden">
      <div className="flex items-center justify-between max-w-6xl mx-auto">
        <span className="text-sm text-muted-foreground">
          {livePreview && !total ? "Предпросмотр" : "Итого"}
        </span>
        <span className="text-lg font-bold font-mono text-primary">
          {formatBYN(displayTotal)}
        </span>
      </div>
    </div>
  );
}
