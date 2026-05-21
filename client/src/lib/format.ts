/** Форматирование суммы в белорусских рублях */
export function formatBYN(amount: number): string {
  return (
    new Intl.NumberFormat("ru-BY", {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }).format(amount) + " BYN"
  );
}

/** Подпись месяца для сохранения, напр. «Май 2026» */
export function formatMonthLabel(date = new Date()): string {
  return date.toLocaleDateString("ru-RU", { month: "long", year: "numeric" });
}
