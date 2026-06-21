import {
  buildDigitalInviteView,
  pick,
  type InviteConfig,
} from "@pithii/shared";
import { useLanguage } from "../context/LanguageContext";

const TEMPLATE_STYLES: Record<string, { bg: string; accent: string; border: string }> = {
  gold: { bg: "from-[#3d2a0a] to-[#1a1205]", accent: "text-[#e8b84a]", border: "ring-[#e8b84a]/30" },
  lotus: { bg: "from-[#3d1a2e] to-[#1a0a14]", accent: "text-[#f4a0c0]", border: "ring-[#f4a0c0]/30" },
  jade: { bg: "from-[#0a2e1a] to-[#051408]", accent: "text-[#6ee7a0]", border: "ring-[#6ee7a0]/30" },
};

type EventSlice = {
  name: string;
  nameKh?: string | null;
  eventType?: string;
  date?: string | null;
  timeStart?: string | null;
  timeEnd?: string | null;
  location?: string | null;
  khmerDay?: string | null;
  coverImageUrl?: string | null;
  locationLat?: number | null;
  locationLng?: number | null;
};

type Props = {
  event: EventSlice;
  config: InviteConfig | null | undefined;
  inviteUrl?: string;
  qrImageUrl?: string;
  compact?: boolean;
};

export function InvitePreview({ event, config, inviteUrl, qrImageUrl, compact }: Props) {
  const { lang } = useLanguage();
  const view = buildDigitalInviteView(event, config, inviteUrl);
  const tpl = TEMPLATE_STYLES[view.templateId] ?? TEMPLATE_STYLES.gold;
  const showEn = view.bilingual && lang === "en";

  return (
    <div
      className={`overflow-hidden rounded-2xl bg-gradient-to-br ${tpl.bg} ring-1 ${tpl.border} ${
        compact ? "p-5" : "p-6 sm:p-8"
      }`}
    >
      {view.couplePhotoUrl && (
        <div className="mx-auto mb-5 max-w-xs overflow-hidden rounded-2xl ring-2 ring-white/15">
          <img src={view.couplePhotoUrl} alt="" className="aspect-[4/5] w-full object-cover" />
        </div>
      )}

      <p className={`text-center text-xs uppercase tracking-[0.2em] sm:text-sm ${tpl.accent}`}>
        {showEn ? view.salutationEn : view.salutationKm}
      </p>

      {view.hostsBlock.length > 0 && (
        <div className="font-khmer mt-4 space-y-1 text-center text-sm leading-relaxed text-white/85">
          {view.hostsBlock.map((line) => (
            <p key={line}>{line}</p>
          ))}
        </div>
      )}

      {view.coupleLine && (
        <p className="font-khmer mt-4 text-center text-lg font-semibold text-white">{view.coupleLine}</p>
      )}

      <h3 className="font-khmer mt-3 text-center text-xl font-bold sm:text-2xl">{event.nameKh || event.name}</h3>

      <p className={`mt-2 text-center text-sm ${tpl.accent}`}>{view.ceremonyLabel}</p>

      {event.khmerDay && (
        <p className="font-khmer mt-3 text-center text-sm text-white/75">🌙 {event.khmerDay}</p>
      )}

      {(event.date || event.timeStart || event.location) && (
        <div className="mt-4 space-y-1 text-center text-sm text-white/80">
          {event.date && (
            <p>
              📅{" "}
              {new Date(event.date).toLocaleDateString(lang === "kh" ? "km-KH" : "en-US", {
                weekday: "long",
                day: "numeric",
                month: "long",
                year: "numeric",
              })}
            </p>
          )}
          {event.timeStart && (
            <p>
              🕐 {event.timeStart}
              {event.timeEnd ? ` – ${event.timeEnd}` : ""}
            </p>
          )}
          {event.location && <p>📍 {event.location}</p>}
        </div>
      )}

      {view.schedule.length > 0 && config?.showSchedule !== false && (
        <div className="mt-5 rounded-xl bg-black/20 px-4 py-3 text-left">
          <p className="section-label mb-2">{pick(lang, "កម្មវិធី", "Schedule")}</p>
          <ul className="space-y-1.5 text-sm text-white/85">
            {view.schedule.map((item, i) => (
              <li key={`${item.time}-${i}`} className="font-khmer flex gap-2">
                <span className="shrink-0 tabular-nums text-accent">{item.time}</span>
                <span>{lang === "kh" ? item.labelKm || item.labelEn : item.labelEn || item.labelKm}</span>
              </li>
            ))}
          </ul>
        </div>
      )}

      <p className="font-khmer mt-5 whitespace-pre-wrap text-center text-sm leading-relaxed text-white/75">
        {showEn ? view.bodyEn : view.bodyKm}
      </p>

      {(view.contactPhone || view.dressCode || view.hashtag) && (
        <div className="mt-4 flex flex-wrap justify-center gap-2 text-xs text-white/60">
          {view.contactPhone && <span>📞 {view.contactPhone}</span>}
          {view.dressCode && (
            <span>👔 {lang === "kh" ? view.dressCode : config?.dressCodeEn || view.dressCode}</span>
          )}
          {view.hashtag && <span>{view.hashtag}</span>}
        </div>
      )}

      <div className="mt-6 flex flex-col items-center gap-3">
        {view.showQr && qrImageUrl && (
          <img src={qrImageUrl} alt="RSVP QR" className="h-28 w-28 rounded-xl bg-white p-2" />
        )}
        {view.mapUrl && (
          <a href={view.mapUrl} target="_blank" rel="noreferrer" className="btn-ghost text-xs">
            {pick(lang, "🗺️ បើក Maps", "🗺️ Open Maps")}
          </a>
        )}
        {inviteUrl && view.showQr && (
          <p className="max-w-full break-all text-center text-[10px] text-white/35">{inviteUrl}</p>
        )}
      </div>
    </div>
  );
}
