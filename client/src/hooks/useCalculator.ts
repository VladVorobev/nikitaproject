import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { toast } from "sonner";
import {
  STORAGE_KEY,
  buildExportHtml,
  calculateUtilities,
  emptyMeterReadings,
  formatResultsText,
  normalizeNumber,
  validateInputs,
} from "@/lib/calculations";
import { formatBYN, formatMonthLabel } from "@/lib/format";
import { useTariffs } from "@/contexts/TariffsContext";
import { HOUSING_PRESETS } from "@/lib/presets";
import type {
  CalculationResult,
  CalculatorFormState,
  ElectricityMode,
  FixedServices,
  HousingType,
  MeterInputMode,
  MeterReadings,
  SavedCalculation,
} from "@/lib/types";

export const DRAFT_KEY = "calculator_draft";

const defaultFixedServices: FixedServices = {
  heating: true,
  maintenance: true,
  capitalRepair: true,
  elevator: true,
  antenna: true,
  waste: true,
};

function getFormState(
  partial: Partial<CalculatorFormState> & {
    housingType?: HousingType;
    area?: string;
    residents?: string;
    electricityMode?: ElectricityMode;
    meterInputMode?: MeterInputMode;
    meterReadings?: MeterReadings;
    meterPrevious?: MeterReadings;
    fixedServices?: FixedServices;
  }
): CalculatorFormState {
  return {
    housingType: partial.housingType ?? "apartment",
    area: partial.area ?? "",
    residents: partial.residents ?? "1",
    electricityMode: partial.electricityMode ?? "single",
    meterInputMode: partial.meterInputMode ?? "consumption",
    meterReadings: partial.meterReadings ?? emptyMeterReadings(),
    meterPrevious: partial.meterPrevious ?? emptyMeterReadings(),
    fixedServices: partial.fixedServices ?? { ...defaultFixedServices },
  };
}

export function useCalculator() {
  const { tariffs } = useTariffs();
  const [housingType, setHousingType] = useState<HousingType>("apartment");
  const [area, setArea] = useState("");
  const [residents, setResidents] = useState("1");
  const [electricityMode, setElectricityMode] = useState<ElectricityMode>("single");
  const [meterInputMode, setMeterInputMode] = useState<MeterInputMode>("consumption");
  const [meterReadings, setMeterReadings] = useState<MeterReadings>(emptyMeterReadings());
  const [meterPrevious, setMeterPrevious] = useState<MeterReadings>(emptyMeterReadings());
  const [fixedServices, setFixedServices] = useState<FixedServices>({ ...defaultFixedServices });

  const [results, setResults] = useState<CalculationResult[]>([]);
  const [totalAmount, setTotalAmount] = useState(0);
  const [showResults, setShowResults] = useState(false);
  const [savedCalculations, setSavedCalculations] = useState<SavedCalculation[]>([]);
  const [validationErrors, setValidationErrors] = useState<string[]>([]);
  const [compareWith, setCompareWith] = useState<SavedCalculation | null>(null);
  const [saveLabel, setSaveLabel] = useState("");
  const [draftAvailable, setDraftAvailable] = useState(false);
  const draftChecked = useRef(false);

  const formState = useMemo<CalculatorFormState>(
    () => ({
      housingType,
      area,
      residents,
      electricityMode,
      meterInputMode,
      meterReadings,
      meterPrevious,
      fixedServices,
    }),
    [
      housingType,
      area,
      residents,
      electricityMode,
      meterInputMode,
      meterReadings,
      meterPrevious,
      fixedServices,
    ]
  );

  const applyFormState = useCallback((state: CalculatorFormState) => {
    setHousingType(state.housingType);
    setArea(state.area);
    setResidents(state.residents);
    setElectricityMode(state.electricityMode);
    setMeterInputMode(state.meterInputMode);
    setMeterReadings(state.meterReadings);
    setMeterPrevious(state.meterPrevious);
    setFixedServices(state.fixedServices);
  }, []);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      const saved: SavedCalculation[] = raw ? JSON.parse(raw) : [];
      setSavedCalculations(Array.isArray(saved) ? saved : []);
    } catch {
      setSavedCalculations([]);
    }

    if (!draftChecked.current) {
      draftChecked.current = true;
      try {
        const draft = sessionStorage.getItem(DRAFT_KEY);
        if (draft) setDraftAvailable(true);
      } catch {
        /* ignore */
      }
    }
  }, []);

  useEffect(() => {
    const hasData =
      area.trim() !== "" ||
      Object.values(meterReadings).some(v => v.trim() !== "") ||
      Object.values(meterPrevious).some(v => v.trim() !== "");

    if (!hasData) return;

    const timer = setTimeout(() => {
      try {
        sessionStorage.setItem(DRAFT_KEY, JSON.stringify(formState));
      } catch {
        /* quota */
      }
    }, 600);

    return () => clearTimeout(timer);
  }, [formState, area, meterReadings, meterPrevious]);

  const livePreview = useMemo(() => {
    if (!area || parseFloat(area) <= 0) return null;
    const previewErrors = validateInputs(formState, { strict: false });
    if (previewErrors.length > 0) return null;
    const { results: previewResults, total } = calculateUtilities(formState, tariffs);
    if (previewResults.length === 0) return null;
    return { total, count: previewResults.length };
  }, [formState, area, tariffs]);

  const comparison = useMemo(() => {
    if (!compareWith || !showResults) return null;
    const diff = totalAmount - compareWith.totalAmount;
    const pct =
      compareWith.totalAmount > 0 ? (diff / compareWith.totalAmount) * 100 : 0;
    return { diff, pct, previousTotal: compareWith.totalAmount, date: compareWith.date };
  }, [compareWith, showResults, totalAmount]);

  const handleMeterChange = useCallback(
    (field: keyof MeterReadings, value: string, target: "current" | "previous" = "current") => {
      const normalized = normalizeNumber(value);
      if (target === "previous") {
        setMeterPrevious(prev => ({ ...prev, [field]: normalized }));
      } else {
        setMeterReadings(prev => ({ ...prev, [field]: normalized }));
      }
    },
    []
  );

  const handleServiceToggle = useCallback((service: keyof FixedServices) => {
    setFixedServices(prev => ({ ...prev, [service]: !prev[service] }));
  }, []);

  const runCalculation = useCallback(() => {
    const errors = validateInputs(formState);
    setValidationErrors(errors);
    if (errors.length > 0) {
      toast.error(`Ошибки: ${errors.join("; ")}`);
      return;
    }
    const { results: calcResults, total, errors: calcErrors } = calculateUtilities(
      formState,
      tariffs
    );
    if (calcErrors.length > 0) {
      setValidationErrors(calcErrors);
      return;
    }
    setResults(calcResults);
    setTotalAmount(total);
    setShowResults(true);
    setValidationErrors([]);
    toast.success("Расчёт выполнен");
    requestAnimationFrame(() => {
      document.getElementById("results-print")?.scrollIntoView({ behavior: "smooth", block: "start" });
    });
  }, [formState, tariffs]);

  useEffect(() => {
    if (!showResults) return;
    const { results: calcResults, total, errors } = calculateUtilities(formState, tariffs);
    if (errors.length === 0 && calcResults.length > 0) {
      setResults(calcResults);
      setTotalAmount(total);
    }
  }, [tariffs]);

  const hadResults = useRef(false);
  useEffect(() => {
    if (showResults && !hadResults.current) {
      setSaveLabel(formatMonthLabel());
    }
    hadResults.current = showResults;
  }, [showResults]);

  const applyPreset = useCallback((presetId: string) => {
    const preset = HOUSING_PRESETS.find(p => p.id === presetId);
    if (!preset) return;
    const next = getFormState({ ...formState, ...preset.state });
    setHousingType(next.housingType);
    setArea(next.area);
    setResidents(next.residents);
    if (preset.state.electricityMode) setElectricityMode(next.electricityMode);
    if (preset.state.meterReadings) setMeterReadings(next.meterReadings);
    if (preset.state.fixedServices) setFixedServices(next.fixedServices);
    toast.success(`Пресет «${preset.label}» применён`);
  }, [formState]);

  const autoFillForm = useCallback(() => {
    setArea("65.5");
    setResidents("2");
    setMeterReadings({
      coldWater: "15.5",
      hotWater: "8.3",
      electricity: "250",
      electricityDay: "150",
      electricityNight: "100",
      gas: "45",
    });
    setFixedServices({ ...defaultFixedServices });
    toast.success("Тестовые данные подставлены");
  }, []);

  const clearForm = useCallback(() => {
    setArea("");
    setResidents("1");
    setMeterReadings(emptyMeterReadings());
    setMeterPrevious(emptyMeterReadings());
    setFixedServices({ ...defaultFixedServices });
    setShowResults(false);
    setResults([]);
    setTotalAmount(0);
    setValidationErrors([]);
    setCompareWith(null);
    toast.success("Форма очищена");
  }, []);

  const restoreDraft = useCallback(() => {
    try {
      const raw = sessionStorage.getItem(DRAFT_KEY);
      if (!raw) return;
      const draft = JSON.parse(raw) as CalculatorFormState;
      applyFormState(draft);
      setDraftAvailable(false);
      toast.success("Черновик восстановлен");
    } catch {
      toast.error("Не удалось восстановить черновик");
    }
  }, [applyFormState]);

  const dismissDraft = useCallback(() => {
    sessionStorage.removeItem(DRAFT_KEY);
    setDraftAvailable(false);
  }, []);

  const saveCalculation = useCallback(() => {
    const calculation: SavedCalculation = {
      id: Date.now().toString(),
      date: new Date().toLocaleString("ru-RU"),
      label: saveLabel.trim() || formatMonthLabel(),
      ...formState,
      results,
      totalAmount,
    };
    const updated = [...savedCalculations, calculation];
    setSavedCalculations(updated);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
    setCompareWith(calculation);
    toast.success("Расчёт сохранён");
  }, [formState, results, totalAmount, savedCalculations, saveLabel]);

  const loadCalculation = useCallback((calc: SavedCalculation) => {
    applyFormState({
      housingType: calc.housingType,
      area: calc.area,
      residents: calc.residents,
      electricityMode: calc.electricityMode ?? "single",
      meterInputMode: calc.meterInputMode ?? "consumption",
      meterReadings: calc.meterReadings ?? emptyMeterReadings(),
      meterPrevious: calc.meterPrevious ?? emptyMeterReadings(),
      fixedServices: calc.fixedServices ?? { ...defaultFixedServices },
    });
    setResults(calc.results);
    setTotalAmount(calc.totalAmount);
    setShowResults(true);
    setValidationErrors([]);
    setSaveLabel(calc.label ?? formatMonthLabel());
    toast.success("Расчёт загружен из истории");
  }, [applyFormState]);

  const duplicateCalculation = useCallback((calc: SavedCalculation) => {
    applyFormState({
      housingType: calc.housingType,
      area: calc.area,
      residents: calc.residents,
      electricityMode: calc.electricityMode ?? "single",
      meterInputMode: calc.meterInputMode ?? "consumption",
      meterReadings: { ...emptyMeterReadings() },
      meterPrevious: calc.meterPrevious ?? emptyMeterReadings(),
      fixedServices: calc.fixedServices ?? { ...defaultFixedServices },
    });
    setShowResults(false);
    setResults([]);
    setTotalAmount(0);
    setSaveLabel(formatMonthLabel());
    toast.info("Данные скопированы — обновите счётчики и рассчитайте");
  }, [applyFormState]);

  const setCompareTarget = useCallback((calc: SavedCalculation | null) => {
    setCompareWith(calc);
    if (calc) toast.info(`Сравнение с расчётом от ${calc.date}`);
  }, []);

  const deleteSavedCalculation = useCallback(
    (id: string) => {
      const updated = savedCalculations.filter(c => c.id !== id);
      setSavedCalculations(updated);
      localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
      if (compareWith?.id === id) setCompareWith(null);
      toast.success("Запись удалена");
    },
    [savedCalculations, compareWith]
  );

  const clearAllHistory = useCallback(() => {
    setSavedCalculations([]);
    localStorage.removeItem(STORAGE_KEY);
    setCompareWith(null);
    toast.success("История очищена");
  }, []);

  const exportHistoryJson = useCallback(() => {
    const blob = new Blob([JSON.stringify(savedCalculations, null, 2)], {
      type: "application/json",
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `история_платежей_${new Date().toISOString().split("T")[0]}.json`;
    link.click();
    URL.revokeObjectURL(url);
    toast.success("Резервная копия скачана");
  }, [savedCalculations]);

  const importHistoryJson = useCallback((file: File) => {
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const data = JSON.parse(reader.result as string);
        if (!Array.isArray(data)) throw new Error("invalid");
        const merged = [...savedCalculations];
        for (const item of data) {
          if (item?.id && typeof item.totalAmount === "number") {
            if (!merged.some(m => m.id === item.id)) merged.push(item as SavedCalculation);
          }
        }
        setSavedCalculations(merged);
        localStorage.setItem(STORAGE_KEY, JSON.stringify(merged));
        toast.success(`Импортировано записей: ${merged.length - savedCalculations.length}`);
      } catch {
        toast.error("Неверный формат файла");
      }
    };
    reader.readAsText(file);
  }, [savedCalculations]);

  const copyTotalOnly = useCallback(async () => {
    await navigator.clipboard.writeText(formatBYN(totalAmount));
    toast.success("Сумма скопирована");
  }, [totalAmount]);

  const copyToClipboard = useCallback(async () => {
    const text = formatResultsText(formState, results, totalAmount, saveLabel);
    await navigator.clipboard.writeText(text);
    toast.success("Скопировано в буфер обмена");
  }, [formState, results, totalAmount, saveLabel]);

  const shareResults = useCallback(async () => {
    const text = formatResultsText(formState, results, totalAmount, saveLabel);
    if (navigator.share) {
      try {
        await navigator.share({
          title: "Коммунальные платежи",
          text,
        });
        return;
      } catch {
        /* fallback */
      }
    }
    await navigator.clipboard.writeText(text);
    toast.success("Результат скопирован (Share API недоступен)");
  }, [formState, results, totalAmount, saveLabel]);

  const exportHtml = useCallback(() => {
    const content = buildExportHtml(formState, results, totalAmount);
    const blob = new Blob([content], { type: "text/html;charset=utf-8" });
    const url = window.URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `расчет_платежей_${new Date().toISOString().split("T")[0]}.html`;
    link.click();
    window.URL.revokeObjectURL(url);
    toast.success("HTML-файл скачан");
  }, [formState, results, totalAmount]);

  const printResults = useCallback(() => {
    window.print();
  }, []);

  const stats = useMemo(() => {
    const areaNum = parseFloat(area);
    const residentsNum = parseInt(residents, 10) || 1;
    const maxItem = results.reduce(
      (max, r) => (r.amount > max.amount ? r : max),
      results[0] ?? { service: "", amount: 0, formula: "" }
    );
    return {
      perSqm: areaNum > 0 ? totalAmount / areaNum : null,
      perPerson: residentsNum > 0 ? totalAmount / residentsNum : null,
      maxItem: results.length > 0 ? maxItem : null,
    };
  }, [area, residents, results, totalAmount]);

  return {
    formState,
    tariffs,
    saveLabel,
    setSaveLabel,
    draftAvailable,
    restoreDraft,
    dismissDraft,
    stats,
    housingType,
    setHousingType,
    area,
    setArea: (v: string) => setArea(normalizeNumber(v)),
    residents,
    setResidents,
    electricityMode,
    setElectricityMode,
    meterInputMode,
    setMeterInputMode,
    meterReadings,
    meterPrevious,
    fixedServices,
    results,
    totalAmount,
    showResults,
    savedCalculations,
    validationErrors,
    livePreview,
    comparison,
    compareWith,
    handleMeterChange,
    handleServiceToggle,
    runCalculation,
    applyPreset,
    autoFillForm,
    clearForm,
    saveCalculation,
    loadCalculation,
    setCompareTarget,
    deleteSavedCalculation,
    clearAllHistory,
    exportHistoryJson,
    importHistoryJson,
    duplicateCalculation,
    copyTotalOnly,
    copyToClipboard,
    shareResults,
    exportHtml,
    printResults,
  };
}

export type UseCalculatorReturn = ReturnType<typeof useCalculator>;
