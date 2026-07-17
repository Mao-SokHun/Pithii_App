import { FormEvent, useEffect, useState } from "react";
import { useNavigate, useOutletContext } from "react-router-dom";
import {
  deleteEvent,
  inviteCollaborator,
  listCollaborators,
  pick,
  removeCollaborator,
  setEventCover,
  setEventKhqr,
  t,
  updateEvent,
  type EventCollaborator,
  type EventStatus,
} from "@pithii/shared";
import { useLanguage } from "../../context/LanguageContext";
import type { EventOutletContext } from "../../components/EventLayout";
import { PageHeader } from "../../components/ui";
import { PhotoUploader } from "../../components/PhotoUploader";
import { LunarCalendarPanel } from "../../components/LunarCalendarPanel";

const STATUS_OPTIONS: EventStatus[] = ["PLANNING", "CONFIRMED", "DONE", "CANCELLED"];

export function EventSettingsPage() {
  const { lang } = useLanguage();
  const { event, reloadEvent } = useOutletContext<EventOutletContext>();
  const navigate = useNavigate();
  const [name, setName] = useState(event.name);
  const [nameKh, setNameKh] = useState(event.nameKh ?? "");
  const [location, setLocation] = useState(event.location ?? "");
  const [date, setDate] = useState(event.date ? event.date.slice(0, 10) : "");
  const [timeStart, setTimeStart] = useState(event.timeStart ?? "");
  const [timeEnd, setTimeEnd] = useState(event.timeEnd ?? "");
  const [status, setStatus] = useState<EventStatus>(event.status ?? "PLANNING");
  const [guestLimit, setGuestLimit] = useState(String(event.guestLimit ?? 100));
  const [locationLat, setLocationLat] = useState(event.locationLat != null ? String(event.locationLat) : "");
  const [locationLng, setLocationLng] = useState(event.locationLng != null ? String(event.locationLng) : "");
  const [budgetTotal, setBudgetTotal] = useState(String(event.budgetTotal ?? ""));
  const [khqrAccount, setKhqrAccount] = useState(event.khqrAccount ?? "");
  const [khqrMerchantName, setKhqrMerchantName] = useState(event.khqrMerchantName ?? "");
  const [khqrCurrency, setKhqrCurrency] = useState<"USD" | "KHR">(
    (event.khqrCurrency as "USD" | "KHR") ?? "USD",
  );
  const [collaborators, setCollaborators] = useState<EventCollaborator[]>([]);
  const [collabEmail, setCollabEmail] = useState("");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    listCollaborators(event.id).then(setCollaborators).catch(() => setCollaborators([]));
  }, [event.id]);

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
        timeStart: timeStart || undefined,
        timeEnd: timeEnd || undefined,
        status,
        guestLimit: guestLimit ? Number(guestLimit) : undefined,
        locationLat: locationLat ? Number(locationLat) : undefined,
        locationLng: locationLng ? Number(locationLng) : undefined,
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

  async function onInviteCollab(e: FormEvent) {
    e.preventDefault();
    if (!collabEmail.trim()) return;
    try {
      const c = await inviteCollaborator(event.id, collabEmail.trim());
      setCollaborators((prev) => [c, ...prev]);
      setCollabEmail("");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Invite failed");
    }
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
        <div className="grid gap-4 sm:grid-cols-2">
          <label className="block">
            <span className="label">{t(lang, "eventDate")}</span>
            <input className="field" type="date" value={date} onChange={(e) => setDate(e.target.value)} />
          </label>
          <label className="block">
            <span className="label">{pick(lang, "ស្ថានភាព", "Status")}</span>
            <select className="field" value={status} onChange={(e) => setStatus(e.target.value as EventStatus)}>
              {STATUS_OPTIONS.map((s) => (
                <option key={s} value={s}>{s}</option>
              ))}
            </select>
          </label>
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <label className="block">
            <span className="label">{pick(lang, "ចាប់ផ្តើម", "Start time")}</span>
            <input className="field" type="time" value={timeStart} onChange={(e) => setTimeStart(e.target.value)} />
          </label>
          <label className="block">
            <span className="label">{pick(lang, "បញ្ចប់", "End time")}</span>
            <input className="field" type="time" value={timeEnd} onChange={(e) => setTimeEnd(e.target.value)} />
          </label>
        </div>
        {event.khmerDay && (
          <p className="font-khmer text-sm text-accent">🌙 {event.khmerDay}</p>
        )}
        <label className="block">
          <span className="label">{t(lang, "location")}</span>
          <input className="field" value={location} onChange={(e) => setLocation(e.target.value)} />
        </label>
        <div className="grid gap-4 sm:grid-cols-2">
          <label className="block">
            <span className="label">{pick(lang, "Latitude", "Latitude")}</span>
            <input className="field" inputMode="decimal" value={locationLat} onChange={(e) => setLocationLat(e.target.value)} placeholder="11.5564" />
          </label>
          <label className="block">
            <span className="label">{pick(lang, "Longitude", "Longitude")}</span>
            <input className="field" inputMode="decimal" value={locationLng} onChange={(e) => setLocationLng(e.target.value)} placeholder="104.9282" />
          </label>
        </div>
        <label className="block">
          <span className="label">{pick(lang, "ដែនកំណត់ភ្ញៀវ", "Guest limit")}</span>
          <input className="field" type="number" min="1" value={guestLimit} onChange={(e) => setGuestLimit(e.target.value)} />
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

      <div className="glass-strong mt-6 rounded-[22px] p-5">
        <h3 className="font-khmer font-bold">{pick(lang, "គ្រួសារសហការ", "Co-planners")}</h3>
        <p className="mt-1 text-xs text-muted">
          {pick(lang, "អញ្ជើញសាច់ញាតិជួយរៀបចំ", "Invite family to help plan")}
        </p>
        <form className="mt-3 flex flex-col gap-2 sm:flex-row" onSubmit={onInviteCollab}>
          <input
            className="field flex-1"
            type="email"
            placeholder="email@example.com"
            value={collabEmail}
            onChange={(e) => setCollabEmail(e.target.value)}
            required
          />
          <button type="submit" className="btn-primary shrink-0">
            + {pick(lang, "អញ្ជើញ", "Invite")}
          </button>
        </form>
        <div className="mt-4 space-y-2">
          {collaborators.map((c) => (
            <div key={c.id} className="flex items-center justify-between rounded-xl bg-white/5 px-3 py-2">
              <div>
                <p className="text-sm font-medium">{c.user?.nameKh || c.user?.name || c.email}</p>
                <p className="text-xs text-muted">{c.role} · {c.email}</p>
              </div>
              <button
                type="button"
                className="btn-ghost text-xs text-danger"
                onClick={async () => {
                  await removeCollaborator(event.id, c.id);
                  setCollaborators((prev) => prev.filter((x) => x.id !== c.id));
                }}
              >
                {t(lang, "delete")}
              </button>
            </div>
          ))}
          {collaborators.length === 0 && (
            <p className="text-sm text-muted">{pick(lang, "មិនទាន់មាន", "None yet")}</p>
          )}
        </div>
      </div>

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
