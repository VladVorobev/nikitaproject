import { motion } from "framer-motion";
import { Calculator, Moon, Sun, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useTheme } from "@/contexts/ThemeContext";

export function SiteHeader() {
  const { theme, toggleTheme } = useTheme();

  return (
    <motion.header
      initial={{ opacity: 0, y: -20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
      className="text-center mb-8 sm:mb-10 no-print"
    >
      <motion.div
        initial={{ scale: 0.8, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ delay: 0.1, duration: 0.5 }}
        className="inline-flex items-center justify-center w-16 h-16 sm:w-20 sm:h-20 rounded-2xl bg-gradient-to-br from-primary to-indigo-600 text-primary-foreground shadow-lg shadow-primary/25 mb-5"
      >
        <Calculator className="w-8 h-8 sm:w-10 sm:h-10" />
      </motion.div>

      <h1 className="text-2xl sm:text-4xl lg:text-5xl font-bold tracking-tight">
        <span className="bg-gradient-to-r from-foreground via-foreground to-primary bg-clip-text text-transparent">
          Калькулятор коммунальных платежей
        </span>
      </h1>

      <motion.p
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.25 }}
        className="text-sm sm:text-lg text-muted-foreground max-w-2xl mx-auto mt-3 px-2"
      >
        <Sparkles className="w-4 h-4 inline-block mr-1 text-primary -mt-0.5" />
        Расчёт коммунальных услуг для жилья в Республике Беларусь
      </motion.p>

      {toggleTheme && (
        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.35 }}
          className="flex justify-center mt-5"
        >
          <Button
            variant="outline"
            size="sm"
            onClick={toggleTheme}
            className="glass-card rounded-full"
            aria-label={theme === "dark" ? "Светлая тема" : "Тёмная тема"}
          >
            {theme === "dark" ? (
              <>
                <Sun className="w-4 h-4 mr-2" />
                Светлая тема
              </>
            ) : (
              <>
                <Moon className="w-4 h-4 mr-2" />
                Тёмная тема
              </>
            )}
          </Button>
        </motion.div>
      )}
    </motion.header>
  );
}
