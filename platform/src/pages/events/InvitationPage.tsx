import { FormEvent, useEffect, useMemo, useRef, useState } from "react";
import { useOutletContext } from "react-router-dom";
import {
  DEFAULT_CLOSING,
  INVITE_CEREMONY_TYPES,
  INVITE_PLACEHOLDERS,
  INVITE_SALUTATIONS,
  aiWriteInvitation,
  ceremonyTypeForEvent,
  downloadInvitePdf,
  getShareLinks,
  pick,
  saveInviteConfig,
  t,
  type InviteConfig,
  type InviteScheduleItem,
  type ShareLinks,
} from "@pithii/shared";
import { useLanguage } from "../../context/LanguageContext";
import type { EventOutletContext } from "../../components/EventLayout";
import { InvitePreview } from "../../components/InvitePreview";
import { ShareButtons } from "../../components/ShareButtons";
import { FeatureHero, SectionCard, copyText } from "../../components/ui";

const LINKS = [
  { key: "invite", label: { kh: "សំបុត្រ + RSVP", en: "Invitation + RSVP" }, urlKey: "inviteUrl" as const },
  { key: "photos", label: { kh: "រូបថត Live", en: "Photo wall" }, urlKey: "photoWallUrl" as const },
  { key: "live", label: { kh: "Timeline Live", en: "Live timeline" }, urlKey: "liveUrl" as const },
  { key: "timeline", label: { kh: "កម្មវិធី", en: "Event program" }, urlKey: "timelineUrl" as const },
  { key: "gifts", label: { kh: "អំណោយ KHQR", en: "Digital gifts" }, urlKey: "giftUrl" as const },
];

const TEMPLATES = [
  { id: "gold", km: "មាសប្រពៃណី", en: "Traditional gold" },
  { id: "lotus", km: "ផ្កាឈូក", en: "Lotus pink" },
  { id: "jade", km: "ថ្មពេជ្រ", en: "Jade green" },
];

function mergeInviteConfig(event: EventOutletContext["event"], saved?: InviteConfig | null): InviteConfig {
  return {
    templateId: "gold",
    theme: "traditional",
    salutationKm: "សេចក្តីគោរពអញ្ជើញ",
    salutationEn: "You are cordially invited",
    ceremonyTypeId: ceremonyTypeForEvent(event.eventType),
    closingKm: DEFAULT_CLOSING.km,
    closingEn: DEFAULT_CLOSING.en,
    bilingual: true,
    showQr: true,
    showSchedule: true,
    schedule: [],
    ...saved,
  };
}

export function InvitationPage() {
  const { lang } = useLanguage();
  const { event, reloadEvent } = useOutletContext<EventOutletContext>();
  const [links, setLinks] = useState<ShareLinks | null>(null);
  const [copied, setCopied] = useState<string | null>(null);
  const [config, setConfig] = useState<InviteConfig>(() => mergeInviteConfig(event, event.inviteConfig));
  const [saving, setSaving] = useState(false);
  const [saveMsg, setSaveMsg] = useState("");
  const [aiLoading, setAiLoading] = useState(false);
  const [pdfLoading, setPdfLoading] = useState(false);
  const [linksOpen, setLinksOpen] = useState(false);
  const [showAdvanced, setShowAdvanced] = useState(false);
  const messageRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    getShareLinks(event.id).then(setLinks);
  }, [event.id]);

  useEffect(() => {
    setConfig(mergeInviteConfig(event, event.inviteConfig));
  }, [event.inviteConfig, event.id, event.eventType]);

  const qrPreview = useMemo(() => {
    if (!links?.inviteUrl) return "";
    return `https://api.qrserver.com/v1/create-qr-code/?size=160x160&data=${encodeURIComponent(links.inviteUrl)}`;
  }, [links?.inviteUrl]);

  async function onCopy(key: string, url: string) {
    await copyText(url);
    setCopied(key);
    setTimeout(() => setCopied(null), 2000);
  }

  async function onSave(e?: FormEvent) {
    e?.preventDefault();
    setSaving(true);
    setSaveMsg("");
    try {
      await saveInviteConfig(event.id, config);
      reloadEvent();
      setSaveMsg(pick(lang, "✓ រក្សាទុក", "✓ Saved"));
    } finally {
      setSaving(false);
    }
  }

  async function generateAi() {
    setAiLoading(true);
    try {
      const { data: text } = await aiWriteInvitation({
        eventName: event.nameKh || event.name,
        date: event.date ? new Date(event.date).toLocaleDateString() : "",
        location: event.location ?? "",
        hostNames: config.hostNames || event.name,
      });
      setConfig((c) => ({ ...c, customMessageKh: text.textKh, customMessageEn: text.textEn }));
      setShowAdvanced(true);
    } finally {
      setAiLoading(false);
    }
  }

  async function onDownloadPdf() {
    setPdfLoading(true);
    try {
      await saveInviteConfig(event.id, config);
      await downloadInvitePdf(event.id, `invite-${event.nameKh || event.name}.pdf`.replace(/[^\w.-]+/g, "-"));
    } catch (err) {
      setSaveMsg(err instanceof Error ? err.message : "PDF failed");
    } finally {
      setPdfLoading(false);
    }
  }

  function insertPlaceholder(token: string) {
    const el = messageRef.current;
    const current = lang === "kh" ? (config.customMessageKh ?? "") : (config.customMessageEn ?? "");
    const start = el?.selectionStart ?? current.length;
    const end = el?.selectionEnd ?? current.length;
    const next = `${current.slice(0, start)}${token}${current.slice(end)}`;
    setConfig({
      ...config,
      ...(lang === "kh" ? { customMessageKh: next } : { customMessageEn: next }),
    });
    setShowAdvanced(true);
    requestAnimationFrame(() => {
      if (!el) return;
      el.focus();
      el.setSelectionRange(start + token.length, start + token.length);
    });
  }

  function updateSchedule(i: number, patch: Partial<InviteScheduleItem>) {
    const schedule = [...(config.schedule ?? [])];
    schedule[i] = { ...schedule[i], ...patch };
    setConfig({ ...config, schedule });
  }

  function addScheduleRow() {
    setConfig({
      ...config,
      schedule: [...(config.schedule ?? []), { time: "08:00", labelKm: "", labelEn: "" }],
    });
  }

  return (
    <div className="pb-20 lg:pb-0">
      <FeatureHero
        icon="💌"
        title="Digital invitation"
        titleKh="សំបុត្រអញ្ជើញឌីជីថល"
        descKh="រចនាបទប្រពៃណីខ្មែរ + QR + Maps + ភាសាពីរ"
        desc="Traditional Khmer structure + QR + Maps + bilingual"
      />

      <div className="invite-editor-layout">
        <div className="invite-editor-panel space-y-5">
          <SectionCard title="Opening" titleKh="ចំណងជើង" accent>
            <div className="space-y-3">
              <label className="field-group block">
                <span className="label">{pick(lang, "ពាក្យសុំអញ្ជើញ (ខ្មែរ)", "Salutation (Khmer)")}</span>
                <select
                  className="field font-khmer"
                  value={config.salutationKm ?? ""}
                  onChange={(e) => setConfig({ ...config, salutationKm: e.target.value })}
                >
                  {INVITE_SALUTATIONS.filter((s) => s.id.includes("km") || s.id === "formal_en").map((s) => (
                    <option key={s.id} value={s.km}>{s.km}</option>
                  ))}
                </select>
              </label>
              <label className="field-group block">
                <span className="label">{pick(lang, "Salutation (English)", "Salutation (English)")}</span>
                <input className="field" value={config.salutationEn ?? ""} onChange={(e) => setConfig({ ...config, salutationEn: e.target.value })} />
              </label>
            </div>
          </SectionCard>

          <SectionCard title="Hosts" titleKh="ម្ចាស់ការ / ឳពុកម្តាយ">
            <div className="grid gap-3 sm:grid-cols-2">
              <label className="field-group">
                <span className="label">{pick(lang, "ឳពុកម្តាយកូនប្រុស", "Groom's parents")}</span>
                <input className="field font-khmer" value={config.groomParents ?? ""} onChange={(e) => setConfig({ ...config, groomParents: e.target.value })} />
              </label>
              <label className="field-group">
                <span className="label">{pick(lang, "ឳពុកម្តាយកូនស្រី", "Bride's parents")}</span>
                <input className="field font-khmer" value={config.brideParents ?? ""} onChange={(e) => setConfig({ ...config, brideParents: e.target.value })} />
              </label>
              <label className="field-group sm:col-span-2">
                <span className="label">{pick(lang, "ឋានៈ (បើមាន)", "Title / honorific")}</span>
                <input className="field font-khmer" placeholder={pick(lang, "ឧ. លោក និងលោកស្រី", "e.g. Mr. & Mrs.")} value={config.hostTitle ?? ""} onChange={(e) => setConfig({ ...config, hostTitle: e.target.value })} />
              </label>
              <label className="field-group sm:col-span-2">
                <span className="label">{pick(lang, "ឈ្មោះម្ចាស់ផ្ទះ", "Host names")}</span>
                <input className="field font-khmer" value={config.hostNames ?? ""} onChange={(e) => setConfig({ ...config, hostNames: e.target.value })} />
              </label>
            </div>
          </SectionCard>

          <SectionCard title="Couple" titleKh="គូស្នេហ៍">
            <div className="grid gap-3 sm:grid-cols-2">
              <label className="field-group">
                <span className="label">{pick(lang, "កូនប្រុស", "Groom")}</span>
                <input className="field font-khmer" value={config.groomName ?? ""} onChange={(e) => setConfig({ ...config, groomName: e.target.value })} />
              </label>
              <label className="field-group">
                <span className="label">{pick(lang, "កូនស្រី", "Bride")}</span>
                <input className="field font-khmer" value={config.brideName ?? ""} onChange={(e) => setConfig({ ...config, brideName: e.target.value })} />
              </label>
            </div>
          </SectionCard>

          <SectionCard title="Ceremony" titleKh="ប្រភេទពិធី">
            <label className="field-group block">
              <span className="label">{pick(lang, "ប្រភេទ", "Type")}</span>
              <select
                className="field font-khmer"
                value={config.ceremonyTypeId ?? ceremonyTypeForEvent(event.eventType)}
                onChange={(e) => {
                  const found = INVITE_CEREMONY_TYPES.find((c) => c.id === e.target.value);
                  setConfig({
                    ...config,
                    ceremonyTypeId: e.target.value,
                    ceremonyTypeKm: found?.km,
                    ceremonyTypeEn: found?.en,
                  });
                }}
              >
                {INVITE_CEREMONY_TYPES.map((c) => (
                  <option key={c.id} value={c.id}>{pick(lang, c.km, c.en)}</option>
                ))}
              </select>
            </label>
            <p className="mt-2 text-xs text-muted">
              {pick(lang, "ថ្ងៃ/ម៉ោង/ទីតាំង — កែក្នុង Settings", "Date/time/venue — edit in Event Settings")}
            </p>
          </SectionCard>

          <SectionCard title="Closing" titleKh="ពាក្យបិទ">
            <label className="field-group block">
              <span className="label">{pick(lang, "ខ្មែរ", "Khmer")}</span>
              <textarea className="field min-h-20 font-khmer" value={config.closingKm ?? ""} onChange={(e) => setConfig({ ...config, closingKm: e.target.value })} />
            </label>
            <label className="field-group mt-3 block">
              <span className="label">English</span>
              <textarea className="field min-h-20" value={config.closingEn ?? ""} onChange={(e) => setConfig({ ...config, closingEn: e.target.value })} />
            </label>
          </SectionCard>

          <SectionCard title="Modern extras" titleKh="បន្ថែមទំនើប">
            <div className="grid gap-3 sm:grid-cols-2">
              <label className="field-group">
                <span className="label">{pick(lang, "ទូរស័ព្ទ", "Contact phone")}</span>
                <input className="field" value={config.contactPhone ?? ""} onChange={(e) => setConfig({ ...config, contactPhone: e.target.value })} />
              </label>
              <label className="field-group">
                <span className="label">Hashtag</span>
                <input className="field" placeholder="#PithiiWedding" value={config.hashtag ?? ""} onChange={(e) => setConfig({ ...config, hashtag: e.target.value })} />
              </label>
              <label className="field-group">
                <span className="label">{pick(lang, "Dress code", "Dress code (KH)")}</span>
                <input className="field font-khmer" value={config.dressCode ?? ""} onChange={(e) => setConfig({ ...config, dressCode: e.target.value })} />
              </label>
              <label className="field-group">
                <span className="label">Dress code (EN)</span>
                <input className="field" value={config.dressCodeEn ?? ""} onChange={(e) => setConfig({ ...config, dressCodeEn: e.target.value })} />
              </label>
              <label className="field-group sm:col-span-2">
                <span className="label">{pick(lang, "រូបគូ (URL)", "Couple photo URL")}</span>
                <input className="field" placeholder={event.coverImageUrl ?? "https://…"} value={config.couplePhotoUrl ?? ""} onChange={(e) => setConfig({ ...config, couplePhotoUrl: e.target.value })} />
              </label>
              <label className="field-group sm:col-span-2">
                <span className="label">Google Maps URL</span>
                <input className="field" placeholder={pick(lang, "ទុកទទេ = auto", "Leave empty for auto")} value={config.mapUrl ?? ""} onChange={(e) => setConfig({ ...config, mapUrl: e.target.value })} />
              </label>
            </div>
            <div className="mt-4 flex flex-wrap gap-4 text-sm">
              <label className="flex items-center gap-2">
                <input type="checkbox" checked={config.showQr !== false} onChange={(e) => setConfig({ ...config, showQr: e.target.checked })} />
                QR RSVP
              </label>
              <label className="flex items-center gap-2">
                <input type="checkbox" checked={config.bilingual !== false} onChange={(e) => setConfig({ ...config, bilingual: e.target.checked })} />
                {pick(lang, "ភាសាពីរ", "Bilingual")}
              </label>
              <label className="flex items-center gap-2">
                <input type="checkbox" checked={config.showSchedule !== false} onChange={(e) => setConfig({ ...config, showSchedule: e.target.checked })} />
                {pick(lang, "កម្មវិធី", "Schedule")}
              </label>
            </div>
          </SectionCard>

          <SectionCard title="Schedule" titleKh="កម្មវិធីតាមម៉ោង">
            <div className="space-y-2">
              {(config.schedule ?? []).map((row, i) => (
                <div key={i} className="grid grid-cols-[5rem_1fr_auto] gap-2">
                  <input className="field" type="time" value={row.time} onChange={(e) => updateSchedule(i, { time: e.target.value })} />
                  <input className="field font-khmer" placeholder={pick(lang, "ពិធី…", "Ceremony…")} value={row.labelKm} onChange={(e) => updateSchedule(i, { labelKm: e.target.value })} />
                  <button type="button" className="btn-ghost px-2" onClick={() => setConfig({ ...config, schedule: config.schedule?.filter((_, j) => j !== i) })}>×</button>
                </div>
              ))}
              <button type="button" className="btn-ghost text-xs" onClick={addScheduleRow}>+ {pick(lang, "បន្ថែម", "Add")}</button>
            </div>
          </SectionCard>

          <SectionCard
            title="Custom message"
            titleKh="សារផ្ទាល់ (កម្រិតខ្ពស់)"
            action={
              <button type="button" className="btn-ghost text-xs" onClick={() => setShowAdvanced(!showAdvanced)}>
                {showAdvanced ? pick(lang, "បិទ", "Hide") : pick(lang, "បើក", "Show")}
              </button>
            }
          >
            {showAdvanced && (
              <>
                <textarea
                  ref={messageRef}
                  className="field min-h-28 font-khmer"
                  placeholder={pick(lang, "Override auto template…", "Override auto template…")}
                  value={lang === "kh" ? (config.customMessageKh ?? "") : (config.customMessageEn ?? "")}
                  onChange={(e) => setConfig({
                    ...config,
                    ...(lang === "kh" ? { customMessageKh: e.target.value } : { customMessageEn: e.target.value }),
                  })}
                />
                <div className="mt-2 flex flex-wrap gap-1.5">
                  {INVITE_PLACEHOLDERS.map((p) => (
                    <button key={p.key} type="button" title={pick(lang, p.km, p.en)} className="badge-muted badge text-[10px]" onClick={() => insertPlaceholder(p.key)}>
                      {p.key}
                    </button>
                  ))}
                </div>
              </>
            )}
            {!showAdvanced && (
              <p className="text-sm text-muted">{pick(lang, "ប្រើទម្រង់ auto ពីខាងលើ", "Using auto template from fields above")}</p>
            )}
          </SectionCard>

          {saveMsg && <p className="text-sm text-accent">{saveMsg}</p>}
          <button type="button" className="btn-primary hidden w-full lg:block" disabled={saving} onClick={() => onSave()}>
            {saving ? "…" : t(lang, "save")}
          </button>
        </div>

        <div className="invite-preview-panel space-y-5">
          <SectionCard
            title="Preview"
            titleKh="មើលជាមុន"
            action={
              <div className="flex flex-wrap gap-1">
                {TEMPLATES.map((tItem) => (
                  <button
                    key={tItem.id}
                    type="button"
                    className={`rounded-lg px-2 py-1 text-xs ${config.templateId === tItem.id ? "bg-accent/20 text-accent-soft" : "bg-white/5"}`}
                    onClick={() => setConfig({ ...config, templateId: tItem.id })}
                  >
                    {pick(lang, tItem.km, tItem.en)}
                  </button>
                ))}
              </div>
            }
          >
            <InvitePreview event={event} config={config} inviteUrl={links?.inviteUrl} qrImageUrl={qrPreview} />
          </SectionCard>

          <div className="grid gap-2 sm:grid-cols-3">
            <button type="button" className="btn-primary" disabled={aiLoading} onClick={generateAi}>
              {aiLoading ? "…" : pick(lang, "✨ AI", "✨ AI draft")}
            </button>
            <button type="button" className="btn-primary" disabled={pdfLoading} onClick={onDownloadPdf}>
              {pdfLoading ? "…" : pick(lang, "📄 PDF", "📄 PDF")}
            </button>
          </div>

          <SectionCard title="Share" titleKh="ចែករំលែក" action={
            <button type="button" className="btn-ghost text-xs lg:hidden" onClick={() => setLinksOpen(!linksOpen)}>
              {linksOpen ? "−" : "+"}
            </button>
          }>
            <div className={`space-y-2 ${linksOpen ? "block" : "hidden lg:block"}`}>
              {LINKS.map((row) => {
                const url = links?.[row.urlKey] ?? "";
                return (
                  <div key={row.key} className="flex items-center justify-between gap-2 rounded-xl bg-white/5 px-3 py-2 ring-1 ring-white/10">
                    <div className="min-w-0">
                      <p className="font-khmer text-sm">{pick(lang, row.label.kh, row.label.en)}</p>
                      <p className="truncate font-mono text-[10px] text-muted">{url || "…"}</p>
                    </div>
                    <button type="button" className="btn-ghost text-xs" disabled={!url} onClick={() => onCopy(row.key, url)}>
                      {copied === row.key ? "✓" : t(lang, "copy")}
                    </button>
                  </div>
                );
              })}
            </div>
            {links?.inviteUrl && (
              <ShareButtons url={links.inviteUrl} title={event.nameKh || event.name} />
            )}
          </SectionCard>
        </div>
      </div>

      <div className="invite-save-bar lg:hidden">
        <button type="button" className="btn-primary w-full" disabled={saving} onClick={() => onSave()}>
          {saving ? "…" : t(lang, "save")}
        </button>
      </div>
    </div>
  );
}
