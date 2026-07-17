import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { getPublicTimeline, pick, type TimelineItem } from "@pithii/shared";
import { useEventSocket } from "../../hooks/useEventSocket";
import { useLanguage } from "../../context/LanguageContext";
import { GlassShell } from "../../components/GlassShell";
import { Navbar } from "../../components/Navbar";

export function PublicTimelinePage() {
  const { id } = useParams<{ id: string }>();
  const { lang } = useLanguage();
  const [eventName, setEventName] = useState("");
  const [items, setItems] = useState<TimelineItem[]>([]);
  const [current, setCurrent] = useState<TimelineItem | null>(null);
  const [error, setError] = useState("");

  function load() {
    if (!id) return;
    getPublicTimeline(id)
      .then((d) => {
        setEventName(d.event.nameKh || d.event.name);
        setItems(d.items);
        setCurrent(d.current);
        setError("");
      })
      .catch(() => setError(pick(lang, "រកមិនឃើញ", "Not found")));
  }

  useEffect(() => { load(); }, [id, lang]);

  useEventSocket(id, {
    onTimelineUpdate: () => load(),
  });

  if (error) {
    return (
      <GlassShell>
        <Navbar />
        <main className="mx-auto max-w-lg px-4 py-16 text-center">
          <p className="text-4xl">😕</p>
          <p className="font-khmer mt-4 text-xl">{error}</p>
        </main>
      </GlassShell>
    );
  }

  return (
    <GlassShell>
      <Navbar />
      <main className="mx-auto max-w-2xl px-4 py-10">
        <div className="text-center">
          <p className="text-sm text-muted">{pick(lang, "កម្មវិធីពិធី", "Event program")}</p>
          <h1 className="font-khmer hero-glow mt-2 text-3xl font-bold sm:text-4xl">{eventName}</h1>
          {current && (
            <div className="glass-strong mt-6 rounded-[22px] p-5">
              <p className="text-xs text-accent">{pick(lang, "ឥឡូវនេះ", "Now")}</p>
              <p className="font-khmer mt-1 text-2xl font-bold">{current.titleKh || current.title}</p>
              {current.startTime && <p className="mt-1 text-sm text-muted">🕐 {current.startTime}</p>}
            </div>
          )}
        </div>

        <div className="mt-10 space-y-2">
          {items.map((item, i) => (
            <div
              key={item.id}
              className={`rounded-2xl px-4 py-3 ${item.isCurrent ? "glass-strong ring-1 ring-accent/30" : "bg-white/5"}`}
            >
              <span className="text-xs text-muted">{item.startTime ?? `#${i + 1}`}</span>
              <p className="font-khmer font-semibold">{item.titleKh || item.title}</p>
              {item.description && <p className="mt-1 text-sm text-muted">{item.description}</p>}
            </div>
          ))}
          {items.length === 0 && (
            <p className="py-12 text-center text-sm text-muted">
              {pick(lang, "មិនទាន់មានកម្មវិធី", "No schedule yet")}
            </p>
          )}
        </div>
      </main>
    </GlassShell>
  );
}
