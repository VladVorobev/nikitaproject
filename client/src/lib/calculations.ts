import type { TariffRates } from "./tariffs";
import type {
  CalculationOutput,
  CalculationResult,
  CalculatorFormState,
  MeterReadings,
} from "./types";

export const STORAGE_KEY = "calculations";

export function normalizeNumber(value: string): string {
  return value.replace(",", ".");
}

export function emptyMeterReadings(): MeterReadings {
  return {
    coldWater: "",
    hotWater: "",
    electricity: "",
    electricityDay: "",
    electricityNight: "",
    gas: "",
  };
}

/** Потребление = текущие − предыдущие показания */
export function consumptionFromReadings(previous: string, current: string): string {
  const prev = parseFloat(normalizeNumber(previous));
  const curr = parseFloat(normalizeNumber(current));
  if (isNaN(prev) || isNaN(curr)) return "";
  const diff = curr - prev;
  return diff > 0 ? diff.toFixed(2) : "0";
}

export function resolveMeterConsumption(
  mode: CalculatorFormState["meterInputMode"],
  consumption: MeterReadings,
  previous: MeterReadings
): MeterReadings {
  if (mode === "consumption") return consumption;
  return {
    coldWater: consumptionFromReadings(previous.coldWater, consumption.coldWater),
    hotWater: consumptionFromReadings(previous.hotWater, consumption.hotWater),
    electricity: consumptionFromReadings(previous.electricity, consumption.electricity),
    electricityDay: consumptionFromReadings(previous.electricityDay, consumption.electricityDay),
    electricityNight: consumptionFromReadings(previous.electricityNight, consumption.electricityNight),
    gas: consumptionFromReadings(previous.gas, consumption.gas),
  };
}

function checkMeterValue(
  value: string,
  fieldName: string,
  errors: string[],
  maxValue = 10000
) {
  if (!value) return;
  const num = parseFloat(value);
  if (isNaN(num) || num < 0) {
    errors.push(`${fieldName}: некорректное значение`);
  } else if (num > maxValue) {
    errors.push(`${fieldName}: значение слишком велико (максимум ${maxValue})`);
  }
}

export function validateInputs(
  state: CalculatorFormState,
  options?: { strict?: boolean }
): string[] {
  const strict = options?.strict ?? true;
  const errors: string[] = [];
  const resolved = resolveMeterConsumption(
    state.meterInputMode,
    state.meterReadings,
    state.meterPrevious
  );

  const areaNum = parseFloat(state.area);
  if (!state.area || isNaN(areaNum) || areaNum <= 0) {
    errors.push("Площадь должна быть положительным числом");
  } else if (areaNum > 1000) {
    errors.push("Площадь не должна превышать 1000 м²");
  }

  const residentsNum = parseInt(state.residents, 10);
  if (!state.residents || isNaN(residentsNum) || residentsNum < 1) {
    errors.push("Количество проживающих должно быть не менее 1");
  } else if (residentsNum > 100) {
    errors.push("Количество проживающих не должно превышать 100 человек");
  }

  if (state.meterInputMode === "readings") {
    const pairs: [string, string, string][] = [
      [state.meterPrevious.coldWater, state.meterReadings.coldWater, "Холодная вода"],
      [state.meterPrevious.hotWater, state.meterReadings.hotWater, "Горячая вода"],
      [state.meterPrevious.electricity, state.meterReadings.electricity, "Электроэнергия"],
      [state.meterPrevious.electricityDay, state.meterReadings.electricityDay, "Электро (день)"],
      [state.meterPrevious.electricityNight, state.meterReadings.electricityNight, "Электро (ночь)"],
      [state.meterPrevious.gas, state.meterReadings.gas, "Газ"],
    ];
    for (const [prev, curr, name] of pairs) {
      if (curr && prev) {
        const p = parseFloat(normalizeNumber(prev));
        const c = parseFloat(normalizeNumber(curr));
        if (!isNaN(p) && !isNaN(c) && c < p) {
          errors.push(`${name}: текущие показания меньше предыдущих`);
        }
      }
    }
  }

  checkMeterValue(resolved.coldWater, "Холодная вода", errors, 500);
  checkMeterValue(resolved.hotWater, "Горячая вода", errors, 500);
  checkMeterValue(resolved.electricity, "Электроэнергия", errors, 5000);
  checkMeterValue(resolved.electricityDay, "Электроэнергия (день)", errors, 5000);
  checkMeterValue(resolved.electricityNight, "Электроэнергия (ночь)", errors, 5000);
  checkMeterValue(resolved.gas, "Газ", errors, 1000);

  const hasMeters = Object.values(resolved).some(v => v && parseFloat(v) > 0);
  const hasServices = Object.values(state.fixedServices).some(v => v);
  if (strict && !hasMeters && !hasServices) {
    errors.push("Выберите хотя бы одну услугу или введите показания счетчиков");
  }

  return errors;
}

export function calculateUtilities(
  state: CalculatorFormState,
  tariffs: TariffRates
): CalculationOutput {
  const errors = validateInputs(state);
  if (errors.length > 0) {
    return { results: [], total: 0, errors };
  }

  const areaNum = parseFloat(state.area);
  const residentsNum = parseInt(state.residents, 10);
  const meterReadings = resolveMeterConsumption(
    state.meterInputMode,
    state.meterReadings,
    state.meterPrevious
  );
  const calculationResults: CalculationResult[] = [];

  if (meterReadings.coldWater) {
    const consumption = parseFloat(meterReadings.coldWater);
    calculationResults.push({
      service: "Холодная вода",
      formula: `${consumption} м³ × ${tariffs.coldWater} BYN`,
      amount: consumption * tariffs.coldWater,
    });
  }

  if (meterReadings.hotWater) {
    const consumption = parseFloat(meterReadings.hotWater);
    const waterCost = consumption * tariffs.hotWaterBase;
    const heatingCost = consumption * tariffs.hotWaterHeating;
    calculationResults.push({
      service: "Горячая вода (вода)",
      formula: `${consumption} м³ × ${tariffs.hotWaterBase} BYN`,
      amount: waterCost,
    });
    calculationResults.push({
      service: "Горячая вода (подогрев)",
      formula: `${consumption} м³ × ${tariffs.hotWaterHeating} BYN`,
      amount: heatingCost,
    });
  }

  if (state.electricityMode === "single" && meterReadings.electricity) {
    const consumption = parseFloat(meterReadings.electricity);
    calculationResults.push({
      service: "Электроэнергия",
      formula: `${consumption} кВт·ч × ${tariffs.electricitySingle} BYN`,
      amount: consumption * tariffs.electricitySingle,
    });
  } else if (
    state.electricityMode === "multi" &&
    (meterReadings.electricityDay || meterReadings.electricityNight)
  ) {
    const dayConsumption = parseFloat(meterReadings.electricityDay || "0");
    const nightConsumption = parseFloat(meterReadings.electricityNight || "0");
    if (dayConsumption > 0) {
      calculationResults.push({
        service: "Электроэнергия (день)",
        formula: `${dayConsumption} кВт·ч × ${tariffs.electricityDay} BYN`,
        amount: dayConsumption * tariffs.electricityDay,
      });
    }
    if (nightConsumption > 0) {
      calculationResults.push({
        service: "Электроэнергия (ночь)",
        formula: `${nightConsumption} кВт·ч × ${tariffs.electricityNight} BYN`,
        amount: nightConsumption * tariffs.electricityNight,
      });
    }
  }

  if (meterReadings.gas) {
    const consumption = parseFloat(meterReadings.gas);
    calculationResults.push({
      service: "Газ",
      formula: `${consumption} м³ × ${tariffs.gas} BYN`,
      amount: consumption * tariffs.gas,
    });
  }

  if (state.fixedServices.heating) {
    calculationResults.push({
      service: "Отопление",
      formula: `${areaNum} м² × ${tariffs.heating} BYN`,
      amount: areaNum * tariffs.heating,
    });
  }
  if (state.fixedServices.maintenance) {
    calculationResults.push({
      service: "Техническое обслуживание",
      formula: `${areaNum} м² × ${tariffs.maintenance} BYN`,
      amount: areaNum * tariffs.maintenance,
    });
  }
  if (state.fixedServices.capitalRepair) {
    calculationResults.push({
      service: "Капитальный ремонт",
      formula: `${areaNum} м² × ${tariffs.capitalRepair} BYN`,
      amount: areaNum * tariffs.capitalRepair,
    });
  }
  if (state.fixedServices.elevator && state.housingType === "apartment") {
    calculationResults.push({
      service: "Лифт",
      formula: `${areaNum} м² × ${tariffs.elevator} BYN`,
      amount: areaNum * tariffs.elevator,
    });
  }
  if (state.fixedServices.antenna) {
    calculationResults.push({
      service: "Антенна/Домофон",
      formula: `${tariffs.antenna} BYN (фиксированная сумма)`,
      amount: tariffs.antenna,
    });
  }
  if (state.fixedServices.waste) {
    calculationResults.push({
      service: "Вывоз ТБО",
      formula: `${residentsNum} чел. × ${tariffs.waste} BYN`,
      amount: residentsNum * tariffs.waste,
    });
  }

  const total = calculationResults.reduce((sum, item) => sum + item.amount, 0);
  return { results: calculationResults, total, errors: [] };
}

export function formatResultsText(
  state: CalculatorFormState,
  results: CalculationResult[],
  total: number,
  label?: string
): string {
  const housingLabel = state.housingType === "apartment" ? "Квартира" : "Частный дом";
  const title = label ? `Запись: ${label}\n\n` : "";
  return (
    title +
    `Калькулятор коммунальных платежей (Беларусь)\n\n` +
    `Тип жилья: ${housingLabel}\n` +
    `Площадь: ${state.area} м²\n` +
    `Проживающих: ${state.residents} чел.\n\n` +
    `Расчеты:\n` +
    results.map(r => `${r.service}: ${r.amount.toFixed(2)} BYN`).join("\n") +
    `\n\nИтого: ${total.toFixed(2)} BYN`
  );
}

export function buildExportHtml(
  state: CalculatorFormState,
  results: CalculationResult[],
  total: number
): string {
  const housingLabel = state.housingType === "apartment" ? "Квартира" : "Частный дом";
  return `<!DOCTYPE html>
<html lang="ru">
<head>
  <meta charset="UTF-8">
  <title>Расчет коммунальных платежей</title>
  <style>
    body { font-family: system-ui, sans-serif; margin: 24px; color: #111; }
    h1 { font-size: 1.25rem; }
    table { width: 100%; border-collapse: collapse; margin-top: 16px; }
    th, td { border: 1px solid #ddd; padding: 8px; text-align: left; }
    th { background: #f4f4f5; }
    .total { font-weight: bold; background: #e0e7ff; }
  </style>
</head>
<body>
  <h1>Расчет коммунальных платежей</h1>
  <p><strong>Дата:</strong> ${new Date().toLocaleString("ru-RU")}</p>
  <p><strong>Тип жилья:</strong> ${housingLabel}</p>
  <p><strong>Площадь:</strong> ${state.area} м²</p>
  <p><strong>Проживающих:</strong> ${state.residents} чел.</p>
  <table>
    <tr><th>Услуга</th><th>Формула</th><th>Сумма (BYN)</th></tr>
    ${results
      .map(
        r =>
          `<tr><td>${r.service}</td><td>${r.formula}</td><td>${r.amount.toFixed(2)}</td></tr>`
      )
      .join("")}
    <tr class="total"><td colspan="2">Итого</td><td>${total.toFixed(2)}</td></tr>
  </table>
</body>
</html>`;
}
