import { FormEvent, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  EVENT_TYPES,
  createEvent,
  eventTypeLabel,
  pick,
  t,
} from "@pithii/shared";
import { useLanguage } from "../context/LanguageContext";
import { AppNavbar } from "../components/Navbar";
import { GlassShell } from "../components/GlassShell";
import { LunarCalendarPanel } from "../components/LunarCalendarPanel";

const STEPS = [
  { kh: "ព័ត៌មាន", en: "Basics" },
  { kh: "កាលបរិច្ឆេទ", en: "When & where" },
  { kh: "ថវិកា", en: "Budget" },
  { kh: "ពិនិត្យ", en: "Review" },
];

export function CreateEventWizard() {
  const { lang } = useLanguage();
  const navigate = useNavigate();
  const [step, setStep] = useState(0);
  const [name, setName] = useState("");
  const [nameKh, setNameKh] = useState("");
  const [eventType, setEventType] = useState<(typeof EVENT_TYPES)[number]>("WEDDING");
  const [date, setDate] = useState("");
  const [timeStart, setTimeStart] = useState("");
  const [location, setLocation] = useState("");
  const [guestLimit, setGuestLimit] = useState("");
  const [budgetTotal, setBudgetTotal] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    if (step < STEPS.length - 1) {
      setStep(step + 1);
      return;
    }
    setLoading(true);
    setError("");
    try {
      const event = await createEvent({
        name,
        nameKh: nameKh || undefined,
        eventType,
        date: date ? new Date(date).toISOString() : undefined,
        timeStart: timeStart || undefined,
        location: location || undefined,
        guestLimit: guestLimit ? Number(guestLimit) : undefined,
        budgetTotal: budgetTotal ? Number(budgetTotal) : undefined,
      });
      navigate(`/events/${event.id}`);
    } catch (err) {
      setError(err instanceof Error ? err.message : t(lang, "authError"));
    } finally {
      setLoading(false);
    }
  }

  return (
    <GlassShell>
      <AppNavbar />
      <main className="mx-auto max-w-xl px-4 py-8">
        <Link to="/dashboard" className="text-sm text-muted transition hover:text-white">
          ← {pick(lang, "ត្រឡប់", "Back")}
        </Link>
        <h1 className="font-khmer mt-4 text-3xl font-bold">{t(lang, "createEvent")}</h1>

        <div className="mt-6 flex gap-2">
          {STEPS.map((s, i) => (
            <div
              key={s.en}
              className={`flex-1 rounded-xl py-2 text-center text-xs font-medium ${
                i <= step ? "bg-white/14 text-white" : "bg-white/5 text-white/40"
              }`}
            >
              {pick(lang, s.kh, s.en)}
            </div>
          ))}
        </div>

        <form className="glass-strong mt-8 space-y-4 rounded-[28px] p-6" onSubmit={onSubmit}>
          {step === 0 && (
            <>
              <label className="block">
                <span className="label">{t(lang, "eventName")}</span>
                <input className="field" value={name} onChange={(e) => setName(e.target.value)} required />
              </label>
              <label className="block">
                <span className="label">{t(lang, "nameKh")}</span>
                <input className="field font-khmer" value={nameKh} onChange={(e) => setNameKh(e.target.value)} />
              </label>
              <label className="block">
                <span className="label">{t(lang, "eventType")}</span>
                <select
                  className="field"
                  value={eventType}
                  onChange={(e) => setEventType(e.target.value as typeof eventType)}
                >
                  {EVENT_TYPES.map((type) => (
                    <option key={type} value={type}>
                      {eventTypeLabel(lang, type)}
                    </option>
                  ))}
                </select>
              </label>
            </>
          )}

          {step === 1 && (
            <>
              <label className="block">
                <span className="label">{t(lang, "eventDate")}</span>
                <input className="field" type="date" value={date} onChange={(e) => setDate(e.target.value)} />
              </label>
              <label className="block">
                <span className="label">{pick(lang, "ម៉ោង", "Start time")}</span>
                <input className="field" type="time" value={timeStart} onChange={(e) => setTimeStart(e.target.value)} />
              </label>
              <label className="block">
                <span className="label">{t(lang, "location")}</span>
                <input className="field" value={location} onChange={(e) => setLocation(e.target.value)} />
              </label>
              <LunarCalendarPanel selectedDate={date} onSelectDate={setDate} />
            </>
          )}

          {step === 2 && (
            <>
              <label className="block">
                <span className="label">{pick(lang, "ចំនួនភ្ញៀវ (ប៉ាន់)", "Guest estimate")}</span>
                <input className="field" type="number" min="1" value={guestLimit} onChange={(e) => setGuestLimit(e.target.value)} />
              </label>
              <label className="block">
                <span className="label">{pick(lang, "ថវិកាគោល ($)", "Budget cap ($)")}</span>
                <input className="field" type="number" min="0" value={budgetTotal} onChange={(e) => setBudgetTotal(e.target.value)} />
              </label>
            </>
          )}

          {step === 3 && (
            <div className="space-y-3 text-sm">
              <p><span className="text-muted">{t(lang, "eventName")}:</span> {nameKh || name}</p>
              <p><span className="text-muted">{t(lang, "eventType")}:</span> {eventTypeLabel(lang, eventType)}</p>
              {date && <p><span className="text-muted">{t(lang, "eventDate")}:</span> {date}</p>}
              {location && <p><span className="text-muted">{t(lang, "location")}:</span> {location}</p>}
              {guestLimit && <p><span className="text-muted">{pick(lang, "ភ្ញៀវ", "Guests")}:</span> {guestLimit}</p>}
              {budgetTotal && <p><span className="text-muted">{pick(lang, "ថវិកា", "Budget")}:</span> ${budgetTotal}</p>}
            </div>
          )}

          {error && <p className="text-sm text-danger">{error}</p>}
          <div className="flex gap-3 pt-2">
            {step > 0 && (
              <button type="button" className="btn-ghost flex-1 py-3.5" onClick={() => setStep(step - 1)}>
                {pick(lang, "មុន", "Back")}
              </button>
            )}
            <button type="submit" className="btn-primary flex-1 py-3.5" disabled={loading}>
              {step < STEPS.length - 1
                ? pick(lang, "បន្ទាប់", "Next")
                : loading
                  ? pick(lang, "កំពុង…", "Creating…")
                  : t(lang, "save")}
            </button>
          </div>
        </form>
      </main>
    </GlassShell>
  );
}
