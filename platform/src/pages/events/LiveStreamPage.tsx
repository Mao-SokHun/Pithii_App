import { FormEvent, useEffect, useState } from "react";
import { useOutletContext } from "react-router-dom";
import {
  createLiveStream,
  deleteLiveStream,
  getShareLinks,
  listLiveStreams,
  pick,
  t,
  updateLiveStream,
  type LiveStream,
} from "@pithii/shared";
import { useLanguage } from "../../context/LanguageContext";
import type { EventOutletContext } from "../../components/EventLayout";
import { EmptyState, FeatureHero, SectionCard, copyText } from "../../components/ui";

export function LiveStreamPage() {
  const { lang } = useLanguage();
  const { event } = useOutletContext<EventOutletContext>();
  const [streams, setStreams] = useState<LiveStream[]>([]);
  const [liveUrl, setLiveUrl] = useState("");
  const [title, setTitle] = useState(pick(lang, "ពិធីមង្គលការ Live", "Wedding live stream"));
  const [playbackUrl, setPlaybackUrl] = useState("");
  const [embedUrl, setEmbedUrl] = useState("");
  const [copied, setCopied] = useState(false);

  function load() {
    listLiveStreams(event.id).then(setStreams).catch(() => {});
    getShareLinks(event.id).then((l) => setLiveUrl(l.liveUrl)).catch(() => {});
  }

  useEffect(() => { load(); }, [event.id]);

  async function onCreate(e: FormEvent) {
    e.preventDefault();
    await createLiveStream(event.id, { title, playbackUrl: playbackUrl || undefined, embedUrl: embedUrl || undefined });
    setPlaybackUrl("");
    setEmbedUrl("");
    load();
  }

  const activeStream = streams.find((s) => s.status === "LIVE");

  return (
    <div>
      <FeatureHero
        icon="📡"
        badge={activeStream ? "LIVE" : undefined}
        title="Live Stream"
        titleKh="Live សម្រាប់អន្លរកម្ម"
        descKh="ភ្ញៀវក្រៅប្រទេសមើលពិធីបាន — ចែកតំណ + access code"
        desc="Diaspora guests watch from abroad — share link + access code"
      />

      <SectionCard title="Share" titleKh="ចែករំលែក" accent>
        <div className="text-center">
          {activeStream && <span className="live-pulse mb-3 inline-flex">{pick(lang, "កំពុង Live", "Live now")}</span>}
          <p className="break-all rounded-xl bg-black/25 px-4 py-3 font-mono text-xs text-white/70">{liveUrl || "…"}</p>
          <button
            type="button"
            className="btn-primary mt-4"
            disabled={!liveUrl}
            onClick={async () => {
              await copyText(liveUrl);
              setCopied(true);
              setTimeout(() => setCopied(false), 2000);
            }}
          >
            {copied ? pick(lang, "ចម្លងហើយ", "Copied") : pick(lang, "ចម្លងតំណ", "Copy link")}
          </button>
        </div>
      </SectionCard>

      <SectionCard title="New stream" titleKh="បង្កើត Stream" className="mt-5">
        <form className="space-y-3" onSubmit={onCreate}>
          <label className="field-group">
            <span className="label">{pick(lang, "ចំណងជើង", "Title")}</span>
            <input className="field" value={title} onChange={(e) => setTitle(e.target.value)} required />
          </label>
          <label className="field-group">
            <span className="label">Playback URL</span>
            <input className="field" placeholder="HLS / Mux" value={playbackUrl} onChange={(e) => setPlaybackUrl(e.target.value)} />
          </label>
          <label className="field-group">
            <span className="label">Embed URL</span>
            <input className="field" placeholder="YouTube Live iframe" value={embedUrl} onChange={(e) => setEmbedUrl(e.target.value)} />
          </label>
          <button type="submit" className="btn-primary w-full">+ {pick(lang, "បង្កើត", "Create")}</button>
        </form>
      </SectionCard>

      {streams.length === 0 ? (
        <EmptyState icon="📡" message={pick(lang, "មិនទាន់មាន stream", "No streams yet")} />
      ) : (
        <SectionCard title="Streams" titleKh="បញ្ជី Stream" className="mt-5">
          <div className="space-y-3">
            {streams.map((s) => (
              <div
                key={s.id}
                className={`rounded-xl p-4 ring-1 ${
                  s.status === "LIVE" ? "bg-red-500/8 ring-red-400/25" : "bg-white/5 ring-white/10"
                }`}
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <p className="font-semibold">{s.title}</p>
                      {s.status === "LIVE" && <span className="live-pulse">Live</span>}
                    </div>
                    <p className="mt-1 text-xs text-muted">
                      {s.status} · {pick(lang, "កូដ", "Code")}: <span className="font-mono text-accent">{s.accessCode}</span>
                    </p>
                    {s.playbackUrl && <p className="mt-1 truncate font-mono text-[10px] text-white/40">{s.playbackUrl}</p>}
                  </div>
                  <div className="flex shrink-0 flex-col gap-2">
                    {s.status !== "LIVE" && (
                      <button
                        type="button"
                        className="btn-primary text-xs"
                        onClick={() => updateLiveStream(event.id, s.id, { status: "LIVE" }).then(load)}
                      >
                        {pick(lang, "ចាប់ផ្តើម", "Go live")}
                      </button>
                    )}
                    {s.status === "LIVE" && (
                      <button
                        type="button"
                        className="btn-ghost text-xs"
                        onClick={() => updateLiveStream(event.id, s.id, { status: "ENDED" }).then(load)}
                      >
                        {pick(lang, "បញ្ចប់", "End")}
                      </button>
                    )}
                    <button
                      type="button"
                      className="btn-ghost text-xs text-danger"
                      onClick={async () => {
                        if (window.confirm(pick(lang, "លុប stream?", "Delete stream?"))) {
                          await deleteLiveStream(event.id, s.id);
                          load();
                        }
                      }}
                    >
                      {t(lang, "delete")}
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </SectionCard>
      )}
    </div>
  );
}
