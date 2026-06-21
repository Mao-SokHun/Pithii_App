import { FormEvent, useEffect, useState } from "react";
import { useParams, useSearchParams } from "react-router-dom";
import {
  getPublicLive,
  pick,
  postStreamMessage,
  type LiveStream,
  type TimelineItem,
} from "@pithii/shared";
import { useLanguage } from "../../context/LanguageContext";
import { GlassShell } from "../../components/GlassShell";

export function PublicLivePage() {
  const { id } = useParams<{ id: string }>();
  const [searchParams] = useSearchParams();
  const { lang } = useLanguage();
  const [eventName, setEventName] = useState("");
  const [items, setItems] = useState<TimelineItem[]>([]);
  const [current, setCurrent] = useState<TimelineItem | null>(null);
  const [stream, setStream] = useState<LiveStream | null>(null);
  const [accessCode, setAccessCode] = useState(searchParams.get("code") ?? "");
  const [viewerName, setViewerName] = useState("");
  const [message, setMessage] = useState("");
  const [blocked, setBlocked] = useState(false);

  useEffect(() => {
    if (!id) return;
    const load = () =>
      getPublicLive(id, accessCode || undefined)
        .then((d) => {
          setEventName(d.event.nameKh || d.event.name);
          setItems(d.items);
          setCurrent(d.current);
          setStream(d.stream);
          setBlocked(false);
        })
        .catch(() => setBlocked(true));
    load();
    const t = setInterval(load, 5000);
    return () => clearInterval(t);
  }, [id, accessCode]);

  async function onSendMessage(e: FormEvent) {
    e.preventDefault();
    if (!stream || !viewerName.trim() || !message.trim()) return;
    await postStreamMessage(stream.id, {
      viewerName,
      message,
      accessCode: accessCode || undefined,
    });
    setMessage("");
  }

  if (blocked) {
    return (
      <GlassShell>
        <main className="mx-auto max-w-md px-4 py-16 text-center">
          <h1 className="font-khmer text-2xl font-bold">{pick(lang, "ត្រូវការកូដ", "Access code required")}</h1>
          <input
            className="field mt-4"
            placeholder={pick(lang, "បញ្ចូលកូដ", "Enter code")}
            value={accessCode}
            onChange={(e) => setAccessCode(e.target.value.toUpperCase())}
          />
        </main>
      </GlassShell>
    );
  }

  return (
    <GlassShell>
      <main className="mx-auto max-w-2xl px-4 py-10">
        {stream?.embedUrl ? (
          <div className="mb-8 aspect-video overflow-hidden rounded-2xl bg-black">
            <iframe
              src={stream.embedUrl}
              title={stream.title}
              className="h-full w-full"
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
              allowFullScreen
            />
          </div>
        ) : stream?.playbackUrl ? (
          <div className="mb-8 overflow-hidden rounded-2xl bg-black">
            <video src={stream.playbackUrl} controls autoPlay className="w-full" />
          </div>
        ) : null}

        <div className="text-center">
          <p className="text-sm text-muted">{pick(lang, "ឥឡូវនេះ", "Now")}</p>
          <h1 className="font-khmer hero-glow mt-2 text-4xl font-bold sm:text-5xl">
            {current ? (current.titleKh || current.title) : "—"}
          </h1>
          <p className="mt-4 text-muted">{eventName}</p>
          {stream && (
            <p className="mt-2 text-xs text-accent">
              {stream.status === "LIVE" ? "🔴 LIVE" : stream.title}
            </p>
          )}
        </div>

        <div className="mt-10 space-y-2">
          {items.map((item, i) => (
            <div
              key={item.id}
              className={`rounded-2xl px-4 py-3 ${item.isCurrent ? "glass-strong" : "bg-white/5"}`}
            >
              <span className="text-xs text-muted">{item.startTime ?? `#${i + 1}`}</span>
              <p className="font-khmer font-semibold">{item.titleKh || item.title}</p>
            </div>
          ))}
        </div>

        {stream && (
          <form className="glass-strong mt-8 space-y-3 rounded-[22px] p-4" onSubmit={onSendMessage}>
            <h3 className="font-khmer font-bold">{pick(lang, "💬 ផ្ញើសារ", "💬 Send a message")}</h3>
            <input
              className="field"
              placeholder={pick(lang, "ឈ្មោះ", "Your name")}
              value={viewerName}
              onChange={(e) => setViewerName(e.target.value)}
              required
            />
            <input
              className="field"
              placeholder={pick(lang, "សារអបអរសាទរ", "Congratulations!")}
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              required
            />
            <button type="submit" className="btn-primary w-full">{pick(lang, "ផ្ញើ", "Send")}</button>
          </form>
        )}
      </main>
    </GlassShell>
  );
}
