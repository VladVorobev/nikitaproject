import { motion } from "framer-motion";
import { Mail, Phone, Calculator } from "lucide-react";

const PHONE = "+375 29 893 61 35";
const PHONE_HREF = "+375298936135";
const EMAIL = "nikitablatnoj16@gmail.com";

export function SiteFooter() {
  return (
    <motion.footer
      initial={{ opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-40px" }}
      transition={{ duration: 0.5, ease: "easeOut" }}
      className="no-print mt-auto border-t border-border/60 bg-card/40 backdrop-blur-xl"
    >
      <div className="container max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-12">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8 lg:gap-12">
          <div className="space-y-3">
            <div className="flex items-center gap-2 text-primary">
              <Calculator className="w-5 h-5" />
              <span className="font-semibold text-foreground">Коммунальные платежи</span>
            </div>
            <p className="text-sm text-muted-foreground leading-relaxed max-w-xs">
              Калькулятор для расчёта коммунальных услуг в Беларуси. Тарифы можно настроить
              под ваш дом.
            </p>
          </div>

          <div className="space-y-3">
            <h3 className="text-sm font-semibold text-foreground uppercase tracking-wide">
              Контакты
            </h3>
            <ul className="space-y-3">
              <li>
                <a
                  href={`tel:${PHONE_HREF}`}
                  className="inline-flex items-center gap-3 text-sm text-muted-foreground hover:text-primary transition-colors group"
                >
                  <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary/10 text-primary group-hover:bg-primary/20 transition-colors">
                    <Phone className="w-4 h-4" />
                  </span>
                  <span className="font-medium">{PHONE}</span>
                </a>
              </li>
              <li>
                <a
                  href={`mailto:${EMAIL}`}
                  className="inline-flex items-center gap-3 text-sm text-muted-foreground hover:text-primary transition-colors group break-all"
                >
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary group-hover:bg-primary/20 transition-colors">
                    <Mail className="w-4 h-4" />
                  </span>
                  <span className="font-medium">{EMAIL}</span>
                </a>
              </li>
            </ul>
          </div>

          <div className="space-y-3 sm:col-span-2 lg:col-span-1">
            <h3 className="text-sm font-semibold text-foreground uppercase tracking-wide">
              Информация
            </h3>
            <p className="text-sm text-muted-foreground leading-relaxed">
              По вопросам работы калькулятора и уточнению тарифов обращайтесь по указанным
              контактам.
            </p>
          </div>
        </div>

        <div className="mt-10 pt-6 border-t border-border/50 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-muted-foreground">
          <span>© {new Date().getFullYear()} Калькулятор коммунальных платежей</span>
          <span>Республика Беларусь</span>
        </div>
      </div>
    </motion.footer>
  );
}
