import { useEffect, useState } from "react";
import { Link, Navigate } from "react-router-dom";
import {
  eventTypeLabel,
  listEvents,
  pick,
  t,
  type Event,
} from "@pithii/shared";
import { useLanguage } from "../context/LanguageContext";
import { AppNavbar } from "../components/Navbar";
import { GlassShell } from "../components/GlassShell";
import { isOnboarded } from "./OnboardingPage";

function daysUntil(dateStr?: string | null) {
  if (!dateStr) return null;
  const diff = new Date(dateStr).getTime() - Date.now();
  return Math.ceil(diff / (1000 * 60 * 60 * 24));
}

export function DashboardPage() {
  const { lang } = useLanguage();
  const [events, setEvents] = useState<Event[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    listEvents()
      .then(setEvents)
      .catch((e) => setError(e instanceof Error ? e.message : t(lang, "authError")))
      .finally(() => setLoading(false));
  }, [lang]);

  if (!isOnboarded()) {
    return <Navigate to="/onboarding" replace />;
  }

  return (
    <GlassShell>
      <AppNavbar />
      <main className="mx-auto max-w-6xl px-4 py-8">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="section-label">{pick(lang, "ផ្ទាំងគ្រប់គ្រង", "Dashboard")}</p>
            <h1 className="font-khmer text-3xl font-bold">{t(lang, "myEvents")}</h1>
            <p className="mt-1 text-sm text-muted">
              {events.length} {pick(lang, "ពិធី", "events")}
            </p>
          </div>
          <Link to="/events/new" className="btn-primary">
            + {t(lang, "createEvent")}
          </Link>
        </div>

        {loading && (
          <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {[1, 2, 3].map((i) => (
              <div key={i} className="shimmer h-40 rounded-[24px]" />
            ))}
          </div>
        )}
        {error && <p className="mt-8 text-danger">{error}</p>}

        {!loading && events.length === 0 && (
          <div className="section-card section-card-accent mt-8 p-14 text-center">
            <div className="icon-bubble mx-auto text-3xl">🎊</div>
            <p className="font-khmer mt-5 text-xl font-bold">{t(lang, "noEvents")}</p>
            <Link to="/events/new" className="btn-primary mt-6 inline-flex">
              + {t(lang, "createEvent")}
            </Link>
          </div>
        )}

        <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {events.map((event) => {
            const days = daysUntil(event.date);
            return (
              <Link
                key={event.id}
                to={`/events/${event.id}`}
                className="group overflow-hidden rounded-[24px] ring-1 ring-white/12 transition-all hover:-translate-y-1 hover:ring-accent/30"
              >
                <div className="relative h-28 overflow-hidden">
                  {event.coverImageUrl ? (
                    <>
                      <img src={event.coverImageUrl} alt="" className="h-full w-full object-cover transition group-hover:scale-105" />
                      <div className="absolute inset-0 bg-gradient-to-t from-[#050508] via-[#050508]/60 to-transparent" />
                    </>
                  ) : (
                    <div className="event-hero-pattern h-full" />
                  )}
                  {days !== null && days >= 0 && (
                    <span className="countdown-badge absolute right-3 top-3 !min-w-0 scale-90 px-2 py-1">
                      <span className="countdown-value text-base">{days}</span>
                    </span>
                  )}
                </div>
                <div className="bg-white/5 p-5 backdrop-blur-xl">
                  <h2 className="font-khmer text-xl font-bold">{event.nameKh || event.name}</h2>
                  <p className="mt-0.5 text-sm text-muted">{eventTypeLabel(lang, event.eventType)}</p>
                  <div className="mt-3 flex gap-3 text-xs text-muted">
                    <span>👥 {event._count?.guests ?? 0}</span>
                    <span>✅ {event._count?.tasks ?? 0}</span>
                  </div>
                </div>
              </Link>
            );
          })}
        </div>
      </main>
    </GlassShell>
  );
}
