import { useCallback, useEffect, useMemo, useState } from "react";
import { Link, useOutletContext } from "react-router-dom";
import {
  PHASE_LABELS,
  VENDOR_CATEGORY_LABELS,
  applyCeremonyPlan,
  buildPlannerFromCeremonies,
  getCeremonyById,
  getEventCeremonies,
  pick,
  saveEventCeremonies,
  vendorMarketplaceUrl,
  type CeremonyPlan,
  type CeremonyTemplate,
} from "@pithii/shared";
import { useLanguage } from "../../context/LanguageContext";
import type { EventOutletContext } from "../../components/EventLayout";
import { DragReorderList } from "../../components/DragReorderList";
import { PageHeader } from "../../components/ui";

const CEREMONY_EVENT_TYPES = new Set(["WEDDING", "ENGAGEMENT", "BIRTHDAY", "BODA"]);

function orderedSelected(
  selected: Set<string>,
  ceremonyOrder: string[],
): string[] {
  const ids = [...selected];
  if (ceremonyOrder.length) {
    const ordered = ceremonyOrder.filter((id) => selected.has(id));
    const rest = ids.filter((id) => !ordered.includes(id)).sort(
      (a, b) => (getCeremonyById(a)?.sortOrder ?? 0) - (getCeremonyById(b)?.sortOrder ?? 0),
    );
    return [...ordered, ...rest];
  }
  return ids.sort(
    (a, b) => (getCeremonyById(a)?.sortOrder ?? 0) - (getCeremonyById(b)?.sortOrder ?? 0),
  );
}

export function CeremoniesPage() {
  const { lang } = useLanguage();
  const { event } = useOutletContext<EventOutletContext>();
  const [available, setAvailable] = useState<CeremonyTemplate[]>([]);
  const [plans, setPlans] = useState<CeremonyPlan[]>([]);
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [ceremonyOrder, setCeremonyOrder] = useState<string[]>([]);
  const [stepOrder, setStepOrder] = useState<Record<string, number[]>>({});
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [activePlan, setActivePlan] = useState<string | undefined>();
  const [appliedAt, setAppliedAt] = useState<string | undefined>();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [applying, setApplying] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const load = useCallback(() => {
    setLoading(true);
    getEventCeremonies(event.id)
      .then((data) => {
        setAvailable(data.available);
        setPlans(data.plans);
        setSelected(new Set(data.config.selectedIds ?? []));
        setCeremonyOrder(data.config.ceremonyOrder ?? data.config.selectedIds ?? []);
        setStepOrder(data.config.stepOrder ?? {});
        setActivePlan(data.config.planId);
        setAppliedAt(data.config.appliedAt);
      })
      .catch(() => setError(pick(lang, "ផ្ទុកមិនបាន", "Could not load ceremonies")))
      .finally(() => setLoading(false));
  }, [event.id, lang]);

  useEffect(() => { load(); }, [load]);

  const orderedIds = useMemo(
    () => orderedSelected(selected, ceremonyOrder),
    [selected, ceremonyOrder],
  );

  const preview = useMemo(
    () => buildPlannerFromCeremonies(orderedIds, { ceremonyOrder: orderedIds, stepOrder }),
    [orderedIds, stepOrder],
  );

  const grouped = useMemo(() => {
    const map = new Map<string, CeremonyTemplate[]>();
    for (const c of available) {
      const key = c.phase;
      if (!map.has(key)) map.set(key, []);
      map.get(key)!.push(c);
    }
    for (const list of map.values()) list.sort((a, b) => a.sortOrder - b.sortOrder);
    return map;
  }, [available]);

  function configPayload() {
    return {
      planId: activePlan,
      selectedIds: [...selected],
      ceremonyOrder: orderedIds,
      stepOrder,
    };
  }

  function toggle(id: string) {
    setActivePlan(undefined);
    setSelected((prev) => {
      const next = new Set(prev);
      if (next.has(id)) {
        next.delete(id);
        setCeremonyOrder((o) => o.filter((x) => x !== id));
      } else {
        next.add(id);
        setCeremonyOrder((o) => [...o, id]);
      }
      return next;
    });
  }

  function selectPlan(plan: CeremonyPlan) {
    setActivePlan(plan.id);
    const ids = plan.ceremonyIds.filter((id) => available.some((c) => c.id === id));
    setSelected(new Set(ids));
    setCeremonyOrder(ids);
  }

  function moveCeremony(id: string, dir: -1 | 1) {
    setCeremonyOrder((prev) => {
      const list = orderedSelected(selected, prev);
      const idx = list.indexOf(id);
      const swap = idx + dir;
      if (idx < 0 || swap < 0 || swap >= list.length) return prev;
      const next = [...list];
      [next[idx], next[swap]] = [next[swap], next[idx]];
      return next;
    });
    setActivePlan(undefined);
  }

  function getSteps(c: CeremonyTemplate) {
    const custom = stepOrder[c.id];
    if (!custom?.length) return [...c.steps].sort((a, b) => a.order - b.order);
    return [...c.steps].sort((a, b) => {
      const ai = custom.indexOf(a.order);
      const bi = custom.indexOf(b.order);
      return (ai === -1 ? a.order : ai) - (bi === -1 ? b.order : bi);
    });
  }

  async function onSave() {
    setSaving(true);
    setError("");
    try {
      await saveEventCeremonies(event.id, configPayload());
      setSuccess(pick(lang, "✓ រក្សាទុក", "✓ Saved"));
      setTimeout(() => setSuccess(""), 2000);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Save failed");
    } finally {
      setSaving(false);
    }
  }

  async function onApply() {
    setApplying(true);
    setError("");
    setSuccess("");
    try {
      await saveEventCeremonies(event.id, configPayload());
      const r = await applyCeremonyPlan(event.id, orderedIds);
      setAppliedAt(r.config.appliedAt);
      setSuccess(
        pick(
          lang,
          `✓ ${r.tasks} checklist + ${r.timeline} timeline`,
          `✓ Created ${r.tasks} tasks & ${r.timeline} timeline items`,
        ),
      );
    } catch (err) {
      const msg = err instanceof Error ? err.message : "";
      setError(
        msg.includes("409")
          ? pick(lang, "មាន tasks/timeline រួច — លុបមុន generate", "Tasks/timeline exist — clear first")
          : msg || pick(lang, "Generate មិនបាន", "Could not generate"),
      );
    } finally {
      setApplying(false);
    }
  }

  if (loading) {
    return <div className="shimmer h-48 rounded-[22px]" />;
  }

  if (!CEREMONY_EVENT_TYPES.has(event.eventType)) {
    return (
      <div>
        <PageHeader title="Ceremonies" titleKh="ពិធីប្រពៃណី" />
        <p className="text-muted">
          {pick(lang, "Feature នេះសម្រាប់ពិធីខ្មែរ (អាពាហ៍ពិពាហ៍, ទារក, បុណ្យធម៌…)", "Khmer ceremony templates for wedding, baby, boda…")}
        </p>
      </div>
    );
  }

  return (
    <div>
      <PageHeader
        title="Khmer ceremonies"
        titleKh="ពិធីខ្មែរប្រពៃណី"
        subtitle={pick(lang, "ជ្រើស → អូសដើម្បី reorder → Generate", "Select → drag to reorder → Generate")}
      />

      {appliedAt && (
        <p className="mb-4 text-sm text-accent">
          {pick(lang, "បាន generate", "Generated")}: {new Date(appliedAt).toLocaleString(lang === "kh" ? "km-KH" : "en-US")}
          {" · "}
          <Link to={`/events/${event.id}/tasks`} className="underline">{pick(lang, "មើល tasks", "View tasks")}</Link>
          {" · "}
          <Link to={`/events/${event.id}/timeline`} className="underline">Timeline</Link>
        </p>
      )}

      <div className="glass-strong mb-6 rounded-[22px] p-5">
        <h3 className="font-khmer font-bold">{pick(lang, "📋 គម្រោងស្រាប់", "📋 Quick plans")}</h3>
        <div className="mt-3 flex flex-wrap gap-2">
          {plans.map((plan) => (
            <button
              key={plan.id}
              type="button"
              className={`btn-ghost text-left ${activePlan === plan.id ? "!border-accent !bg-white/12" : ""}`}
              onClick={() => selectPlan(plan)}
            >
              <span className="font-khmer block font-semibold">{pick(lang, plan.nameKm, plan.nameEn)}</span>
              <span className="text-xs text-muted">{pick(lang, plan.descriptionKm, plan.descriptionEn)}</span>
            </button>
          ))}
        </div>
      </div>

      {orderedIds.length > 0 && (
        <div className="glass-strong mb-6 rounded-[22px] p-5">
          <h3 className="font-khmer font-bold">
            {pick(lang, "↕️ លំដាប់ពិធី (អូស)", "↕️ Ceremony order (drag)")}
          </h3>
          <DragReorderList
            className="mt-3 space-y-2"
            items={orderedIds.map((id) => ({ id }))}
            onReorder={(items) => {
              setCeremonyOrder(items.map((i) => i.id));
              setActivePlan(undefined);
            }}
            renderItem={(item, i) => {
              const c = getCeremonyById(item.id);
              if (!c) return null;
              return (
                <div className="flex cursor-grab items-center gap-2 rounded-xl bg-white/5 p-3 active:cursor-grabbing">
                  <span className="text-muted">⠿</span>
                  <span className="badge-muted badge w-6 shrink-0">{i + 1}</span>
                  <span className="font-khmer min-w-0 flex-1 text-sm">{pick(lang, c.nameKm, c.nameEn)}</span>
                  <button type="button" className="btn-ghost px-2 text-xs" onClick={() => moveCeremony(item.id, -1)}>↑</button>
                  <button type="button" className="btn-ghost px-2 text-xs" onClick={() => moveCeremony(item.id, 1)}>↓</button>
                </div>
              );
            }}
          />
        </div>
      )}

      {[...grouped.entries()].map(([phase, ceremonies]) => (
        <div key={phase} className="mb-6">
          <h3 className="font-khmer mb-3 font-bold text-accent">
            {pick(lang, PHASE_LABELS[phase as keyof typeof PHASE_LABELS]?.km ?? phase, PHASE_LABELS[phase as keyof typeof PHASE_LABELS]?.en ?? phase)}
          </h3>
          <div className="space-y-2">
            {ceremonies.map((c) => {
              const on = selected.has(c.id);
              const expanded = expandedId === c.id;
              const steps = getSteps(c);
              return (
                <div
                  key={c.id}
                  className={`card card-static p-4 ${on ? "ring-1 ring-accent/40" : ""}`}
                >
                  <label className="flex cursor-pointer gap-4">
                    <input type="checkbox" checked={on} onChange={() => toggle(c.id)} className="mt-1" />
                    <div className="min-w-0 flex-1">
                      <p className="font-khmer font-semibold">{pick(lang, c.nameKm, c.nameEn)}</p>
                      <p className="text-xs text-muted">
                        {c.steps.length} {pick(lang, "ជំហាន", "steps")}
                        {c.defaultStartTime && ` · ${c.defaultStartTime}`}
                        {c.checklist.length > 0 && ` · ${c.checklist.length} checklist`}
                      </p>
                    </div>
                    {on && (
                      <button
                        type="button"
                        className="btn-ghost shrink-0 text-xs"
                        onClick={(e) => { e.preventDefault(); setExpandedId(expanded ? null : c.id); }}
                      >
                        {expanded ? pick(lang, "បិទ", "Hide") : pick(lang, "លម្អិត", "Details")}
                      </button>
                    )}
                  </label>

                  {on && expanded && (
                    <div className="mt-4 space-y-4 border-t border-white/10 pt-4">
                      <div>
                        <p className="text-xs font-semibold text-muted">
                          {pick(lang, "ជំហាន (អូសដើម្បី reorder)", "Steps (drag to reorder)")}
                        </p>
                        <DragReorderList
                          className="mt-2 space-y-1"
                          items={steps.map((s) => ({ id: String(s.order), step: s }))}
                          onReorder={(items) => {
                            setStepOrder((prev) => ({
                              ...prev,
                              [c.id]: items.map((x) => Number(x.id)),
                            }));
                          }}
                          renderItem={(item) => (
                            <div className="flex cursor-grab items-center gap-2 rounded-lg bg-white/5 p-2 text-sm active:cursor-grabbing">
                              <span className="text-muted">⠿</span>
                              <span className="font-khmer min-w-0 flex-1">
                                {pick(lang, item.step.titleKm, item.step.titleEn)}
                              </span>
                            </div>
                          )}
                        />
                      </div>
                      {c.checklist.length > 0 && (
                        <div>
                          <p className="text-xs font-semibold text-muted">{pick(lang, "Checklist → Vendor", "Checklist → Vendor")}</p>
                          <ul className="mt-2 space-y-1">
                            {c.checklist.map((item) => (
                              <li key={item.id} className="flex flex-wrap items-center justify-between gap-2 text-sm">
                                <span className="font-khmer">{pick(lang, item.labelKm, item.labelEn)}</span>
                                {item.vendorCategory && (
                                  <Link
                                    to={vendorMarketplaceUrl(item.vendorCategory)}
                                    className="btn-ghost text-xs"
                                  >
                                    🏪 {pick(lang, VENDOR_CATEGORY_LABELS[item.vendorCategory].km, VENDOR_CATEGORY_LABELS[item.vendorCategory].en)}
                                  </Link>
                                )}
                              </li>
                            ))}
                          </ul>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      ))}

      <div className="glass-strong sticky bottom-4 rounded-[22px] p-5">
        <p className="text-sm text-muted">
          Preview: {preview.tasks.length} checklist · {preview.timeline.length} timeline
        </p>
        {error && <p className="mt-2 text-sm text-danger">{error}</p>}
        {success && <p className="mt-2 text-sm text-accent">{success}</p>}
        <div className="mt-3 flex flex-wrap gap-2">
          <button type="button" className="btn-ghost" disabled={saving || selected.size === 0} onClick={onSave}>
            {saving ? "…" : pick(lang, "រក្សាទុក", "Save selection")}
          </button>
          <button type="button" className="btn-primary" disabled={applying || selected.size === 0} onClick={onApply}>
            {applying ? "…" : pick(lang, "✨ Generate Timeline + Checklist", "✨ Generate Timeline + Checklist")}
          </button>
        </div>
      </div>
    </div>
  );
}
