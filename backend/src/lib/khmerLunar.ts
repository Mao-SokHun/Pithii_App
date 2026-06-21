import {
  formatKhmerDate,
  isSilDay,
  toKhmerLunarDate,
  type KhmerLunarDate,
} from "khmer-chhankitek-calendar";

export function getLunarForDate(date: Date | string): KhmerLunarDate {
  return toKhmerLunarDate(date);
}

export function formatLunar(date: Date | string, locale: "km" | "en" = "km"): string {
  return formatKhmerDate(date, { locale, format: "full", useKhmerNumbers: locale === "km" });
}

export function getLunarMonthGrid(year: number, month: number) {
  const days: Array<{
    date: string;
    lunar: KhmerLunarDate;
    isSil: boolean;
    isAuspicious: boolean;
  }> = [];
  const last = new Date(year, month, 0).getDate();
  for (let d = 1; d <= last; d++) {
    const dt = new Date(year, month - 1, d);
    const lunar = toKhmerLunarDate(dt);
    const sil = isSilDay(dt);
    const auspicious =
      !sil &&
      (lunar.moonDay === 1 ||
        lunar.moonDay === 5 ||
        lunar.moonDay === 7 ||
        lunar.moonDay === 9 ||
        lunar.moonDay === 15);
    days.push({
      date: dt.toISOString().slice(0, 10),
      lunar,
      isSil: sil,
      isAuspicious: auspicious,
    });
  }
  return days;
}

export { formatKhmerDate, isSilDay, toKhmerLunarDate };
