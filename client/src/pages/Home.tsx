import { useEffect, useState } from "react";
import { Calculator, CircleHelp, History, Receipt } from "lucide-react";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { CalculatorForm } from "@/components/calculator/CalculatorForm";
import { ComparisonBanner } from "@/components/calculator/ComparisonBanner";
import { DraftRestoreBanner } from "@/components/calculator/DraftRestoreBanner";
import { HelpTab } from "@/components/calculator/HelpTab";
import { HistoryTab } from "@/components/calculator/HistoryTab";
import { PageBackground } from "@/components/calculator/PageBackground";
import { ResultsSection } from "@/components/calculator/ResultsSection";
import { SiteFooter } from "@/components/calculator/SiteFooter";
import { SiteHeader } from "@/components/calculator/SiteHeader";
import { StickyTotalBar } from "@/components/calculator/StickyTotalBar";
import { TabPanel } from "@/components/calculator/TabPanel";
import { TariffsTab } from "@/components/calculator/TariffsTab";
import { useCalculator } from "@/hooks/useCalculator";
import { cn } from "@/lib/utils";

export default function Home() {
  const calc = useCalculator();
  const [activeTab, setActiveTab] = useState("calculator");

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key === "Enter") {
        e.preventDefault();
        if (activeTab === "calculator") calc.runCalculation();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [activeTab, calc.runCalculation]);

  const tabs = [
    { id: "calculator", label: "Расчёт", icon: Calculator },
    { id: "history", label: "История", icon: History },
    { id: "tariffs", label: "Тарифы", icon: Receipt },
    { id: "help", label: "Справка", icon: CircleHelp },
  ] as const;

  return (
    <div className="relative min-h-screen flex flex-col">
      <PageBackground />

      <div className="relative z-10 flex-1 w-full max-w-6xl mx-auto px-3 sm:px-6 lg:px-8 py-6 sm:py-10 pb-28 md:pb-12">
        <SiteHeader />

        <Tabs value={activeTab} onValueChange={setActiveTab} className="no-print-tabs w-full">
          <TabsList className="tabs-glass w-full flex flex-wrap h-auto gap-1.5 p-1.5 mb-6 sm:mb-8 no-print justify-center sm:justify-start">
            {tabs.map(tab => (
              <TabsTrigger
                key={tab.id}
                value={tab.id}
                className={cn(
                  "flex-1 sm:flex-none min-w-[calc(50%-4px)] sm:min-w-0 gap-1.5 rounded-xl px-3 sm:px-4 py-2.5 transition-all duration-300",
                  "data-[state=active]:bg-primary data-[state=active]:text-primary-foreground data-[state=active]:shadow-md"
                )}
              >
                <tab.icon className="w-4 h-4 shrink-0" />
                <span className="text-xs sm:text-sm">{tab.label}</span>
              </TabsTrigger>
            ))}
          </TabsList>

          <>
              <TabPanel active={activeTab === "calculator"}>
                {calc.draftAvailable && (
                  <DraftRestoreBanner
                    onRestore={calc.restoreDraft}
                    onDismiss={calc.dismissDraft}
                  />
                )}
                <CalculatorForm {...calc} />
                {calc.comparison && <ComparisonBanner comparison={calc.comparison} />}
                <ResultsSection
                  showResults={calc.showResults}
                  results={calc.results}
                  totalAmount={calc.totalAmount}
                  stats={calc.stats}
                  saveLabel={calc.saveLabel}
                  onSaveLabelChange={calc.setSaveLabel}
                  onSave={calc.saveCalculation}
                  onCopy={calc.copyToClipboard}
                  onCopyTotal={calc.copyTotalOnly}
                  onShare={calc.shareResults}
                  onExport={calc.exportHtml}
                  onPrint={calc.printResults}
                />
              </TabPanel>

              <TabPanel active={activeTab === "history"}>
                <HistoryTab
                  savedCalculations={calc.savedCalculations}
                  compareWith={calc.compareWith}
                  onLoad={entry => {
                    calc.loadCalculation(entry);
                    setActiveTab("calculator");
                  }}
                  onDelete={calc.deleteSavedCalculation}
                  onCompare={calc.setCompareTarget}
                  onDuplicate={entry => {
                    calc.duplicateCalculation(entry);
                    setActiveTab("calculator");
                  }}
                  onExportJson={calc.exportHistoryJson}
                  onImportJson={calc.importHistoryJson}
                  onClearAll={calc.clearAllHistory}
                />
              </TabPanel>

              <TabPanel active={activeTab === "tariffs"}>
                <TariffsTab />
              </TabPanel>

              <TabPanel active={activeTab === "help"}>
                <HelpTab />
              </TabPanel>
          </>
        </Tabs>
      </div>

      <SiteFooter />

      <StickyTotalBar
        total={calc.showResults ? calc.totalAmount : 0}
        livePreview={calc.livePreview}
      />
    </div>
  );
}
