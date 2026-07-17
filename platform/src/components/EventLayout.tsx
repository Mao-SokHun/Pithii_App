import { Link, Outlet, useParams } from "react-router-dom";
import { useEffect, useState } from "react";
import { getEvent, pick, type Event } from "@pithii/shared";
import { useLanguage } from "../context/LanguageContext";
import { AppNavbar } from "./Navbar";
import { GlassShell } from "./GlassShell";
import { EventSidebar } from "./EventSidebar";

function daysUntil(dateStr?: string | null) {
  if (!dateStr) return null;
  return Math.ceil((new Date(dateStr).getTime() - Date.now()) / (1000 * 60 * 60 * 24));
}

function EventHero({ event, lang, compact }: { event: Event; lang: "kh" | "en"; compact?: boolean }) {
  const days = daysUntil(event.date);
  const dateLabel = event.date
    ? new Date(event.date).toLocaleDateString(
        lang === "kh" ? "km-KH" : "en-US",
        compact
          ? { month: "short", day: "numeric" }
          : { weekday: "short", month: "short", day: "numeric", year: "numeric" },
      )
    : null;

  return (
    <header className={`event-hero relative overflow-hidden ${compact ? "event-hero-compact rounded-[20px]" : "rounded-[28px]"}`}>
      {event.coverImageUrl ? (
        <>
          <img src={event.coverImageUrl} alt="" className="absolute inset-0 h-full w-full object-cover" />
          <div className="event-hero-overlay absolute inset-0" />
        </>
      ) : (
        <div className="event-hero-pattern absolute inset-0" />
      )}
      <div className={`relative ${compact ? "p-4" : "p-6 md:p-8"}`}>
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0 flex-1">
            {!compact && (
              <p className="section-label">{pick(lang, "ពិធីការរបស់អ្នក", "Your event")}</p>
            )}
            <h1 className={`font-khmer hero-glow font-bold ${compact ? "text-xl" : "mt-1 text-3xl md:text-4xl"}`}>
              {event.nameKh || event.name}
            </h1>
            {(dateLabel || event.location) && (
              <p className="mt-1.5 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-white/70 sm:text-sm">
                {dateLabel && <span>📅 {dateLabel}</span>}
                {event.timeStart && <span>🕐 {event.timeStart}</span>}
                {event.location && !compact && <span className="truncate">📍 {event.location}</span>}
              </p>
            )}
            {event.khmerDay && !compact && (
              <p className="font-khmer mt-2 inline-flex items-center gap-1.5 rounded-full bg-accent/15 px-3 py-1 text-sm text-accent-soft ring-1 ring-accent/25">
                🌙 {event.khmerDay}
              </p>
            )}
          </div>
          {days !== null && days >= 0 && (
            <div className="countdown-badge shrink-0 text-center scale-90 sm:scale-100">
              <p className="countdown-value">{days}</p>
              <p className="countdown-label">{pick(lang, "ថ្ងៃ", "days")}</p>
            </div>
          )}
        </div>
        {!compact && (
          <div className="mt-4 flex flex-wrap gap-2">
            <span className="hero-stat">👥 {event._count?.guests ?? 0}</span>
            <span className="hero-stat">✅ {event._count?.tasks ?? 0}</span>
            {event.budgetTotal > 0 && (
              <span className="hero-stat">💰 ${event.budgetTotal.toLocaleString()}</span>
            )}
          </div>
        )}
      </div>
    </header>
  );
}

export function EventLayout() {
  const { id } = useParams<{ id: string }>();
  const { lang } = useLanguage();
  const [event, setEvent] = useState<Event | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!id) return;
    setLoading(true);
    setError("");
    getEvent(id)
      .then(setEvent)
      .catch((e) => {
        setEvent(null);
        setError(e instanceof Error ? e.message : "Event not found");
      })
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) {
    return (
      <GlassShell>
        <AppNavbar />
        <main className="mx-auto max-w-7xl px-4 py-8">
          <div className="shimmer h-40 rounded-[28px]" />
          <div className="mt-6 grid gap-6 lg:grid-cols-[248px_1fr]">
            <div className="shimmer hidden h-96 rounded-[24px] lg:block" />
            <div className="shimmer h-64 rounded-[24px]" />
          </div>
        </main>
      </GlassShell>
    );
  }

  if (!event) {
    return (
      <GlassShell>
        <AppNavbar />
        <main className="mx-auto max-w-6xl px-4 py-16 text-center">
          <p className="text-4xl">😕</p>
          <p className="font-khmer mt-4 text-xl">{error || pick(lang, "រកមិនឃើញពិធី", "Event not found")}</p>
          <Link to="/dashboard" className="btn-primary mt-6 inline-flex">
            {pick(lang, "ត្រឡប់", "Back to dashboard")}
          </Link>
        </main>
      </GlassShell>
    );
  }

  const base = `/events/${id}`;

  return (
    <GlassShell>
      <AppNavbar />
      <main className="mx-auto max-w-6xl px-3 py-4 pb-24 sm:px-4 sm:py-6 sm:pb-28 lg:pb-8">
        <Link to="/dashboard" className="inline-flex min-h-[44px] items-center gap-1 text-sm text-muted transition hover:text-white">
          <span aria-hidden>←</span>
          {pick(lang, "ពិធីការទាំងអស់", "All events")}
        </Link>

        <div className="mt-2 lg:mt-3">
          <div className="lg:hidden">
            <EventHero event={event} lang={lang} compact />
          </div>
          <div className="hidden lg:block">
            <EventHero event={event} lang={lang} />
          </div>
        </div>

        <div className="mt-6 flex flex-col gap-6 lg:flex-row lg:items-start">
          <div className="event-sidebar-shell hidden lg:block">
            <EventSidebar base={base} variant="sidebar" />
          </div>
          <div className="min-w-0 flex-1 animate-fade-up">
            <Outlet context={{ event, reloadEvent: () => id && getEvent(id).then(setEvent) }} />
          </div>
        </div>
      </main>
      <EventSidebar base={base} variant="mobile" />
    </GlassShell>
  );
}

export type EventOutletContext = {
  event: Event;
  reloadEvent: () => void;
};
