import { Link, useOutletContext } from "react-router-dom";
import { useEffect, useState } from "react";
import {
  QUICK_ACTIONS,
  applyPlannerTemplate,
  getEventStats,
  getInviteStats,
  getShareLinks,
  pick,
  t,
  type EventStats,
  type InviteStats,
  type ShareLinks,
} from "@pithii/shared";
import { useLanguage } from "../../context/LanguageContext";
import type { EventOutletContext } from "../../components/EventLayout";
import { MetricGrid, PageHeader, SectionCard, copyText } from "../../components/ui";
import { ShareButtons } from "../../components/ShareButtons";

function ProgressBar({ label, value, max }: { label: string; value: number; max: number }) {
  const pct = max > 0 ? Math.min(100, Math.round((value / max) * 100)) : 0;
  return (
    <div>
      <div className="mb-1 flex justify-between text-xs text-muted">
        <span>{label}</span>
        <span>{value} / {max}</span>
      </div>
      <div className="h-2 overflow-hidden rounded-full bg-white/10">
        <div className="h-full rounded-full bg-accent transition-all" style={{ width: `${pct}%` }} />
      </div>
    </div>
  );
}

function RsvpChart({ stats, lang }: { stats: EventStats; lang: "kh" | "en" }) {
  const total = stats.guestStats.reduce((s, g) => s + g._count, 0) || 1;
  const segments = [
    { key: "CONFIRMED", color: "var(--color-accent)", kh: "ចូលរួម", en: "Confirmed" },
    { key: "PENDING", color: "rgb(255 255 255 / 0.35)", kh: "រង់ចាំ", en: "Pending" },
    { key: "DECLINED", color: "var(--color-rose)", kh: "មិនចូល", en: "Declined" },
    { key: "MAYBE", color: "rgb(140 90 255 / 0.7)", kh: "មិនច្បាស់", en: "Maybe" },
  ];
  return (
    <div>
      <div className="flex h-2.5 overflow-hidden rounded-full">
        {segments.map((seg) => {
          const count = stats.guestStats.find((g) => g.rsvpStatus === seg.key)?._count ?? 0;
          if (!count) return null;
          return (
            <div key={seg.key} style={{ width: `${(count / total) * 100}%`, background: seg.color }} />
          );
        })}
      </div>
      <div className="mt-2 flex flex-wrap gap-2 text-xs text-muted">
        {segments.map((seg) => {
          const count = stats.guestStats.find((g) => g.rsvpStatus === seg.key)?._count ?? 0;
          return count > 0 ? (
            <span key={seg.key}>{pick(lang, seg.kh, seg.en)} {count}</span>
          ) : null;
        })}
      </div>
    </div>
  );
}

export function EventOverviewPage() {
  const { lang } = useLanguage();
  const { event } = useOutletContext<EventOutletContext>();
  const [stats, setStats] = useState<EventStats | null>(null);
  const [inviteStats, setInviteStats] = useState<InviteStats | null>(null);
  const [links, setLinks] = useState<ShareLinks | null>(null);
  const [copied, setCopied] = useState(false);
  const [plannerLoading, setPlannerLoading] = useState(false);
  const [plannerDone, setPlannerDone] = useState("");
  const [plannerError, setPlannerError] = useState("");

  useEffect(() => {
    getEventStats(event.id).then(setStats).catch(() => {});
    getInviteStats(event.id).then(setInviteStats).catch(() => {});
    getShareLinks(event.id).then(setLinks).catch(() => {});
  }, [event.id]);

  const guestConfirmed =
    stats?.guestStats.find((g) => g.rsvpStatus === "CONFIRMED")?._count ?? 0;
  const tasksDone =
    stats?.taskStats.find((t) => t.status === "DONE")?._count ?? 0;
  const tasksTotal = stats?.taskStats.reduce((s, t) => s + t._count, 0) ?? 0;

  async function onCopy() {
    if (!links) return;
    await copyText(links.inviteUrl);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  return (
    <div className="page-content">
      <PageHeader
        title="Overview"
        titleKh="ទិដ្ឋភាព"
        action={
          links ? (
            <button type="button" className="btn-primary w-full sm:w-auto" onClick={onCopy}>
              {copied ? t(lang, "copied") : `🔗 ${t(lang, "share")}`}
            </button>
          ) : undefined
        }
      />

      {links && <ShareButtons url={links.inviteUrl} title={event.nameKh || event.name} />}

      <MetricGrid
        items={[
          { icon: "⏳", label: t(lang, "daysLeft"), value: stats?.daysLeft ?? "—" },
          { icon: "👥", label: t(lang, "guests"), value: guestConfirmed },
          { icon: "✅", label: t(lang, "tasks"), value: tasksDone },
          { icon: "💰", label: t(lang, "budget"), value: `$${stats?.budgetActual ?? 0}` },
        ]}
      />

      <SectionCard title="Quick actions" titleKh="សកម្មភាពរហ័ស" className="mt-4">
        <div className="grid grid-cols-2 gap-2">
          {QUICK_ACTIONS.map((action) => (
            <Link
              key={action.key}
              to={action.path.startsWith("/") ? action.path : `/events/${event.id}/${action.path}`}
              className="flex min-h-[52px] items-center gap-2.5 rounded-xl bg-white/5 px-3 py-3 ring-1 ring-white/10 active:bg-white/10"
            >
              <span className="text-lg">{action.icon}</span>
              <span className="font-khmer text-sm font-medium leading-tight">
                {pick(lang, action.label.kh, action.label.en)}
              </span>
            </Link>
          ))}
        </div>
      </SectionCard>

      {stats && (
        <SectionCard title="Progress" titleKh="វឌ្ឍនភាព" collapsible defaultOpen={false} className="mt-4">
          <div className="space-y-4">
            <RsvpChart stats={stats} lang={lang} />
            <ProgressBar label={pick(lang, "កិច្ចការ", "Tasks")} value={tasksDone} max={tasksTotal || 1} />
            <ProgressBar
              label={pick(lang, "ភ្ញៀវ", "Guests")}
              value={guestConfirmed}
              max={event.guestLimit || 100}
            />
          </div>
          {inviteStats && (
            <div className="mt-4 grid grid-cols-3 gap-2 border-t border-white/8 pt-4">
              <div className="rounded-lg bg-white/5 p-3 text-center">
                <p className="text-lg font-bold text-accent">{inviteStats.views}</p>
                <p className="text-[10px] text-muted">{pick(lang, "មើល", "Views")}</p>
              </div>
              <div className="rounded-lg bg-white/5 p-3 text-center">
                <p className="text-lg font-bold">{inviteStats.viewsLast7Days}</p>
                <p className="text-[10px] text-muted">{pick(lang, "៧ថ្ងៃ", "7d")}</p>
              </div>
              <div className="rounded-lg bg-white/5 p-3 text-center">
                <p className="text-lg font-bold">{inviteStats.rsvpConfirmed}</p>
                <p className="text-[10px] text-muted">RSVP</p>
              </div>
            </div>
          )}
        </SectionCard>
      )}

      <SectionCard title="Starter plan" titleKh="ផែនការដើម" className="mt-4">
        <p className="text-sm text-muted">
          {pick(lang, "បន្ថែម tasks, budget, timeline ស្រាប់", "Add ready-made tasks, budget & timeline")}
        </p>
        <button
          type="button"
          className="btn-primary mt-4 w-full sm:w-auto"
          disabled={plannerLoading}
          onClick={async () => {
            setPlannerLoading(true);
            setPlannerError("");
            setPlannerDone("");
            try {
              const r = await applyPlannerTemplate(event.id);
              setPlannerDone(pick(lang, `✓ ${r.tasks} tasks`, `✓ Added ${r.tasks} tasks`));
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
  );
}
