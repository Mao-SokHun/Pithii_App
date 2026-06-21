import { Link, useOutletContext } from "react-router-dom";
import { useEffect, useState } from "react";
import {
  QUICK_ACTIONS,
  applyPlannerTemplate,
  getEventStats,
  getShareLinks,
  pick,
  t,
  type EventStats,
  type ShareLinks,
} from "@pithii/shared";
import { useLanguage } from "../../context/LanguageContext";
import type { EventOutletContext } from "../../components/EventLayout";
import { MetricGrid, SectionCard, copyText } from "../../components/ui";

const MVP_LINKS = [
  { path: "ai-planner", icon: "✨", kh: "AI ផែនការពិធី", en: "AI ceremony plan", featured: true },
  { path: "gifts", icon: "🧧", kh: "អង្គបវ + សងវិញ", en: "Ang Pav + reciprocity", featured: true },
  { path: "live", icon: "📡", kh: "Live អន្លរកម្ម", en: "Diaspora live", featured: true },
  { path: "ceremonies", icon: "💒", kh: "ពិធីខ្មែរ", en: "Ceremonies", featured: false },
] as const;

export function EventOverviewPage() {
  const { lang } = useLanguage();
  const { event } = useOutletContext<EventOutletContext>();
  const [stats, setStats] = useState<EventStats | null>(null);
  const [links, setLinks] = useState<ShareLinks | null>(null);
  const [copied, setCopied] = useState(false);
  const [plannerLoading, setPlannerLoading] = useState(false);
  const [plannerDone, setPlannerDone] = useState("");
  const [plannerError, setPlannerError] = useState("");

  useEffect(() => {
    getEventStats(event.id).then(setStats).catch(() => {});
    getShareLinks(event.id).then(setLinks).catch(() => {});
  }, [event.id]);

  const guestConfirmed =
    stats?.guestStats.find((g) => g.rsvpStatus === "CONFIRMED")?._count ?? 0;
  const tasksDone =
    stats?.taskStats.find((t) => t.status === "DONE")?._count ?? 0;

  async function onCopy() {
    if (!links) return;
    await copyText(links.inviteUrl);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  return (
    <div>
      <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="section-label">{pick(lang, "ទិដ្ឋភាព", "Overview")}</p>
          <h2 className="font-khmer text-2xl font-bold">{t(lang, "overview")}</h2>
        </div>
        {links && (
          <button type="button" className="btn-primary" onClick={onCopy}>
            {copied ? t(lang, "copied") : `🔗 ${t(lang, "share")}`}
          </button>
        )}
      </div>

      <MetricGrid
        items={[
          { icon: "⏳", label: t(lang, "daysLeft"), value: stats?.daysLeft ?? "—" },
          { icon: "👥", label: t(lang, "guests"), value: guestConfirmed },
          { icon: "✅", label: t(lang, "tasks"), value: tasksDone },
          { icon: "💰", label: t(lang, "budget"), value: `$${stats?.budgetActual ?? 0}` },
        ]}
      />

      <SectionCard title="MVP features" titleKh="មុខងារសំខាន់" accent className="mt-5">
        <div className="grid gap-3 sm:grid-cols-2">
          {MVP_LINKS.map((item) => (
            <Link
              key={item.path}
              to={`/events/${event.id}/${item.path}`}
              className={`group flex items-center gap-4 rounded-xl p-4 ring-1 transition-all hover:-translate-y-0.5 ${
                item.featured
                  ? "bg-accent/8 ring-accent/25 hover:bg-accent/12"
                  : "bg-white/5 ring-white/10 hover:bg-white/8"
              }`}
            >
              <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-white/8 text-2xl group-hover:scale-105 transition-transform">
                {item.icon}
              </span>
              <span className="font-khmer font-semibold">{pick(lang, item.kh, item.en)}</span>
            </Link>
          ))}
        </div>
      </SectionCard>

      <div className="mt-5 grid gap-5 lg:grid-cols-2">
        <SectionCard title="Quick actions" titleKh="សកម្មភាពរហ័ស">
          <div className="grid gap-2 sm:grid-cols-2">
            {QUICK_ACTIONS.map((action) => (
              <Link
                key={action.key}
                to={action.path.startsWith("/") ? action.path : `/events/${event.id}/${action.path}`}
                className="flex items-center gap-3 rounded-xl bg-white/5 px-3 py-3 ring-1 ring-white/10 transition hover:bg-white/8"
              >
                <span className="text-xl">{action.icon}</span>
                <span className="font-khmer text-sm font-semibold">
                  {pick(lang, action.label.kh, action.label.en)}
                </span>
              </Link>
            ))}
          </div>
        </SectionCard>

        <SectionCard title="Starter plan" titleKh="ផែនការដើម">
          <p className="text-sm text-muted">
            {pick(lang, "បន្ថែម tasks, budget, timeline ស្រាប់", "Add ready-made tasks, budget & timeline")}
          </p>
          <button
            type="button"
            className="btn-primary mt-4"
            disabled={plannerLoading}
            onClick={async () => {
              setPlannerLoading(true);
              setPlannerError("");
              setPlannerDone("");
              try {
                const r = await applyPlannerTemplate(event.id);
                setPlannerDone(
                  pick(lang, `✓ ${r.tasks} tasks, ${r.budgetItems} budget`, `✓ Added ${r.tasks} tasks`),
                );
              } catch (err) {
                const msg = err instanceof Error ? err.message : "";
                setPlannerError(
                  msg.includes("409")
                    ? pick(lang, "មាន tasks រួចហើយ", "Tasks already exist")
                    : msg || pick(lang, "មិនអាច apply", "Could not apply"),
                );
              } finally {
                setPlannerLoading(false);
              }
            }}
          >
            {plannerLoading ? "…" : pick(lang, "Apply template", "Apply template")}
          </button>
          {plannerDone && <p className="mt-2 text-sm text-accent">{plannerDone}</p>}
          {plannerError && <p className="mt-2 text-sm text-danger">{plannerError}</p>}
        </SectionCard>
      </div>
    </div>
  );
}
