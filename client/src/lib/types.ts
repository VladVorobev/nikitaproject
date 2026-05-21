export type HousingType = "apartment" | "house";
export type ElectricityMode = "single" | "multi";
export type MeterInputMode = "consumption" | "readings";

export interface MeterReadings {
  coldWater: string;
  hotWater: string;
  electricity: string;
  electricityDay: string;
  electricityNight: string;
  gas: string;
}

export interface FixedServices {
  heating: boolean;
  maintenance: boolean;
  capitalRepair: boolean;
  elevator: boolean;
  antenna: boolean;
  waste: boolean;
}

export interface CalculationResult {
  service: string;
  formula: string;
  amount: number;
}

export interface CalculatorFormState {
  housingType: HousingType;
  area: string;
  residents: string;
  electricityMode: ElectricityMode;
  meterInputMode: MeterInputMode;
  meterReadings: MeterReadings;
  meterPrevious: MeterReadings;
  fixedServices: FixedServices;
}

export interface SavedCalculation extends CalculatorFormState {
  id: string;
  date: string;
  /** Название записи, напр. «Май 2026» */
  label?: string;
  results: CalculationResult[];
  totalAmount: number;
}

export interface CalculationOutput {
  results: CalculationResult[];
  total: number;
  errors: string[];
}
