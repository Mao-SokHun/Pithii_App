import { FormEvent, useEffect, useState } from "react";
import { useOutletContext } from "react-router-dom";
import {
  confirmGift,
  createGift,
  createReciprocityEntry,
  deleteGift,
  getEventKhqr,
  getShareLinks,
  listGifts,
  listReciprocity,
  pick,
  repayReciprocity,
  t,
  type MoneyGift,
  type ReciprocityEntry,
} from "@pithii/shared";
import { useLanguage } from "../../context/LanguageContext";
import type { EventOutletContext } from "../../components/EventLayout";
import {
  FeatureHero,
  MetricGrid,
  SectionCard,
  copyText,
  formatMoney,
} from "../../components/ui";

export function GiftsPage() {
  const { lang } = useLanguage();
  const { event } = useOutletContext<EventOutletContext>();
  const [gifts, setGifts] = useState<MoneyGift[]>([]);
  const [total, setTotal] = useState(0);
  const [giftUrl, setGiftUrl] = useState("");
  const [qrImage, setQrImage] = useState("");
  const [previewAmount, setPreviewAmount] = useState("10");
  const [senderName, setSenderName] = useState("");
  const [amount, setAmount] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [copied, setCopied] = useState(false);
  const [reciprocity, setReciprocity] = useState<ReciprocityEntry[]>([]);
  const [owedTotal, setOwedTotal] = useState(0);
  const [recipName, setRecipName] = useState("");
  const [recipAmount, setRecipAmount] = useState("");
  const [recipNote, setRecipNote] = useState("");
  const [showRecipForm, setShowRecipForm] = useState(false);

  function load() {
    listGifts(event.id).then((d) => { setGifts(d.gifts); setTotal(d.total); });
    getShareLinks(event.id).then((l) => setGiftUrl(l.giftUrl));
    listReciprocity("OWED").then((d) => { setReciprocity(d.entries); setOwedTotal(d.owedTotal); }).catch(() => {});
  }

  useEffect(() => { load(); }, [event.id]);

  useEffect(() => {
    if (!event.khqrAccount) return;
    getEventKhqr(event.id, Number(previewAmount) || undefined)
      .then((d) => setQrImage(d.qrImage))
      .catch(() => setQrImage(""));
  }, [event.id, event.khqrAccount, previewAmount]);

  const confirmedCount = gifts.filter((g) => g.confirmed).length;

  return (
    <div>
      <FeatureHero
        icon="🧧"
        badge={pick(lang, "Killer feature", "Killer feature")}
        title="Digital Ang Pav"
        titleKh="អង្គបវឌីជីថល"
        descKh="KHQR + បញ្ជីត្រូវសងវិញ — វប្បធម៌ខ្មែរដែល app បរទេសមិនមាន"
        desc="KHQR + reciprocity ledger — Khmer culture no foreign app tracks"
      />

      <div className="mb-5 flex justify-end">
        <button type="button" className="btn-primary" onClick={() => setShowForm(!showForm)}>
          + {t(lang, "add")}
        </button>
      </div>

      <MetricGrid
        items={[
          { icon: "💵", label: t(lang, "total"), value: formatMoney(total) },
          { icon: "🧧", label: pick(lang, "អំណោយ", "Gifts"), value: gifts.length },
          { icon: "✓", label: pick(lang, "បញ្ជាក់", "Confirmed"), value: confirmedCount },
          { icon: "🔄", label: pick(lang, "ត្រូវសង", "Owed"), value: formatMoney(owedTotal) },
        ]}
      />

      <div className="mt-5 grid gap-5 lg:grid-cols-2">
        <SectionCard title="KHQR" titleKh="ទូទាត់ KHQR" accent>
          {!event.khqrAccount ? (
            <p className="text-sm text-muted">{pick(lang, "កំណត់ KHQR ក្នុង Settings", "Configure KHQR in Settings")}</p>
          ) : (
            <div className="text-center">
              <input
                className="field mx-auto max-w-[140px] text-center"
                type="number"
                value={previewAmount}
                onChange={(e) => setPreviewAmount(e.target.value)}
                placeholder="$"
              />
              <div className="mx-auto mt-4 flex h-44 w-44 items-center justify-center overflow-hidden rounded-2xl bg-white p-2 shadow-lg">
                {qrImage ? (
                  <img src={qrImage} alt="KHQR" className="h-full w-full object-contain" />
                ) : (
                  <span className="text-4xl">🧧</span>
                )}
              </div>
            </div>
          )}
        </SectionCard>

        <SectionCard
          title="Gift link"
          titleKh="តំណអំណោយ"
          action={
            <button type="button" className="btn-ghost text-xs" disabled={!giftUrl} onClick={async () => {
              await copyText(giftUrl);
              setCopied(true);
              setTimeout(() => setCopied(false), 2000);
            }}>
              {copied ? t(lang, "copied") : pick(lang, "ចម្លង", "Copy")}
            </button>
          }
        >
          <p className="break-all rounded-xl bg-black/25 px-3 py-2 font-mono text-xs text-white/60">{giftUrl || "…"}</p>
        </SectionCard>
      </div>

      {showForm && (
        <SectionCard title="Record gift" titleKh="កត់ត្រាអំណោយ" className="mt-5">
          <form className="space-y-3" onSubmit={async (e: FormEvent) => {
            e.preventDefault();
            await createGift(event.id, { senderName, amount: Number(amount) });
            setSenderName(""); setAmount(""); setShowForm(false); load();
          }}>
            <input className="field" placeholder={t(lang, "name")} value={senderName} onChange={(e) => setSenderName(e.target.value)} required />
            <input className="field" type="number" placeholder="$" value={amount} onChange={(e) => setAmount(e.target.value)} required />
            <button type="submit" className="btn-primary w-full">{t(lang, "save")}</button>
          </form>
        </SectionCard>
      )}

      <SectionCard title="Gift log" titleKh="បញ្ជីអំណោយ" className="mt-5">
        {gifts.length === 0 ? (
          <p className="py-8 text-center text-sm text-muted">{pick(lang, "មិនទាន់មានអំណោយ", "No gifts logged yet")}</p>
        ) : (
          <div className="space-y-2">
            {gifts.map((g) => (
              <div
                key={g.id}
                className={`flex items-center justify-between rounded-xl px-4 py-3 ring-1 ${
                  g.confirmed ? "bg-accent/8 ring-accent/20" : "bg-white/5 ring-white/10"
                }`}
              >
                <div>
                  <p className="font-semibold">{g.senderName}</p>
                  <p className="text-sm text-accent">{formatMoney(g.amount, g.currency)}</p>
                </div>
                <div className="flex items-center gap-2">
                  {!g.confirmed ? (
                    <button type="button" className="btn-primary text-xs" onClick={async () => { await confirmGift(event.id, g.id); load(); }}>
                      {t(lang, "confirmed")}
                    </button>
                  ) : (
                    <span className="badge">{pick(lang, "បញ្ជាក់", "Confirmed")}</span>
                  )}
                  <button
                    type="button"
                    className="btn-ghost text-xs text-danger"
                    onClick={async () => {
                      if (window.confirm(pick(lang, "លុបអំណោយនេះ?", "Delete this gift?"))) {
                        await deleteGift(event.id, g.id);
                        load();
                      }
                    }}
                  >
                    {t(lang, "delete")}
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </SectionCard>

      <SectionCard title="Reciprocity ledger" titleKh="បញ្ជីត្រូវសងវិញ" accent className="mt-5">
        <p className="mb-4 text-sm text-muted">
          {pick(lang, "បញ្ជាក់អំណោយ → auto-track ត្រូវសងពេលគេមានពិធី", "Confirm gift → auto-track what you owe at their future event")}
        </p>
        <button type="button" className="btn-ghost mb-4 text-xs" onClick={() => setShowRecipForm(!showRecipForm)}>
          + {pick(lang, "កត់ត្រូវសងដោយដៃ", "Add manual entry")}
        </button>
        {showRecipForm && (
          <form className="mb-4 space-y-3 rounded-xl bg-white/5 p-4" onSubmit={async (e: FormEvent) => {
            e.preventDefault();
            await createReciprocityEntry({
              counterpartyName: recipName,
              amountReceived: Number(recipAmount),
              note: recipNote || undefined,
            });
            setRecipName(""); setRecipAmount(""); setRecipNote(""); setShowRecipForm(false); load();
          }}>
            <input className="field font-khmer" placeholder={t(lang, "name")} value={recipName} onChange={(e) => setRecipName(e.target.value)} required />
            <input className="field" type="number" placeholder="$" value={recipAmount} onChange={(e) => setRecipAmount(e.target.value)} required />
            <input className="field" placeholder={pick(lang, "កំណត់ចំណាំ", "Note")} value={recipNote} onChange={(e) => setRecipNote(e.target.value)} />
            <button type="submit" className="btn-primary w-full">{t(lang, "save")}</button>
          </form>
        )}
        {reciprocity.length === 0 ? (
          <p className="text-sm text-muted">{pick(lang, "មិនទាន់មាន", "None yet")}</p>
        ) : (
          <div className="space-y-2">
            {reciprocity.map((r) => (
              <div key={r.id} className="flex items-center justify-between rounded-xl px-4 py-3 ring-1 ring-[var(--color-rose)]/20" style={{ background: "var(--color-rose-soft)" }}>
                <div>
                  <p className="font-khmer font-semibold">{r.counterpartyName}</p>
                  <p className="text-sm text-accent">{formatMoney(r.amountReceived, r.currency)}</p>
                </div>
                <button type="button" className="btn-ghost text-xs" onClick={async () => { await repayReciprocity(r.id); load(); }}>
                  {pick(lang, "សងហើយ ✓", "Repaid ✓")}
                </button>
              </div>
            ))}
          </div>
        )}
      </SectionCard>
    </div>
  );
}
