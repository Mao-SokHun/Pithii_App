import { FormEvent, useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import {
  getPublicInvite,
  pick,
  submitPublicRsvp,
  t,
  type Guest,
  type InviteConfig,
  type RsvpStatus,
} from "@pithii/shared";
import { useLanguage } from "../../context/LanguageContext";
import { GlassShell } from "../../components/GlassShell";
import { InvitePreview } from "../../components/InvitePreview";
import { Navbar } from "../../components/Navbar";

type InviteData = {
  id: string;
  name: string;
  nameKh?: string;
  eventType?: string;
  date?: string;
  timeStart?: string;
  timeEnd?: string;
  location?: string;
  locationLat?: number;
  locationLng?: number;
  coverImageUrl?: string;
  khmerDay?: string;
  confirmedGuests?: number;
  inviteConfig?: InviteConfig | null;
  inviteUrl?: string;
  qrImage?: string;
};

const RSVP_LABEL: Partial<Record<RsvpStatus, { kh: string; en: string }>> = {
  CONFIRMED: { kh: "✓ ចូលរួម", en: "✓ Attending" },
  DECLINED: { kh: "✗ មិនចូលរួម", en: "✗ Decline" },
  MAYBE: { kh: "? មិនច្បាស់", en: "? Maybe" },
};

export function PublicInvitePage() {
  const { id } = useParams<{ id: string }>();
  const { lang } = useLanguage();
  const [event, setEvent] = useState<InviteData | null>(null);
  const [loading, setLoading] = useState(true);
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [rsvpStatus, setRsvpStatus] = useState<RsvpStatus>("CONFIRMED");
  const [plusOnes, setPlusOnes] = useState("0");
  const [mealPreference, setMealPreference] = useState("");
  const [done, setDone] = useState(false);
  const [checkinUrl, setCheckinUrl] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    if (!id) return;
    setLoading(true);
    getPublicInvite(id)
      .then((d) => setEvent(d as InviteData))
      .catch(() => setEvent(null))
      .finally(() => setLoading(false));
  }, [id]);

  async function onRsvp(e: FormEvent) {
    e.preventDefault();
    if (!id) return;
    setError("");
    try {
      const guest = await submitPublicRsvp(id, {
        name,
        phone: phone || undefined,
        rsvpStatus,
        plusOnes: Number(plusOnes) || 0,
        mealPreference: mealPreference || undefined,
      }) as Guest & { checkinUrl?: string; updated?: boolean };
      if (guest.checkinUrl) setCheckinUrl(guest.checkinUrl);
      else if (guest.qrCode) setCheckinUrl(`${window.location.origin}/checkin/${guest.qrCode}`);
      setDone(true);
    } catch (err) {
      setError(err instanceof Error ? err.message : t(lang, "authError"));
    }
  }

  if (loading) {
    return (
      <GlassShell>
        <Navbar />
        <div className="flex items-center justify-center p-8">
          <div className="shimmer h-48 w-full max-w-md rounded-2xl" />
        </div>
      </GlassShell>
    );
  }

  if (!event) {
    return (
      <GlassShell>
        <Navbar />
        <main className="mx-auto max-w-lg px-4 py-16 text-center">
          <p className="text-4xl">😕</p>
          <p className="font-khmer mt-4 text-xl">{pick(lang, "រកមិនឃើញសំបុត្រ", "Invitation not found")}</p>
          <Link to="/" className="btn-primary mt-6 inline-flex">{pick(lang, "ទំព័រដើម", "Home")}</Link>
        </main>
      </GlassShell>
    );
  }

  return (
    <GlassShell className="min-h-dvh">
      <Navbar />
      <main className="mx-auto max-w-lg px-4 py-8 pb-16">
        <InvitePreview
          event={event}
          config={event.inviteConfig}
          inviteUrl={event.inviteUrl}
          qrImageUrl={event.qrImage}
        />

        {event.confirmedGuests != null && event.confirmedGuests > 0 && (
          <p className="mt-4 text-center text-xs text-muted">
            {event.confirmedGuests} {pick(lang, "នាក់បាន RSVP", "guests confirmed")}
          </p>
        )}

        <div className="section-card mt-8">
          <div className="section-card-header">
            <h2 className="font-khmer font-bold">{pick(lang, "RSVP", "RSVP")}</h2>
          </div>
          <div className="section-card-body">
            {done ? (
              <div className="text-center">
                <p className="font-khmer text-xl text-accent">{pick(lang, "✓ បានទទួល!", "✓ Received!")}</p>
                {checkinUrl && (
                  <Link to={checkinUrl.replace(window.location.origin, "")} className="btn-primary mt-4 inline-flex">
                    {pick(lang, "Check-in QR", "Check-in QR")}
                  </Link>
                )}
              </div>
            ) : (
              <form className="space-y-3" onSubmit={onRsvp}>
                <input className="field font-khmer" placeholder={t(lang, "name")} value={name} onChange={(e) => setName(e.target.value)} required />
                <input className="field" placeholder={t(lang, "phone")} value={phone} onChange={(e) => setPhone(e.target.value)} />
                <div className="flex gap-2">
                  {(["CONFIRMED", "MAYBE", "DECLINED"] as RsvpStatus[]).map((s) => (
                    <button
                      key={s}
                      type="button"
                      className={`flex-1 rounded-xl py-2 text-xs font-medium ${rsvpStatus === s ? "bg-accent/20 ring-1 ring-accent/40" : "bg-white/5"}`}
                      onClick={() => setRsvpStatus(s)}
                    >
                      {pick(lang, RSVP_LABEL[s]?.kh ?? s, RSVP_LABEL[s]?.en ?? s)}
                    </button>
                  ))}
                </div>
                <input className="field" type="number" min={0} placeholder={pick(lang, "ភ្ញៀវបន្ថែម", "+ guests")} value={plusOnes} onChange={(e) => setPlusOnes(e.target.value)} />
                {rsvpStatus === "CONFIRMED" && (
                  <select className="field" value={mealPreference} onChange={(e) => setMealPreference(e.target.value)}>
                    <option value="">{pick(lang, "អាហារ — ធម្មតា", "Meal — Standard")}</option>
                    <option value="vegetarian">{pick(lang, "បួស", "Vegetarian")}</option>
                    <option value="halal">Halal</option>
                    <option value="kids">{pick(lang, "កុមារ", "Kids menu")}</option>
                  </select>
                )}
                <p className="text-xs text-muted">{pick(lang, "បញ្ចូលទូរស័ព្ទដើម្បីកែ RSVP ពេលក្រោយ", "Add phone to update your RSVP later")}</p>
                {error && <p className="text-sm text-danger">{error}</p>}
                <button type="submit" className="btn-primary w-full">{pick(lang, "ផ្ញើ RSVP", "Send RSVP")}</button>
              </form>
            )}
          </div>
        </div>
      </main>
    </GlassShell>
  );
}
