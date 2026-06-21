import { useEffect, useState } from "react";
import { getLunarDate, getLunarMonth, pick } from "@pithii/shared";
import { useLanguage } from "../context/LanguageContext";

type Props = {
  selectedDate?: string;
  onSelectDate?: (date: string) => void;
};

export function LunarCalendarPanel({ selectedDate, onSelectDate }: Props) {
  const { lang } = useLanguage();
  const now = new Date();
  const [year, setYear] = useState(now.getFullYear());
  const [month, setMonth] = useState(now.getMonth() + 1);
  const [days, setDays] = useState<Array<{ date: string; isAuspicious: boolean; isSil: boolean }>>([]);
  const [preview, setPreview] = useState("");

  useEffect(() => {
    getLunarMonth(year, month).then(setDays);
  }, [year, month]);

  useEffect(() => {
    if (!selectedDate) return;
    getLunarDate(selectedDate, lang === "kh" ? "km" : "en").then((d) =>
      setPreview(String(d.formatted ?? "")),
    );
  }, [selectedDate, lang]);

  return (
    <div className="glass-strong rounded-[22px] p-5">
      <h3 className="font-khmer font-bold">
        {pick(lang, "📅 ប្រតិទិនចន្ទខ្មែរ", "📅 Khmer lunar calendar")}
      </h3>
      <div className="mt-3 flex gap-2">
        <select className="field w-auto" value={month} onChange={(e) => setMonth(Number(e.target.value))}>
          {Array.from({ length: 12 }, (_, i) => i + 1).map((m) => (
            <option key={m} value={m}>{m}</option>
          ))}
        </select>
        <select className="field w-auto" value={year} onChange={(e) => setYear(Number(e.target.value))}>
          {[year - 1, year, year + 1].map((y) => (
            <option key={y} value={y}>{y}</option>
          ))}
        </select>
      </div>
      <p className="mt-2 text-xs text-muted">
        {pick(lang, "⭐ ថ្ងៃល្អ · ○ ថ្ងៃសីល", "⭐ auspicious · ○ sil day")}
      </p>
      <div className="mt-3 grid grid-cols-7 gap-1 text-center text-xs">
        {days.map((d) => {
          const day = Number(d.date.slice(-2));
          const isSelected = selectedDate === d.date;
          return (
            <button
              key={d.date}
              type="button"
              className={`rounded-lg py-2 ${isSelected ? "bg-accent text-black" : d.isAuspicious ? "bg-white/10" : "bg-white/5 text-muted"} ${onSelectDate ? "cursor-pointer hover:bg-white/15" : ""}`}
              onClick={() => onSelectDate?.(d.date)}
              title={d.date}
            >
              {day}
              {d.isSil && <span className="block text-[10px]">○</span>}
              {d.isAuspicious && !d.isSil && <span className="block text-[10px]">⭐</span>}
            </button>
          );
        })}
      </div>
      {preview && <p className="font-khmer mt-4 text-sm text-accent">{preview}</p>}
    </div>
  );
}
