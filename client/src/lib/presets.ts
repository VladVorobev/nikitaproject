import type { CalculatorFormState } from "./types";

export interface HousingPreset {
  id: string;
  label: string;
  description: string;
  state: Partial<CalculatorFormState>;
}

export const HOUSING_PRESETS: HousingPreset[] = [
  {
    id: "studio",
    label: "Студия",
    description: "~32 м², 1 человек",
    state: {
      housingType: "apartment",
      area: "32",
      residents: "1",
      meterReadings: {
        coldWater: "3.2",
        hotWater: "2.1",
        electricity: "85",
        electricityDay: "55",
        electricityNight: "30",
        gas: "",
      },
    },
  },
  {
    id: "one-room",
    label: "1-комнатная",
    description: "~42 м², 2 человека",
    state: {
      housingType: "apartment",
      area: "42",
      residents: "2",
      meterReadings: {
        coldWater: "5.5",
        hotWater: "4.2",
        electricity: "140",
        electricityDay: "90",
        electricityNight: "50",
        gas: "",
      },
    },
  },
  {
    id: "two-room",
    label: "2-комнатная",
    description: "~65 м², 3 человека",
    state: {
      housingType: "apartment",
      area: "65",
      residents: "3",
      meterReadings: {
        coldWater: "8.5",
        hotWater: "6.8",
        electricity: "220",
        electricityDay: "140",
        electricityNight: "80",
        gas: "",
      },
    },
  },
];
