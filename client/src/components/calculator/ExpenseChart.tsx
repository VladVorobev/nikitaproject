import { Cell, Pie, PieChart } from "recharts";
import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
  type ChartConfig,
} from "@/components/ui/chart";
import type { CalculationResult } from "@/lib/types";

const CHART_COLORS = [
  "#3b82f6",
  "#6366f1",
  "#8b5cf6",
  "#a855f7",
  "#ec4899",
  "#f43f5e",
  "#f97316",
  "#14b8a6",
];

interface ExpenseChartProps {
  results: CalculationResult[];
  total: number;
}

export function ExpenseChart({ results, total }: ExpenseChartProps) {
  if (results.length === 0 || total <= 0) return null;

  const chartData = results.map((r, i) => ({
    name: r.service,
    value: r.amount,
    fill: CHART_COLORS[i % CHART_COLORS.length],
  }));

  const config = chartData.reduce((acc, item) => {
    acc[item.name] = { label: item.name, color: item.fill };
    return acc;
  }, {} as ChartConfig);

  return (
    <div className="grid md:grid-cols-2 gap-6 items-center">
      <ChartContainer config={config} className="mx-auto aspect-square max-h-[280px]">
        <PieChart>
          <ChartTooltip content={<ChartTooltipContent hideLabel />} />
          <Pie
            data={chartData}
            dataKey="value"
            nameKey="name"
            cx="50%"
            cy="50%"
            innerRadius={50}
            outerRadius={90}
            paddingAngle={2}
          >
            {chartData.map((entry, index) => (
              <Cell key={`cell-${index}`} fill={entry.fill} />
            ))}
          </Pie>
        </PieChart>
      </ChartContainer>
      <ul className="space-y-2 text-sm">
        {results.map((r, i) => {
          const pct = ((r.amount / total) * 100).toFixed(1);
          return (
            <li key={r.service} className="flex items-center gap-2 justify-between">
              <span className="flex items-center gap-2 min-w-0">
                <span
                  className="w-3 h-3 rounded-full shrink-0"
                  style={{ background: CHART_COLORS[i % CHART_COLORS.length] }}
                />
                <span className="truncate">{r.service}</span>
              </span>
              <span className="font-mono shrink-0 text-muted-foreground">
                {pct}% · {r.amount.toFixed(2)}
              </span>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
