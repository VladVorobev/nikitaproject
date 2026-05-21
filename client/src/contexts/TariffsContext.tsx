import React, { createContext, useCallback, useContext, useMemo, useState } from "react";
import { toast } from "sonner";
import {
  DEFAULT_TARIFFS,
  isCustomTariffs,
  loadTariffs,
  saveTariffs,
  type TariffKey,
  type TariffRates,
} from "@/lib/tariffs";

interface TariffsContextType {
  tariffs: TariffRates;
  isCustom: boolean;
  updateTariff: (key: TariffKey, value: number) => void;
  resetTariffs: () => void;
}

const TariffsContext = createContext<TariffsContextType | undefined>(undefined);

export function TariffsProvider({ children }: { children: React.ReactNode }) {
  const [tariffs, setTariffs] = useState<TariffRates>(() => loadTariffs());

  const updateTariff = useCallback((key: TariffKey, value: number) => {
    if (isNaN(value) || value < 0) {
      toast.error("Тариф должен быть неотрицательным числом");
      return;
    }
    setTariffs(prev => {
      const next = { ...prev, [key]: value };
      saveTariffs(next);
      return next;
    });
  }, []);

  const resetTariffs = useCallback(() => {
    const defaults = { ...DEFAULT_TARIFFS };
    setTariffs(defaults);
    saveTariffs(defaults);
    toast.success("Тарифы сброшены к значениям по умолчанию");
  }, []);

  const value = useMemo(
    () => ({
      tariffs,
      isCustom: isCustomTariffs(tariffs),
      updateTariff,
      resetTariffs,
    }),
    [tariffs, updateTariff, resetTariffs]
  );

  return <TariffsContext.Provider value={value}>{children}</TariffsContext.Provider>;
}

export function useTariffs() {
  const ctx = useContext(TariffsContext);
  if (!ctx) throw new Error("useTariffs must be used within TariffsProvider");
  return ctx;
}
