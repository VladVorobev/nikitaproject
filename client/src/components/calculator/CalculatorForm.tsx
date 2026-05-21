import {
  Calculator,
  Home as HomeIcon,
  Trash2,
  Zap,
  AlertCircle,
} from "lucide-react";
import { Button } from "@/components/ui/button";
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
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Slider } from "@/components/ui/slider";
import { HOUSING_PRESETS } from "@/lib/presets";
import type { UseCalculatorReturn } from "@/hooks/useCalculator";
import type { MeterReadings } from "@/lib/types";
import { InfoTip } from "./InfoTip";

type Calc = UseCalculatorReturn;

function MeterField({
  id,
  label,
  tip,
  value,
  onChange,
  optional,
}: {
  id: string;
  label: string;
  tip: string;
  value: string;
  onChange: (v: string) => void;
  optional?: boolean;
}) {
  return (
    <div>
      <div className="flex items-center gap-2 mb-1.5">
        <Label htmlFor={id}>{label}</Label>
        <InfoTip>{tip}</InfoTip>
      </div>
      <Input
        id={id}
        type="number"
        min="0"
        step="0.01"
        value={value}
        onChange={e => onChange(e.target.value)}
        placeholder="0.00"
      />
      {optional && (
        <p className="text-xs text-muted-foreground mt-1">Необязательно</p>
      )}
    </div>
  );
}

function ReadingPair({
  baseId,
  label,
  tip,
  previous,
  current,
  onPrev,
  onCurr,
}: {
  baseId: string;
  label: string;
  tip: string;
  previous: string;
  current: string;
  onPrev: (v: string) => void;
  onCurr: (v: string) => void;
}) {
  return (
    <div className="space-y-2 rounded-lg border p-3 bg-muted/30">
      <div className="flex items-center gap-2">
        <span className="text-sm font-medium">{label}</span>
        <InfoTip>{tip}</InfoTip>
      </div>
      <div className="grid grid-cols-2 gap-2">
        <div>
          <Label htmlFor={`${baseId}-prev`} className="text-xs text-muted-foreground">
            Было
          </Label>
          <Input
            id={`${baseId}-prev`}
            type="number"
            min="0"
            step="0.01"
            value={previous}
            onChange={e => onPrev(e.target.value)}
            placeholder="Пред."
          />
        </div>
        <div>
          <Label htmlFor={`${baseId}-curr`} className="text-xs text-muted-foreground">
            Стало
          </Label>
          <Input
            id={`${baseId}-curr`}
            type="number"
            min="0"
            step="0.01"
            value={current}
            onChange={e => onCurr(e.target.value)}
            placeholder="Тек."
          />
        </div>
      </div>
    </div>
  );
}

const cardClass = "glass-card border-0 shadow-none bg-transparent overflow-hidden";

export function CalculatorForm(calc: Calc) {
  const {
    tariffs,
    housingType,
    setHousingType,
    area,
    setArea,
    residents,
    setResidents,
    electricityMode,
    setElectricityMode,
    meterInputMode,
    setMeterInputMode,
    meterReadings,
    meterPrevious,
    fixedServices,
    validationErrors,
    livePreview,
    handleMeterChange,
    handleServiceToggle,
    runCalculation,
    applyPreset,
    autoFillForm,
    clearForm,
  } = calc;

  const residentsNum = Math.min(10, Math.max(1, parseInt(residents, 10) || 1));

  const renderMeterBlock = (
    field: keyof MeterReadings,
    label: string,
    tip: string,
    optional?: boolean
  ) => {
    if (meterInputMode === "readings") {
      return (
        <ReadingPair
          key={field}
          baseId={field}
          label={label}
          tip={tip}
          previous={meterPrevious[field]}
          current={meterReadings[field]}
          onPrev={v => handleMeterChange(field, v, "previous")}
          onCurr={v => handleMeterChange(field, v, "current")}
        />
      );
    }
    return (
      <MeterField
        key={field}
        id={field}
        label={label}
        tip={tip}
        value={meterReadings[field]}
        onChange={v => handleMeterChange(field, v)}
        optional={optional}
      />
    );
  };

  return (
    <>
      {validationErrors.length > 0 && (
        <Card className={`mb-6 border-destructive/50 bg-destructive/5 no-print ${cardClass}`}>
          <CardContent className="pt-6">
            <div className="flex gap-3">
              <AlertCircle className="w-5 h-5 text-destructive shrink-0 mt-0.5" />
              <div>
                <p className="font-semibold text-destructive">Ошибки валидации</p>
                <ul className="mt-2 space-y-1">
                  {validationErrors.map((error, i) => (
                    <li key={i} className="text-sm">
                      • {error}
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {livePreview && (
        <div className="mb-4 rounded-lg border border-primary/30 bg-primary/5 px-4 py-3 text-sm no-print hidden sm:block">
          <span className="text-muted-foreground">Предпросмотр: </span>
          <span className="font-mono font-semibold text-primary">
            ~{livePreview.total.toFixed(2)} BYN
          </span>
          <span className="text-muted-foreground"> ({livePreview.count} услуг)</span>
        </div>
      )}

      <div className="flex flex-wrap gap-2 mb-4 no-print">
        {HOUSING_PRESETS.map(p => (
          <Button key={p.id} variant="secondary" size="sm" onClick={() => applyPreset(p.id)}>
            {p.label}
          </Button>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
        <Card className={cardClass}>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <HomeIcon className="w-5 h-5" />
              Основные параметры
            </CardTitle>
            <CardDescription>Тип жилья, площадь и жильцы</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <Label className="mb-3 block">Тип жилья</Label>
              <RadioGroup
                value={housingType}
                onValueChange={v => setHousingType(v as typeof housingType)}
              >
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="apartment" id="apartment" />
                  <Label htmlFor="apartment" className="cursor-pointer">
                    Квартира
                  </Label>
                </div>
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="house" id="house" />
                  <Label htmlFor="house" className="cursor-pointer">
                    Частный дом
                  </Label>
                </div>
              </RadioGroup>
            </div>

            <div>
              <div className="flex items-center gap-2 mb-1.5">
                <Label htmlFor="area">Площадь (м²)</Label>
                <InfoTip>До 1000 м²</InfoTip>
              </div>
              <Input
                id="area"
                type="number"
                min="0"
                step="0.1"
                value={area}
                onChange={e => setArea(e.target.value)}
                placeholder="65.5"
              />
            </div>

            <div>
              <div className="flex items-center justify-between gap-2 mb-1.5">
                <Label htmlFor="residents">Проживающих: {residents}</Label>
                <InfoTip>От 1 до 100 (слайдер до 10)</InfoTip>
              </div>
              <Slider
                value={[residentsNum]}
                min={1}
                max={10}
                step={1}
                onValueChange={([v]) => setResidents(String(v))}
                className="mb-2"
              />
              <Input
                id="residents"
                type="number"
                min={1}
                max={100}
                value={residents}
                onChange={e => setResidents(e.target.value)}
              />
            </div>
          </CardContent>
        </Card>

        <Card className={cardClass}>
          <CardHeader>
            <CardTitle>Счётчики</CardTitle>
            <CardDescription>
              Потребление за период или разница показаний
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <Label className="mb-2 block">Способ ввода</Label>
              <RadioGroup
                value={meterInputMode}
                onValueChange={v => setMeterInputMode(v as typeof meterInputMode)}
              >
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="consumption" id="mode-consumption" />
                  <Label htmlFor="mode-consumption" className="cursor-pointer">
                    Потребление за период
                  </Label>
                </div>
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="readings" id="mode-readings" />
                  <Label htmlFor="mode-readings" className="cursor-pointer">
                    Показания (было → стало)
                  </Label>
                </div>
              </RadioGroup>
            </div>

            {renderMeterBlock(
              "coldWater",
              meterInputMode === "readings" ? "Холодная вода" : "Холодная вода (м³)",
              `Тариф: ${tariffs.coldWater} BYN/м³`
            )}
            {renderMeterBlock(
              "hotWater",
              meterInputMode === "readings" ? "Горячая вода" : "Горячая вода (м³)",
              `Вода ${tariffs.hotWaterBase} + подогрев ${tariffs.hotWaterHeating} BYN/м³`
            )}

            <div>
              <Label className="mb-2 block">Электроэнергия</Label>
              <RadioGroup
                value={electricityMode}
                onValueChange={v => setElectricityMode(v as typeof electricityMode)}
              >
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="single" id="single" />
                  <Label htmlFor="single" className="cursor-pointer">
                    Однотарифный
                  </Label>
                </div>
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="multi" id="multi" />
                  <Label htmlFor="multi" className="cursor-pointer">
                    День / ночь
                  </Label>
                </div>
              </RadioGroup>
            </div>

            {electricityMode === "single"
              ? renderMeterBlock(
                  "electricity",
                  meterInputMode === "readings" ? "Электроэнергия" : "Электроэнергия (кВт·ч)",
                  `Тариф: ${tariffs.electricitySingle} BYN/кВт·ч`
                )
              : (
                <>
                  {renderMeterBlock(
                    "electricityDay",
                    "Электро (день)",
                    `Тариф: ${tariffs.electricityDay} BYN/кВт·ч`
                  )}
                  {renderMeterBlock(
                    "electricityNight",
                    "Электро (ночь)",
                    `Тариф: ${tariffs.electricityNight} BYN/кВт·ч`
                  )}
                </>
              )}

            {renderMeterBlock("gas", "Газ", `Тариф: ${tariffs.gas} BYN/м³`, true)}
          </CardContent>
        </Card>
      </div>

      <Card className={`mb-6 ${cardClass}`}>
        <CardHeader>
          <CardTitle>Фиксированные услуги</CardTitle>
          <CardDescription>По площади или числу жильцов</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {(
              [
                ["heating", `Отопление (${tariffs.heating} BYN/м²)`, "Площадь × тариф"],
                ["maintenance", `Техобслуживание (${tariffs.maintenance})`, "Площадь × тариф"],
                ["capitalRepair", `Капремонт (${tariffs.capitalRepair})`, "Площадь × тариф"],
                ...(housingType === "apartment"
                  ? ([["elevator", `Лифт (${tariffs.elevator})`, "Только квартира"]] as const)
                  : []),
                ["antenna", `Антенна/домофон (${tariffs.antenna} BYN)`, "Фикс. сумма"],
                ["waste", `ТБО (${tariffs.waste} BYN/чел.)`, "Жильцы × тариф"],
              ] as const
            ).map(([key, label, tip]) => (
              <div key={key} className="flex items-center space-x-2">
                <Checkbox
                  id={key}
                  checked={fixedServices[key]}
                  onCheckedChange={() => handleServiceToggle(key)}
                />
                <Label htmlFor={key} className="cursor-pointer flex items-center gap-1">
                  {label}
                  <InfoTip>{tip}</InfoTip>
                </Label>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      <div className="flex flex-wrap gap-3 justify-center mb-6 no-print">
        <Button size="lg" onClick={runCalculation} className="px-8 btn-glow">
          <Calculator className="w-5 h-5 mr-2" />
          Рассчитать
        </Button>
        <Button size="lg" variant="outline" onClick={autoFillForm}>
          <Zap className="w-5 h-5 mr-2" />
          Тестовые данные
        </Button>
        <AlertDialog>
          <AlertDialogTrigger asChild>
            <Button size="lg" variant="outline">
              <Trash2 className="w-5 h-5 mr-2" />
              Очистить
            </Button>
          </AlertDialogTrigger>
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>Очистить форму?</AlertDialogTitle>
              <AlertDialogDescription>
                Все введённые данные и текущие результаты будут сброшены.
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel>Отмена</AlertDialogCancel>
              <AlertDialogAction onClick={clearForm}>Очистить</AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      </div>
      <p className="text-center text-xs text-muted-foreground -mt-3 mb-6 no-print">
        Ctrl+Enter — быстрый расчёт
      </p>
    </>
  );
}
