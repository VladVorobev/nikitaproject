import { motion } from "framer-motion";
import {
  Copy,
  Download,
  Printer,
  Save,
  Share2,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import type { UseCalculatorReturn } from "@/hooks/useCalculator";
import { formatBYN } from "@/lib/format";
import { ExpenseChart } from "./ExpenseChart";

type Calc = UseCalculatorReturn;

export function ResultsSection({
  showResults,
  results,
  totalAmount,
  stats,
  saveLabel,
  onSaveLabelChange,
  onSave,
  onCopy,
  onCopyTotal,
  onShare,
  onExport,
  onPrint,
}: {
  showResults: boolean;
  results: Calc["results"];
  totalAmount: number;
  stats: Calc["stats"];
  saveLabel: string;
  onSaveLabelChange: (v: string) => void;
  onSave: () => void;
  onCopy: () => void;
  onCopyTotal: () => void;
  onShare: () => void;
  onExport: () => void;
  onPrint: () => void;
}) {
  if (!showResults) return null;

  const maxService = stats.maxItem?.service;

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35 }}
    >
      <Card className="glass-card mb-6 print:shadow-none border-0 bg-transparent" id="results-print">
        <CardHeader>
          <CardTitle>Результаты расчёта</CardTitle>
          <CardDescription>Детализация коммунальных платежей</CardDescription>
        </CardHeader>
        <CardContent>
          {(stats.perSqm != null || stats.perPerson != null) && (
            <div className="flex flex-wrap gap-3 mb-4 no-print">
              {stats.perSqm != null && (
                <Badge variant="secondary" className="font-mono">
                  {formatBYN(stats.perSqm)} / м²
                </Badge>
              )}
              {stats.perPerson != null && (
                <Badge variant="secondary" className="font-mono">
                  {formatBYN(stats.perPerson)} / чел.
                </Badge>
              )}
            </div>
          )}

          <ExpenseChart results={results} total={totalAmount} />

          <div className="overflow-x-auto mt-6">
            <table className="w-full">
              <thead>
                <tr className="border-b">
                  <th className="text-left py-3 px-4">Услуга</th>
                  <th className="text-left py-3 px-4">Формула</th>
                  <th className="text-right py-3 px-4">Сумма (BYN)</th>
                </tr>
              </thead>
              <tbody>
                {results.map((result, index) => {
                  const isMax = result.service === maxService;
                  return (
                    <tr
                      key={index}
                      className={`border-b hover:bg-muted/50 ${isMax ? "bg-primary/5" : ""}`}
                    >
                      <td className="py-3 px-4 font-medium">
                        {result.service}
                        {isMax && (
                          <Badge className="ml-2 text-[10px] px-1.5 py-0" variant="default">
                            макс.
                          </Badge>
                        )}
                      </td>
                      <td className="py-3 px-4 text-sm text-muted-foreground">
                        {result.formula}
                      </td>
                      <td className="py-3 px-4 text-right font-mono">
                        {result.amount.toFixed(2)}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
              <tfoot>
                <tr className="bg-primary/10 font-bold">
                  <td colSpan={2} className="py-4 px-4 text-lg">
                    Итого к оплате:
                  </td>
                  <td className="py-4 px-4 text-right text-lg font-mono text-primary">
                    {formatBYN(totalAmount)}
                  </td>
                </tr>
              </tfoot>
            </table>
          </div>

          <div className="mt-6 space-y-3 no-print">
            <div className="max-w-sm">
              <Label htmlFor="save-label" className="text-sm">
                Название при сохранении
              </Label>
              <Input
                id="save-label"
                value={saveLabel}
                onChange={e => onSaveLabelChange(e.target.value)}
                placeholder="Май 2026"
                className="mt-1.5"
              />
            </div>
            <div className="flex flex-wrap gap-3">
              <Button onClick={onSave} variant="outline">
                <Save className="w-4 h-4 mr-2" />
                Сохранить
              </Button>
              <Button onClick={onCopyTotal} variant="outline">
                <Copy className="w-4 h-4 mr-2" />
                Копировать сумму
              </Button>
              <Button onClick={onCopy} variant="outline">
                <Copy className="w-4 h-4 mr-2" />
                Копировать всё
              </Button>
              <Button onClick={onShare} variant="outline">
                <Share2 className="w-4 h-4 mr-2" />
                Поделиться
              </Button>
              <Button onClick={onExport} variant="outline">
                <Download className="w-4 h-4 mr-2" />
                Скачать HTML
              </Button>
              <Button onClick={onPrint} variant="outline">
                <Printer className="w-4 h-4 mr-2" />
                Печать
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>
    </motion.div>
  );
}
