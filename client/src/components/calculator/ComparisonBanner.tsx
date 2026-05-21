import { TrendingDown, TrendingUp } from "lucide-react";
import type { UseCalculatorReturn } from "@/hooks/useCalculator";

export function ComparisonBanner({ comparison }: { comparison: NonNullable<UseCalculatorReturn["comparison"]> }) {
  const up = comparison.diff > 0;
  const Icon = up ? TrendingUp : TrendingDown;

  return (
    <div
      className={`mb-6 rounded-lg border p-4 flex flex-wrap items-center gap-3 no-print ${
        up ? "border-amber-200 bg-amber-50 dark:border-amber-900 dark:bg-amber-950/40" : "border-emerald-200 bg-emerald-50 dark:border-emerald-900 dark:bg-emerald-950/40"
      }`}
    >
      <Icon className={`w-5 h-5 ${up ? "text-amber-600" : "text-emerald-600"}`} />
      <div className="text-sm">
        <p className="font-medium">
          Сравнение с расчётом от {comparison.date}
        </p>
        <p className="text-muted-foreground mt-0.5">
          Было: {comparison.previousTotal.toFixed(2)} BYN → сейчас:{" "}
          {(comparison.previousTotal + comparison.diff).toFixed(2)} BYN
        </p>
        <p className={`font-mono mt-1 ${up ? "text-amber-700 dark:text-amber-400" : "text-emerald-700 dark:text-emerald-400"}`}>
          {up ? "+" : ""}
          {comparison.diff.toFixed(2)} BYN ({comparison.pct >= 0 ? "+" : ""}
          {comparison.pct.toFixed(1)}%)
        </p>
      </div>
    </div>
  );
}
