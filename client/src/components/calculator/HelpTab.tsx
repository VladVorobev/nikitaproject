import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { GlassCard } from "./GlassCard";

const FAQ = [
  {
    q: "Насколько точен расчёт?",
    a: "Калькулятор даёт ориентировочную сумму по встроенным тарифам. Итоговая квитанция может отличаться из‑за льгот, перерасчётов и тарифов вашей управляющей организации.",
  },
  {
    q: "Что вводить в счётчики?",
    a: "Режим «Потребление за период» — расход за месяц (разница показаний). Режим «Показания» — предыдущие и текущие значения с прибора учёта.",
  },
  {
    q: "Где хранятся данные?",
    a: "История, тарифы и черновик — только в вашем браузере (localStorage и sessionStorage). На сервер ничего не отправляется.",
  },
  {
    q: "Как изменить тарифы?",
    a: "Вкладка «Тарифы» — введите свои значения в BYN и нажмите «Применить». Кнопка «Сбросить» вернёт стандартные ставки.",
  },
  {
    q: "Как сравнить два месяца?",
    a: "Во вкладке «История» нажмите «Сравнить» у старой записи, затем введите новые данные и нажмите «Рассчитать».",
  },
  {
    q: "Горячие клавиши",
    a: "Ctrl+Enter (или Cmd+Enter на Mac) — быстрый расчёт с любой вкладки «Расчёт».",
  },
];

export function HelpTab() {
  return (
    <GlassCard delay={0.05}>
    <Card className="border-0 shadow-none bg-transparent">
      <CardHeader>
        <CardTitle>Справка</CardTitle>
        <CardDescription>Ответы на частые вопросы</CardDescription>
      </CardHeader>
      <CardContent>
        <Accordion type="single" collapsible className="w-full">
          {FAQ.map((item, i) => (
            <AccordionItem key={i} value={`faq-${i}`}>
              <AccordionTrigger className="text-left">{item.q}</AccordionTrigger>
              <AccordionContent className="text-muted-foreground">{item.a}</AccordionContent>
            </AccordionItem>
          ))}
        </Accordion>
      </CardContent>
    </Card>
    </GlassCard>
  );
}
