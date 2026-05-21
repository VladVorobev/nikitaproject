import { useMemo, useRef, useState } from "react";
import {
  Download,
  GitCompare,
  Copy,
  Search,
  Trash2,
  Upload,
  FileUp,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import type { UseCalculatorReturn } from "@/hooks/useCalculator";
import { formatBYN } from "@/lib/format";
import { GlassCard } from "./GlassCard";

export function HistoryTab({
  savedCalculations,
  compareWith,
  onLoad,
  onDelete,
  onCompare,
  onDuplicate,
  onExportJson,
  onImportJson,
  onClearAll,
}: {
  savedCalculations: UseCalculatorReturn["savedCalculations"];
  compareWith: UseCalculatorReturn["compareWith"];
  onLoad: UseCalculatorReturn["loadCalculation"];
  onDelete: UseCalculatorReturn["deleteSavedCalculation"];
  onCompare: UseCalculatorReturn["setCompareTarget"];
  onDuplicate: UseCalculatorReturn["duplicateCalculation"];
  onExportJson: () => void;
  onImportJson: (file: File) => void;
  onClearAll: () => void;
}) {
  const [query, setQuery] = useState("");
  const fileRef = useRef<HTMLInputElement>(null);

  const filtered = useMemo(() => {
    const list = [...savedCalculations].reverse();
    const q = query.trim().toLowerCase();
    if (!q) return list;
    return list.filter(
      c =>
        c.label?.toLowerCase().includes(q) ||
        c.date.toLowerCase().includes(q) ||
        c.area.includes(q) ||
        c.totalAmount.toFixed(2).includes(q)
    );
  }, [savedCalculations, query]);

  if (savedCalculations.length === 0) {
    return (
      <GlassCard>
      <Card className="border-0 shadow-none bg-transparent">
        <CardContent className="py-12 text-center text-muted-foreground space-y-4">
          <p>История пуста. Выполните расчёт и нажмите «Сохранить».</p>
          <div>
            <input
              ref={fileRef}
              type="file"
              accept="application/json,.json"
              className="hidden"
              onChange={e => {
                const f = e.target.files?.[0];
                if (f) onImportJson(f);
                e.target.value = "";
              }}
            />
            <Button variant="outline" size="sm" onClick={() => fileRef.current?.click()}>
              <FileUp className="w-4 h-4 mr-2" />
              Импорт из файла
            </Button>
          </div>
        </CardContent>
      </Card>
      </GlassCard>
    );
  }

  return (
    <GlassCard>
    <Card className="border-0 shadow-none bg-transparent">
      <CardHeader>
        <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
          <div>
            <CardTitle>История расчётов</CardTitle>
            <CardDescription>
              В браузере: {savedCalculations.length} записей
            </CardDescription>
          </div>
          <div className="flex flex-wrap gap-2">
            <Button variant="outline" size="sm" onClick={onExportJson}>
              <Download className="w-4 h-4 mr-1" />
              Экспорт JSON
            </Button>
            <input
              ref={fileRef}
              type="file"
              accept="application/json,.json"
              className="hidden"
              onChange={e => {
                const f = e.target.files?.[0];
                if (f) onImportJson(f);
                e.target.value = "";
              }}
            />
            <Button variant="outline" size="sm" onClick={() => fileRef.current?.click()}>
              <FileUp className="w-4 h-4 mr-1" />
              Импорт
            </Button>
            <AlertDialog>
              <AlertDialogTrigger asChild>
                <Button variant="destructive" size="sm">
                  <Trash2 className="w-4 h-4 mr-1" />
                  Очистить всё
                </Button>
              </AlertDialogTrigger>
              <AlertDialogContent>
                <AlertDialogHeader>
                  <AlertDialogTitle>Удалить всю историю?</AlertDialogTitle>
                  <AlertDialogDescription>
                    Все сохранённые расчёты будут удалены из браузера. Это действие нельзя отменить.
                  </AlertDialogDescription>
                </AlertDialogHeader>
                <AlertDialogFooter>
                  <AlertDialogCancel>Отмена</AlertDialogCancel>
                  <AlertDialogAction onClick={onClearAll}>Удалить</AlertDialogAction>
                </AlertDialogFooter>
              </AlertDialogContent>
            </AlertDialog>
          </div>
        </div>
        <div className="relative mt-2">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input
            placeholder="Поиск по названию, дате, сумме..."
            value={query}
            onChange={e => setQuery(e.target.value)}
            className="pl-9"
          />
        </div>
      </CardHeader>
      <CardContent className="space-y-3">
        {filtered.length === 0 ? (
          <p className="text-center text-muted-foreground py-6">Ничего не найдено</p>
        ) : (
          filtered.map(calc => (
            <div
              key={calc.id}
              className={`flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-3 border rounded-lg hover:bg-muted/50 ${
                compareWith?.id === calc.id ? "ring-2 ring-primary" : ""
              }`}
            >
              <div>
                {calc.label && (
                  <p className="font-semibold text-primary">{calc.label}</p>
                )}
                <p className="font-medium">
                  {calc.housingType === "apartment" ? "Квартира" : "Дом"} · {calc.area} м² ·{" "}
                  {calc.residents} чел.
                </p>
                <p className="text-sm text-muted-foreground">{calc.date}</p>
                <p className="text-sm font-mono">{formatBYN(calc.totalAmount)}</p>
              </div>
              <div className="flex flex-wrap gap-2">
                <Button size="sm" variant="default" onClick={() => onLoad(calc)}>
                  <Upload className="w-4 h-4 mr-1" />
                  Открыть
                </Button>
                <Button size="sm" variant="outline" onClick={() => onCompare(calc)}>
                  <GitCompare className="w-4 h-4 mr-1" />
                  Сравнить
                </Button>
                <Button size="sm" variant="outline" onClick={() => onDuplicate(calc)}>
                  <Copy className="w-4 h-4 mr-1" />
                  Дублировать
                </Button>
                <Button
                  size="sm"
                  variant="ghost"
                  onClick={() => onDelete(calc.id)}
                  aria-label="Удалить"
                >
                  <Trash2 className="w-4 h-4" />
                </Button>
              </div>
            </div>
          ))
        )}
      </CardContent>
    </Card>
    </GlassCard>
  );
}
