import { FormEvent, useEffect, useState } from "react";
import { Link, useOutletContext } from "react-router-dom";
import {
  acceptAiCeremonyPlan,
  CEREMONY_TEMPLATES,
  generateAiCeremonyPlan,
  getAiCeremonyPlan,
  getCeremonyById,
  pick,
  updateAiPlanItems,
  type AiCeremonyPlan,
  type AiPlanItem,
} from "@pithii/shared";
import { useLanguage } from "../../context/LanguageContext";
import type { EventOutletContext } from "../../components/EventLayout";
import {
  EmptyState,
  FeatureHero,
  MetricGrid,
  SectionCard,
  formatMoney,
} from "../../components/ui";

export function AiCeremonyPlannerPage() {
  const { lang } = useLanguage();
  const { event } = useOutletContext<EventOutletContext>();
  const [plan, setPlan] = useState<AiCeremonyPlan | null>(null);
  const [loading, setLoading] = useState(false);
  const [accepting, setAccepting] = useState(false);
  const [error, setError] = useState("");
  const [usedAi, setUsedAi] = useState(false);
  const [done, setDone] = useState("");

  const [budget, setBudget] = useState(String(event.budgetTotal || 5000));
  const [maxDays, setMaxDays] = useState("3");
  const [region, setRegion] = useState<"phnom_penh" | "province">("phnom_penh");
  const [guestCount, setGuestCount] = useState(String(event.guestLimit || 200));
  const [currency, setCurrency] = useState<"USD" | "KHR">("USD");

  useEffect(() => {
    getAiCeremonyPlan(event.id).then(setPlan).catch(() => {});
  }, [event.id]);

  async function onGenerate(e: FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError("");
    setDone("");
    try {
      const result = await generateAiCeremonyPlan(event.id, {
        budget: Number(budget),
        maxDays: Number(maxDays),
        region,
        guestCount: Number(guestCount),
        currency,
      });
      setPlan(result.plan);
      setUsedAi(result.usedAi);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed");
    } finally {
      setLoading(false);
    }
  }

  async function toggleItem(item: AiPlanItem) {
    if (!plan?.items || plan.accepted) return;
    const updated = plan.items.map((i) =>
      i.id === item.id ? { ...i, included: !i.included } : i,
    );
    const saved = await updateAiPlanItems(
      event.id,
      plan.id,
      updated.map((i) => ({ id: i.id, included: i.included, mergedIntoDay: i.mergedIntoDay })),
    );
    setPlan(saved);
  }

  async function onAccept() {
    if (!plan) return;
    setAccepting(true);
    setError("");
    try {
      const result = await acceptAiCeremonyPlan(event.id, plan.id);
      setDone(
        pick(
          lang,
          `ទទួលផែនការហើយ — ${result.tasksCreated} កិច្ចការ, ${result.budgetItems} ធាតុថវិកា`,
          `Plan accepted — ${result.tasksCreated} tasks, ${result.budgetItems} budget items`,
        ),
      );
      setPlan({ ...plan, accepted: true });
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed");
    } finally {
      setAccepting(false);
    }
  }

  const items = plan?.items ?? [];
  const totalCost = items.filter((i) => i.included).reduce((s, i) => s + i.estimatedCost, 0);
  const totalTrays = items.filter((i) => i.included).reduce((s, i) => s + i.estimatedTrayCount, 0);
  const includedCount = items.filter((i) => i.included).length;

  const dayGroups = new Map<number, AiPlanItem[]>();
  for (const item of items.filter((i) => i.included)) {
    const tmpl = getCeremonyById(item.ceremonyId);
    const day = item.mergedIntoDay ?? tmpl?.day ?? 1;
    if (!dayGroups.has(day)) dayGroups.set(day, []);
    dayGroups.get(day)!.push(item);
  }

  return (
    <div>
      <FeatureHero
        icon="✨"
        badge={usedAi ? "Gemini AI" : plan ? pick(lang, "គំរូ offline", "Offline plan") : undefined}
        title="AI Ceremony Planner"
        titleKh="AI ផែនការពិធី"
        descKh="ថវិកា + ថ្ងៃ + តំបន់ → ផែនការពិធីខ្មែរដែលរក្សាពិធីសំខាន់"
        desc="Budget + days + region → Khmer ceremony plan that keeps essential rituals"
      />

      <SectionCard title="Inputs" titleKh="ទិន្នន័យបញ្ចូល" accent>
        <form className="grid gap-4 sm:grid-cols-2" onSubmit={onGenerate}>
          <label className="field-group">
            <span className="label">{pick(lang, "ថវិកា", "Budget")}</span>
            <input className="field" type="number" value={budget} onChange={(e) => setBudget(e.target.value)} required />
          </label>
          <label className="field-group">
            <span className="label">{pick(lang, "ថ្ងៃអាចប្រើ", "Max days")}</span>
            <select className="field" value={maxDays} onChange={(e) => setMaxDays(e.target.value)}>
              {[1, 2, 3, 4, 5].map((d) => (
                <option key={d} value={d}>{d}</option>
              ))}
            </select>
          </label>
          <label className="field-group">
            <span className="label">{pick(lang, "តំបន់", "Region")}</span>
            <select className="field" value={region} onChange={(e) => setRegion(e.target.value as typeof region)}>
              <option value="phnom_penh">{pick(lang, "ភ្នំពេញ", "Phnom Penh")}</option>
              <option value="province">{pick(lang, "ខេត្ត", "Province")}</option>
            </select>
          </label>
          <label className="field-group">
            <span className="label">{pick(lang, "ភ្ញៀវ", "Guests")}</span>
            <input className="field" type="number" value={guestCount} onChange={(e) => setGuestCount(e.target.value)} required />
          </label>
          <label className="field-group sm:col-span-2">
            <span className="label">{pick(lang, "រូបិយប័ណ្ណ", "Currency")}</span>
            <select className="field max-w-xs" value={currency} onChange={(e) => setCurrency(e.target.value as typeof currency)}>
              <option value="USD">USD</option>
              <option value="KHR">KHR</option>
            </select>
          </label>
          <button type="submit" className="btn-primary sm:col-span-2" disabled={loading}>
            {loading ? pick(lang, "កំពុងបង្កើត…", "Generating…") : pick(lang, "🤖 បង្កើតផែនការ", "🤖 Generate plan")}
          </button>
        </form>
      </SectionCard>

      {error && <p className="mb-4 rounded-xl bg-red-500/10 px-4 py-3 text-sm text-red-300 ring-1 ring-red-500/20">{error}</p>}
      {done && <p className="mb-4 rounded-xl bg-accent/10 px-4 py-3 text-sm text-accent-soft ring-1 ring-accent/25">{done}</p>}

      {plan && items.length > 0 ? (
        <>
          <MetricGrid
            items={[
              { icon: "💰", label: pick(lang, "សរុប", "Total"), value: formatMoney(totalCost, currency) },
              { icon: "🍱", label: pick(lang, "ពាន", "Trays"), value: totalTrays },
              { icon: "💒", label: pick(lang, "ពិធី", "Ceremonies"), value: includedCount },
              { icon: "📅", label: pick(lang, "ថ្ងៃ", "Days"), value: dayGroups.size },
            ]}
          />

          <SectionCard title="Timeline" titleKh="របៀបថ្ងៃ" className="mt-5">
            <div className="timeline-rail">
              {[...dayGroups.entries()]
                .sort(([a], [b]) => a - b)
                .map(([day, dayItems]) => (
                  <div
                    key={day}
                    className={`timeline-node ${dayItems.some((i) => i.mergedIntoDay) ? "timeline-node-merged" : ""}`}
                  >
                    <div className="section-card !rounded-xl !shadow-none">
                      <div className="section-card-header !py-3">
                        <h4 className="font-khmer font-bold">
                          {pick(lang, `ថ្ងៃទី ${day}`, `Day ${day}`)}
                        </h4>
                        {dayItems.some((i) => i.mergedIntoDay) && (
                          <span className="badge-muted badge text-[10px]">{pick(lang, "បញ្ចូល", "Merged")}</span>
                        )}
                      </div>
                      <div className="section-card-body space-y-2 !py-3">
                        {dayItems.map((item) => {
                          const tmpl = getCeremonyById(item.ceremonyId);
                          return (
                            <div key={item.id} className="rounded-xl bg-white/5 px-3 py-2.5 ring-1 ring-white/8">
                              <p className="font-khmer font-semibold">{tmpl?.nameKm ?? item.ceremonyId}</p>
                              <p className="mt-0.5 text-xs text-muted">{pick(lang, item.reasonKm ?? "", item.reasonEn ?? "")}</p>
                              <p className="mt-1 text-sm font-medium text-accent">
                                {formatMoney(item.estimatedCost, currency)}
                                {item.estimatedTrayCount > 0 && ` · ${item.estimatedTrayCount} ${pick(lang, "ពាន", "trays")}`}
                              </p>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  </div>
                ))}
            </div>
          </SectionCard>

          <SectionCard
            title="Adjust plan"
            titleKh="កែប្រែដោយដៃ"
            className="mt-5"
          >
            <div className="space-y-1">
              {items.map((item) => {
                const tmpl = CEREMONY_TEMPLATES.find((c) => c.id === item.ceremonyId);
                return (
                  <label
                    key={item.id}
                    className={`flex cursor-pointer items-center gap-3 rounded-xl px-3 py-2.5 transition-colors ${
                      item.included ? "bg-white/6" : "bg-transparent opacity-60"
                    }`}
                  >
                    <input
                      type="checkbox"
                      className="h-4 w-4 accent-[var(--color-accent)]"
                      checked={item.included}
                      disabled={plan.accepted}
                      onChange={() => toggleItem(item)}
                    />
                    <span className="font-khmer flex-1">{tmpl?.nameKm ?? item.ceremonyId}</span>
                    {!item.included && (
                      <span className="badge-muted badge">{pick(lang, "រំលង", "Skip")}</span>
                    )}
                  </label>
                );
              })}
            </div>
          </SectionCard>

          {!plan.accepted && (
            <div className="mt-6 flex flex-wrap gap-3">
              <button type="button" className="btn-primary" disabled={accepting} onClick={onAccept}>
                {accepting ? "…" : pick(lang, "✓ ទទួលផែនការ", "✓ Accept plan")}
              </button>
              <Link to="../ceremonies" className="btn-ghost">
                {pick(lang, "ទៅពិធីខ្មែរ", "Open ceremonies")}
              </Link>
            </div>
          )}
        </>
      ) : (
        <EmptyState
          icon="✨"
          message={pick(lang, "បំពេញទម្រង់ ហើយចុចបង្កើតផែនការ", "Fill the form and generate your ceremony plan")}
        />
      )}
    </div>
  );
}
