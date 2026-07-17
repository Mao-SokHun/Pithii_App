import { FormEvent, useEffect, useRef, useState } from "react";
import { useOutletContext } from "react-router-dom";
import {
  checkinGuest,
  createGuest,
  deleteGuest,
  exportGuestsCsv,
  getGuestQr,
  getGuestStats,
  importGuestsCsv,
  listGuests,
  pick,
  remindPendingGuests,
  t,
  updateGuest,
  type Guest,
  type GuestSide,
  type GuestStats,
  type RsvpStatus,
} from "@pithii/shared";
import { useLanguage } from "../../context/LanguageContext";
import type { EventOutletContext } from "../../components/EventLayout";
import { EmptyState, MetricGrid, PageHeader, ToolbarItem, ToolbarMenu } from "../../components/ui";

const RSVP_OPTIONS: RsvpStatus[] = ["CONFIRMED", "PENDING", "DECLINED", "MAYBE"];

const SIDE_LABEL: Record<GuestSide, { kh: string; en: string }> = {
  BRIDE: { kh: "ភាគីក្រមុំ", en: "Bride side" },
  GROOM: { kh: "ភាគីកំលោះ", en: "Groom side" },
  BOTH: { kh: "ទាំងពីរ", en: "Both" },
};

const MEAL_OPTIONS = [
  { value: "", km: "—", en: "—" },
  { value: "standard", km: "ធម្មតា", en: "Standard" },
  { value: "vegetarian", km: "បួស", en: "Vegetarian" },
  { value: "halal", km: "Halal", en: "Halal" },
];

const RSVP_LABEL: Record<RsvpStatus, { kh: string; en: string }> = {
  CONFIRMED: { kh: "ចូលរួម", en: "Confirmed" },
  PENDING: { kh: "រង់ចាំ", en: "Pending" },
  DECLINED: { kh: "មិនចូល", en: "Declined" },
  MAYBE: { kh: "មិនច្បាស់", en: "Maybe" },
};

export function GuestsPage() {
  const { lang } = useLanguage();
  const { event, reloadEvent } = useOutletContext<EventOutletContext>();
  const [guests, setGuests] = useState<Guest[]>([]);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState<RsvpStatus | "">("");
  const [showForm, setShowForm] = useState(false);
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [loading, setLoading] = useState(true);
  const [importError, setImportError] = useState("");
  const [qrModal, setQrModal] = useState<{ name: string; url: string; qrImage: string } | null>(null);
  const [editing, setEditing] = useState<Guest | null>(null);
  const [editName, setEditName] = useState("");
  const [editPhone, setEditPhone] = useState("");
  const [editRsvp, setEditRsvp] = useState<RsvpStatus>("PENDING");
  const [editPlusOnes, setEditPlusOnes] = useState("0");
  const [editSide, setEditSide] = useState<GuestSide>("BOTH");
  const [editMeal, setEditMeal] = useState("");
  const [editHonored, setEditHonored] = useState(false);
  const [editPartner, setEditPartner] = useState("");
  const [stats, setStats] = useState<GuestStats | null>(null);
  const [remindMsg, setRemindMsg] = useState("");
  const fileRef = useRef<HTMLInputElement>(null);

  const honoredCount = guests.filter((g) => g.isHonoredGuest).length;
  const confirmedCount = stats?.groups.find((g) => g.rsvpStatus === "CONFIRMED")?._count ?? 0;
  const pendingCount = stats?.groups.find((g) => g.rsvpStatus === "PENDING")?._count ?? 0;

  function load() {
    setLoading(true);
    listGuests(event.id, { search: search || undefined, status: filter || undefined })
      .then(setGuests)
      .finally(() => setLoading(false));
    getGuestStats(event.id).then(setStats).catch(() => setStats(null));
  }

  useEffect(() => { load(); }, [event.id, search, filter]);

  function openEdit(g: Guest) {
    setEditing(g);
    setEditName(g.name);
    setEditPhone(g.phone ?? "");
    setEditRsvp(g.rsvpStatus);
    setEditPlusOnes(String(g.plusOnes ?? 0));
    setEditSide(g.side);
    setEditMeal(g.mealPreference ?? "");
    setEditHonored(g.isHonoredGuest ?? false);
    setEditPartner(g.partnerName ?? "");
  }

  async function onAdd(e: FormEvent) {
    e.preventDefault();
    await createGuest(event.id, { name, phone, rsvpStatus: "PENDING" });
    setName("");
    setPhone("");
    setShowForm(false);
    load();
    reloadEvent();
  }

  async function onSaveEdit(e: FormEvent) {
    e.preventDefault();
    if (!editing) return;
    await updateGuest(event.id, editing.id, {
      name: editName,
      phone: editPhone || undefined,
      rsvpStatus: editRsvp,
      plusOnes: Number(editPlusOnes) || 0,
      side: editSide,
      mealPreference: editMeal || undefined,
      isHonoredGuest: editHonored,
      partnerName: editPartner || undefined,
    });
    setEditing(null);
    load();
    reloadEvent();
  }

  async function onExport() {
    const blob = await exportGuestsCsv(event.id);
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = `guests-${event.id}.csv`;
    a.click();
  }

  async function onImport(file: File) {
    setImportError("");
    try {
      const csv = await file.text();
      await importGuestsCsv(event.id, csv);
      load();
      reloadEvent();
    } catch (err) {
      setImportError(err instanceof Error ? err.message : "Import failed");
    }
  }

  async function showQr(guestId: string) {
    const data = await getGuestQr(event.id, guestId);
    setQrModal({ name: data.guestName, url: data.url, qrImage: data.qrImage });
  }

  return (
    <div>
      <PageHeader
        title="Guests"
        titleKh="ភ្ញៀវ & RSVP"
        action={
          <div className="flex w-full flex-col gap-2 sm:w-auto sm:flex-row">
            <button type="button" className="btn-primary w-full sm:w-auto" onClick={() => setShowForm(!showForm)}>
              + {t(lang, "add")}
            </button>
            <ToolbarMenu>
              <ToolbarItem onClick={onExport}>{pick(lang, "Export CSV", "Export CSV")}</ToolbarItem>
              <ToolbarItem onClick={() => fileRef.current?.click()}>{pick(lang, "Import CSV", "Import CSV")}</ToolbarItem>
              <ToolbarItem
                onClick={async () => {
                  setRemindMsg("");
                  try {
                    const r = await remindPendingGuests(event.id);
                    setRemindMsg(pick(lang, `ផ្ញើ ${r.sent}`, `Sent ${r.sent}`));
                  } catch (e) {
                    setRemindMsg(e instanceof Error ? e.message : "Failed");
                  }
                }}
              >
                {pick(lang, "រំលឹក RSVP", "Remind RSVP")}
              </ToolbarItem>
            </ToolbarMenu>
            <input ref={fileRef} type="file" accept=".csv" className="hidden" onChange={(e) => {
              const f = e.target.files?.[0];
              if (f) onImport(f);
              e.target.value = "";
            }} />
          </div>
        }
      />

      {stats && (
        <MetricGrid
          items={[
            { icon: "👥", label: pick(lang, "សរុប", "Total"), value: stats.total },
            { icon: "✓", label: pick(lang, "ចូលរួម", "Confirmed"), value: confirmedCount },
            { icon: "⏳", label: pick(lang, "រង់ចាំ", "Pending"), value: pendingCount },
            { icon: "🎫", label: pick(lang, "Check-in", "Checked in"), value: stats.checkedIn },
          ]}
        />
      )}

      {(event.eventType === "WEDDING" || event.eventType === "ENGAGEMENT") && (
        <p className={`mb-4 mt-4 text-sm ${honoredCount >= 7 && honoredCount <= 9 ? "text-accent" : "text-muted"}`}>
          🕯 {pick(lang, `ភ្ញៀវកិត្តិយស (បង្វិលពពិល): ${honoredCount} គូ`, `Honored pairs (candle ceremony): ${honoredCount}`)}
          {honoredCount > 0 && honoredCount < 7 && pick(lang, " — ត្រូវការ ៧-៩", " — need 7-9 pairs")}
        </p>
      )}

      {importError && <p className="mb-4 text-sm text-danger">{importError}</p>}
      {remindMsg && <p className="mb-4 text-sm text-accent">{remindMsg}</p>}

      {showForm && (
        <form className="glass-strong mb-6 space-y-3 rounded-[22px] p-5" onSubmit={onAdd}>
          <input className="field" placeholder={t(lang, "name")} value={name} onChange={(e) => setName(e.target.value)} required />
          <input className="field" placeholder={t(lang, "phone")} value={phone} onChange={(e) => setPhone(e.target.value)} />
          <button type="submit" className="btn-primary w-full">{t(lang, "save")}</button>
        </form>
      )}

      <div className="mb-4 flex flex-wrap gap-2">
        <input
          className="field max-w-xs flex-1"
          placeholder={t(lang, "search")}
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
        <select className="field w-auto" value={filter} onChange={(e) => setFilter(e.target.value as RsvpStatus | "")}>
          <option value="">{pick(lang, "ទាំងអស់", "All")}</option>
          {RSVP_OPTIONS.map((s) => (
            <option key={s} value={s}>{pick(lang, RSVP_LABEL[s].kh, RSVP_LABEL[s].en)}</option>
          ))}
        </select>
      </div>

      {loading && <div className="shimmer h-24" />}
      {!loading && guests.length === 0 && (
        <EmptyState icon="👥" message={pick(lang, "មិនទាន់មានភ្ញៀវ", "No guests yet")} />
      )}

      <div className="space-y-2">
        {guests.map((g) => (
          <div key={g.id} className="card card-static flex flex-wrap items-center justify-between gap-3 p-4">
            <div>
              <p className="font-khmer font-semibold">{g.nameKh || g.name}</p>
              <p className="text-sm text-muted">
                {g.phone ?? "—"} · {pick(lang, RSVP_LABEL[g.rsvpStatus].kh, RSVP_LABEL[g.rsvpStatus].en)}
                {" · "}{pick(lang, SIDE_LABEL[g.side].kh, SIDE_LABEL[g.side].en)}
                {(g.plusOnes ?? 0) > 0 && ` · +${g.plusOnes}`}
                {g.isHonoredGuest && ` · 🕯 ${pick(lang, "កិត្តិយស", "Honored")}`}
              </p>
            </div>
            <div className="flex shrink-0 gap-2">
              <div className="hidden flex-wrap gap-2 sm:flex">
                <button type="button" className="btn-ghost text-xs" onClick={() => openEdit(g)}>
                  {t(lang, "edit")}
                </button>
                {g.qrCode && (
                  <button type="button" className="btn-ghost text-xs" onClick={() => showQr(g.id)}>
                    QR
                  </button>
                )}
                {!g.checkedIn && (
                  <button
                    type="button"
                    className="btn-ghost text-xs"
                    onClick={async () => { await checkinGuest(event.id, g.id); load(); }}
                  >
                    {t(lang, "checkin")}
                  </button>
                )}
                {g.checkedIn && <span className="badge">✓ {t(lang, "checkin")}</span>}
                <button
                  type="button"
                  className="btn-ghost text-xs text-danger"
                  onClick={async () => { await deleteGuest(event.id, g.id); load(); reloadEvent(); }}
                >
                  {t(lang, "delete")}
                </button>
              </div>
              <details className="guest-actions-menu relative sm:hidden">
                <summary className="btn-ghost list-none cursor-pointer px-3 text-xs [&::-webkit-details-marker]:hidden">
                  ⋮
                </summary>
                <div className="glass-strong absolute right-0 z-10 mt-1 min-w-[9rem] rounded-xl p-1 shadow-xl">
                  <button type="button" className="guest-actions-item" onClick={() => openEdit(g)}>
                    {t(lang, "edit")}
                  </button>
                  {g.qrCode && (
                    <button type="button" className="guest-actions-item" onClick={() => showQr(g.id)}>
                      QR
                    </button>
                  )}
                  {!g.checkedIn && (
                    <button
                      type="button"
                      className="guest-actions-item"
                      onClick={async () => { await checkinGuest(event.id, g.id); load(); }}
                    >
                      {t(lang, "checkin")}
                    </button>
                  )}
                  <button
                    type="button"
                    className="guest-actions-item text-danger"
                    onClick={async () => { await deleteGuest(event.id, g.id); load(); reloadEvent(); }}
                  >
                    {t(lang, "delete")}
                  </button>
                </div>
              </details>
              {g.checkedIn && <span className="badge sm:hidden">✓</span>}
            </div>
          </div>
        ))}
      </div>

      {editing && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4" onClick={() => setEditing(null)}>
          <form className="glass-strong w-full max-w-md rounded-[28px] p-6" onClick={(e) => e.stopPropagation()} onSubmit={onSaveEdit}>
            <p className="font-khmer font-bold">{pick(lang, "កែភ្ញៀវ", "Edit guest")}</p>
            <div className="mt-4 space-y-3">
              <input className="field" placeholder={t(lang, "name")} value={editName} onChange={(e) => setEditName(e.target.value)} required />
              <input className="field" placeholder={t(lang, "phone")} value={editPhone} onChange={(e) => setEditPhone(e.target.value)} />
              <select className="field" value={editRsvp} onChange={(e) => setEditRsvp(e.target.value as RsvpStatus)}>
                {RSVP_OPTIONS.map((s) => (
                  <option key={s} value={s}>{pick(lang, RSVP_LABEL[s].kh, RSVP_LABEL[s].en)}</option>
                ))}
              </select>
              <input className="field" type="number" min="0" placeholder={pick(lang, "ភ្ញៀវបន្ថែម", "Plus ones")} value={editPlusOnes} onChange={(e) => setEditPlusOnes(e.target.value)} />
              <select className="field" value={editSide} onChange={(e) => setEditSide(e.target.value as GuestSide)}>
                {(["BRIDE", "GROOM", "BOTH"] as GuestSide[]).map((s) => (
                  <option key={s} value={s}>{pick(lang, SIDE_LABEL[s].kh, SIDE_LABEL[s].en)}</option>
                ))}
              </select>
              <select className="field" value={editMeal} onChange={(e) => setEditMeal(e.target.value)}>
                {MEAL_OPTIONS.map((m) => (
                  <option key={m.value} value={m.value}>{pick(lang, m.km, m.en)}</option>
                ))}
              </select>
              <label className="flex items-center gap-2 text-sm">
                <input type="checkbox" checked={editHonored} onChange={(e) => setEditHonored(e.target.checked)} />
                {pick(lang, "🕯 ភ្ញៀវកិត្តិយស (បង្វិលពពិល)", "🕯 Honored guest (candle ceremony)")}
              </label>
              {editHonored && (
                <input className="field font-khmer" placeholder={pick(lang, "ឈ្មោះដៃគូ", "Partner name")} value={editPartner} onChange={(e) => setEditPartner(e.target.value)} />
              )}
            </div>
            <div className="mt-4 flex gap-2">
              <button type="button" className="btn-ghost flex-1" onClick={() => setEditing(null)}>{pick(lang, "បោះបង់", "Cancel")}</button>
              <button type="submit" className="btn-primary flex-1">{t(lang, "save")}</button>
            </div>
          </form>
        </div>
      )}

      {qrModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4" onClick={() => setQrModal(null)}>
          <div className="glass-strong max-w-sm rounded-[28px] p-6 text-center" onClick={(e) => e.stopPropagation()}>
            <p className="font-khmer font-bold">{qrModal.name}</p>
            <img src={qrModal.qrImage} alt="QR" className="mx-auto mt-4 h-48 w-48" />
            <p className="mt-3 break-all text-xs text-muted">{qrModal.url}</p>
            <button type="button" className="btn-primary mt-4 w-full" onClick={() => setQrModal(null)}>
              {pick(lang, "បិទ", "Close")}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
