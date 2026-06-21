import { FormEvent, useState } from "react";
import { useNavigate, useOutletContext } from "react-router-dom";
import {
  deleteEvent,
  pick,
  setEventCover,
  setEventKhqr,
  t,
  updateEvent,
} from "@pithii/shared";
import { useLanguage } from "../../context/LanguageContext";
import type { EventOutletContext } from "../../components/EventLayout";
import { PageHeader } from "../../components/ui";
import { PhotoUploader } from "../../components/PhotoUploader";
import { LunarCalendarPanel } from "../../components/LunarCalendarPanel";

export function EventSettingsPage() {
  const { lang } = useLanguage();
  const { event, reloadEvent } = useOutletContext<EventOutletContext>();
  const navigate = useNavigate();
  const [name, setName] = useState(event.name);
  const [nameKh, setNameKh] = useState(event.nameKh ?? "");
  const [location, setLocation] = useState(event.location ?? "");
  const [date, setDate] = useState(event.date ? event.date.slice(0, 10) : "");
  const [budgetTotal, setBudgetTotal] = useState(String(event.budgetTotal ?? ""));
  const [khqrAccount, setKhqrAccount] = useState(event.khqrAccount ?? "");
  const [khqrMerchantName, setKhqrMerchantName] = useState(event.khqrMerchantName ?? "");
  const [khqrCurrency, setKhqrCurrency] = useState<"USD" | "KHR">(
    (event.khqrCurrency as "USD" | "KHR") ?? "USD",
  );
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  async function onSave(e: FormEvent) {
    e.preventDefault();
    setSaving(true);
    setError("");
    try {
      await updateEvent(event.id, {
        name,
        nameKh: nameKh || undefined,
        location: location || undefined,
        date: date ? new Date(date).toISOString() : undefined,
        budgetTotal: budgetTotal ? Number(budgetTotal) : undefined,
      });
      if (khqrAccount && khqrMerchantName) {
        await setEventKhqr(event.id, { khqrAccount, khqrMerchantName, khqrCurrency });
      }
      reloadEvent();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Save failed");
    } finally {
      setSaving(false);
    }
  }

  async function onCover(url: string) {
    await setEventCover(event.id, url);
    reloadEvent();
  }

  async function onDelete() {
    if (!confirm(pick(lang, "លុបពិធីនេះ?", "Delete this event?"))) return;
    await deleteEvent(event.id);
    navigate("/dashboard");
  }

  return (
    <div>
      <PageHeader title="Settings" titleKh="ការកំណត់" />

      <form className="glass-strong space-y-4 rounded-[22px] p-5" onSubmit={onSave}>
        <label className="block">
          <span className="label">{t(lang, "eventName")}</span>
          <input className="field" value={name} onChange={(e) => setName(e.target.value)} required />
        </label>
        <label className="block">
          <span className="label">{t(lang, "nameKh")}</span>
          <input className="field font-khmer" value={nameKh} onChange={(e) => setNameKh(e.target.value)} />
        </label>
        <label className="block">
          <span className="label">{t(lang, "eventDate")}</span>
          <input className="field" type="date" value={date} onChange={(e) => setDate(e.target.value)} />
        </label>
        {event.khmerDay && (
          <p className="font-khmer text-sm text-accent">🌙 {event.khmerDay}</p>
        )}
        <label className="block">
          <span className="label">{t(lang, "location")}</span>
          <input className="field" value={location} onChange={(e) => setLocation(e.target.value)} />
        </label>
        <label className="block">
          <span className="label">{pick(lang, "ថវិកាគោល", "Budget cap")}</span>
          <input className="field" type="number" value={budgetTotal} onChange={(e) => setBudgetTotal(e.target.value)} />
        </label>

        <div className="border-t border-white/10 pt-4">
          <h3 className="font-khmer font-bold">{pick(lang, "KHQR (ABA/Wing)", "KHQR payment")}</h3>
          <p className="mt-1 text-xs text-muted">
            {pick(lang, "Bakong account e.g. name@aba", "Bakong account e.g. name@aba")}
          </p>
          <input className="field mt-2" placeholder="yourname@aba" value={khqrAccount} onChange={(e) => setKhqrAccount(e.target.value)} />
          <input className="field mt-2 font-khmer" placeholder={pick(lang, "ឈ្មោះ merchant", "Merchant name")} value={khqrMerchantName} onChange={(e) => setKhqrMerchantName(e.target.value)} />
          <select className="field mt-2" value={khqrCurrency} onChange={(e) => setKhqrCurrency(e.target.value as "USD" | "KHR")}>
            <option value="USD">USD</option>
            <option value="KHR">KHR</option>
          </select>
        </div>

        {error && <p className="text-sm text-danger">{error}</p>}
        <button type="submit" className="btn-primary w-full" disabled={saving}>
          {t(lang, "save")}
        </button>
      </form>

      <div className="mt-6">
        <LunarCalendarPanel selectedDate={date} onSelectDate={setDate} />
      </div>

      <div className="glass-strong mt-6 rounded-[22px] p-5">
        <h3 className="font-khmer font-bold">{pick(lang, "រូបគម្រប", "Cover image")}</h3>
        {event.coverImageUrl && (
          <img src={event.coverImageUrl} alt="" className="mt-3 aspect-video w-full rounded-2xl object-cover" />
        )}
        <div className="mt-4">
          <PhotoUploader mode="auth" onUploaded={onCover} />
        </div>
      </div>

      <button type="button" className="btn-ghost mt-6 w-full text-danger" onClick={onDelete}>
        {pick(lang, "លុបពិធី", "Delete event")}
      </button>
    </div>
  );
}
