export const TARIFFS_STORAGE_KEY = "custom_tariffs";
export const TARIFF_YEAR = 2025;

export const DEFAULT_TARIFFS = {
  coldWater: 1.85,
  hotWaterBase: 1.85,
  hotWaterHeating: 12.5,
  electricitySingle: 0.28,
  electricityDay: 0.32,
  electricityNight: 0.16,
  gas: 0.45,
  heating: 2.85,
  maintenance: 0.65,
  capitalRepair: 0.45,
  elevator: 0.35,
  antenna: 3.5,
  waste: 2.2,
} as const;

export type TariffKey = keyof typeof DEFAULT_TARIFFS;
export type TariffRates = Record<TariffKey, number>;

/** @deprecated используйте DEFAULT_TARIFFS или tariffs из контекста */
export const TARIFFS = DEFAULT_TARIFFS;

export const TARIFF_FIELDS: {
  key: TariffKey;
  name: string;
  unit: string;
  note: string;
}[] = [
  { key: "coldWater", name: "Холодная вода", unit: "м³", note: "По счётчику" },
  { key: "hotWaterBase", name: "Горячая вода (вода)", unit: "м³", note: "Часть горячей воды" },
  { key: "hotWaterHeating", name: "Горячая вода (подогрев)", unit: "м³", note: "Часть горячей воды" },
  { key: "electricitySingle", name: "Электроэнергия (однотариф)", unit: "кВт·ч", note: "" },
  { key: "electricityDay", name: "Электроэнергия (день)", unit: "кВт·ч", note: "Многотарифный" },
  { key: "electricityNight", name: "Электроэнергия (ночь)", unit: "кВт·ч", note: "Многотарифный" },
  { key: "gas", name: "Газ", unit: "м³", note: "Опционально" },
  { key: "heating", name: "Отопление", unit: "м²", note: "По площади" },
  { key: "maintenance", name: "Техобслуживание", unit: "м²", note: "По площади" },
  { key: "capitalRepair", name: "Капитальный ремонт", unit: "м²", note: "По площади" },
  { key: "elevator", name: "Лифт", unit: "м²", note: "Только квартира" },
  { key: "antenna", name: "Антенна / домофон", unit: "фикс.", note: "Фиксированная сумма" },
  { key: "waste", name: "Вывоз ТБО", unit: "чел.", note: "На каждого жильца" },
];

export function getTariffItems(tariffs: TariffRates) {
  return TARIFF_FIELDS.map(f => ({
    ...f,
    rate: tariffs[f.key],
  }));
}

export function loadTariffs(): TariffRates {
  try {
    const raw = localStorage.getItem(TARIFFS_STORAGE_KEY);
    if (!raw) return { ...DEFAULT_TARIFFS };
    const parsed = JSON.parse(raw) as Partial<TariffRates>;
    return { ...DEFAULT_TARIFFS, ...parsed };
  } catch {
    return { ...DEFAULT_TARIFFS };
  }
}

export function saveTariffs(tariffs: TariffRates): void {
  localStorage.setItem(TARIFFS_STORAGE_KEY, JSON.stringify(tariffs));
}

export function isCustomTariffs(tariffs: TariffRates): boolean {
  return (Object.keys(DEFAULT_TARIFFS) as TariffKey[]).some(
    key => tariffs[key] !== DEFAULT_TARIFFS[key]
  );
}
