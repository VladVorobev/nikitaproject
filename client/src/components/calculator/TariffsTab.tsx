import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { RotateCcw, Save } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { useTariffs } from "@/contexts/TariffsContext";
import { DEFAULT_TARIFFS, getTariffItems, TARIFF_FIELDS, TARIFF_YEAR, type TariffKey } from "@/lib/tariffs";
import { normalizeNumber } from "@/lib/calculations";
import { toast } from "sonner";
import { GlassCard } from "./GlassCard";

export function TariffsTab() {
  const { tariffs, isCustom, updateTariff, resetTariffs } = useTariffs();
  const [draft, setDraft] = useState<Record<TariffKey, string>>(() =>
    Object.fromEntries(
      TARIFF_FIELDS.map(f => [f.key, String(tariffs[f.key])])
    ) as Record<TariffKey, string>
  );

  const syncDraftFromTariffs = () => {
    setDraft(
      Object.fromEntries(
        TARIFF_FIELDS.map(f => [f.key, String(tariffs[f.key])])
      ) as Record<TariffKey, string>
    );
  };

  useEffect(() => {
    syncDraftFromTariffs();
  }, [tariffs]);

  const applyAll = () => {
    let ok = true;
    for (const field of TARIFF_FIELDS) {
      const raw = normalizeNumber(draft[field.key]);
      const num = parseFloat(raw);
      if (isNaN(num) || num < 0) {
        ok = false;
        break;
      }
      updateTariff(field.key, num);
    }
    if (ok) toast.success("Тарифы применены к расчётам");
    else toast.error("Проверьте значения тарифов");
  };

  const items = getTariffItems(tariffs);

  return (
    <GlassCard>
      <Card className="border-0 shadow-none bg-transparent">
        <CardHeader>
          <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
            <div>
              <CardTitle className="text-xl">Тарифы</CardTitle>
              <CardDescription className="mt-1">
                Настройте ставки (BYN) под ваш дом · база {TARIFF_YEAR}
              </CardDescription>
            </div>
            <div className="flex flex-wrap gap-2">
              {isCustom && (
                <Badge variant="secondary" className="animate-in fade-in">
                  Изменены
                </Badge>
              )}
              <Button variant="outline" size="sm" onClick={resetTariffs}>
                <RotateCcw className="w-4 h-4 mr-1" />
                Сбросить
              </Button>
              <Button size="sm" onClick={applyAll}>
                <Save className="w-4 h-4 mr-1" />
                Применить
              </Button>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto -mx-1">
            <table className="w-full text-sm min-w-[520px]">
              <thead>
                <tr className="border-b border-border/60">
                  <th className="text-left py-3 px-3 font-medium">Услуга</th>
                  <th className="text-left py-3 px-3 font-medium">Ед.</th>
                  <th className="text-right py-3 px-3 font-medium w-36">Тариф (BYN)</th>
                  <th className="text-left py-3 px-3 font-medium hidden md:table-cell">
                    Примечание
                  </th>
                </tr>
              </thead>
              <tbody>
                {TARIFF_FIELDS.map((field, i) => {
                  const isChanged = tariffs[field.key] !== DEFAULT_TARIFFS[field.key];
                  return (
                    <motion.tr
                      key={field.key}
                      initial={{ opacity: 0, x: -8 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: i * 0.03, duration: 0.3 }}
                      className={`border-b border-border/40 ${isChanged ? "bg-primary/5" : ""}`}
                    >
                      <td className="py-2.5 px-3 font-medium">{field.name}</td>
                      <td className="py-2.5 px-3 text-muted-foreground">{field.unit}</td>
                      <td className="py-2.5 px-3">
                        <Input
                          type="text"
                          inputMode="decimal"
                          className="h-9 text-right font-mono ml-auto max-w-[120px]"
                          value={draft[field.key]}
                          onChange={e =>
                            setDraft(prev => ({
                              ...prev,
                              [field.key]: normalizeNumber(e.target.value),
                            }))
                          }
                          onBlur={() => {
                            const num = parseFloat(draft[field.key]);
                            if (!isNaN(num) && num >= 0) updateTariff(field.key, num);
                            syncDraftFromTariffs();
                          }}
                        />
                      </td>
                      <td className="py-2.5 px-3 text-muted-foreground hidden md:table-cell">
                        {field.note}
                      </td>
                    </motion.tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          <p className="text-xs text-muted-foreground mt-6 leading-relaxed">
            Изменения сохраняются в браузере. После правки нажмите «Применить» или уходите с поля
            (blur). Активные тарифы:{" "}
            {items.slice(0, 3).map(i => `${i.name} — ${i.rate}`).join("; ")}…
          </p>
        </CardContent>
      </Card>
    </GlassCard>
  );
}
