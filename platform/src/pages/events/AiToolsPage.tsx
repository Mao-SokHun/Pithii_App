import { useEffect, useState } from "react";
import { useOutletContext } from "react-router-dom";
import {
  aiBudgetPredict,
  aiGenerateTasks,
  aiLuckyDays,
  aiWriteInvitation,
  aiWriteSpeech,
  createTask,
  getAiStatus,
  pick,
  t,
} from "@pithii/shared";
import { useLanguage } from "../../context/LanguageContext";
import type { EventOutletContext } from "../../components/EventLayout";
import { PageHeader } from "../../components/ui";

type Tab = "budget" | "speech" | "tasks" | "invite" | "lucky";

export function AiToolsPage() {
  const { lang } = useLanguage();
  const { event } = useOutletContext<EventOutletContext>();
  const [tab, setTab] = useState<Tab>("budget");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [result, setResult] = useState<string>("");
  const [usedAi, setUsedAi] = useState<boolean | null>(null);
  const [geminiConfigured, setGeminiConfigured] = useState<boolean | null>(null);

  const [province, setProvince] = useState("Phnom Penh");
  const [guestCount, setGuestCount] = useState(String(event.guestLimit || 100));
  const [hostNames, setHostNames] = useState("");
  const [speechRole, setSpeechRole] = useState("parent");

  useEffect(() => {
    getAiStatus()
      .then((s) => setGeminiConfigured(s.configured))
      .catch(() => setGeminiConfigured(false));
  }, []);

  const tabs: { id: Tab; kh: string; en: string }[] = [
    { id: "budget", kh: "ថវិកា", en: "Budget" },
    { id: "speech", kh: "សុន្ទរកថា", en: "Speech" },
    { id: "tasks", kh: "កិច្ចការ", en: "Tasks" },
    { id: "invite", kh: "សំបុត្រ", en: "Invite" },
    { id: "lucky", kh: "ថ្ងៃល្អ", en: "Lucky days" },
  ];

  async function run() {
    setLoading(true);
    setError("");
    setResult("");
    setUsedAi(null);
    try {
      const dateStr = event.date
        ? new Date(event.date).toLocaleDateString("en-CA")
        : new Date().toLocaleDateString("en-CA");
      const count = Number(guestCount) || 100;

      if (tab === "budget") {
        const { data, meta } = await aiBudgetPredict({
          guestCount: count,
          province,
          eventType: event.eventType,
        });
        setUsedAi(meta.usedAi);
        setResult(JSON.stringify(data, null, 2));
      } else if (tab === "speech") {
        const { text, meta } = await aiWriteSpeech({
          role: speechRole,
          eventName: event.nameKh || event.name,
          eventDate: dateStr,
          language: lang,
        });
        setUsedAi(meta.usedAi);
        setResult(text);
      } else if (tab === "tasks") {
        const { tasks, meta } = await aiGenerateTasks({
          eventType: event.eventType,
          eventDate: dateStr,
          guestCount: count,
        });
        setUsedAi(meta.usedAi);
        for (const task of tasks.slice(0, 15)) {
          await createTask(event.id, {
            title: String(task.title ?? "Task"),
            titleKh: task.titleKh ? String(task.titleKh) : undefined,
            priority: (task.priority as "HIGH" | "MEDIUM" | "LOW") ?? "MEDIUM",
          });
        }
        setResult(
          pick(
            lang,
            `បានបន្ថែម ${Math.min(tasks.length, 15)} កិច្ចការ`,
            `Added ${Math.min(tasks.length, 15)} tasks`,
          ),
        );
      } else if (tab === "invite") {
        const { data, meta } = await aiWriteInvitation({
          eventName: event.nameKh || event.name,
          date: dateStr,
          location: event.location || province,
          hostNames: hostNames || event.name,
        });
        setUsedAi(meta.usedAi);
        setResult(lang === "kh" ? data.textKh : data.textEn);
      } else if (tab === "lucky") {
        const now = new Date();
        const { days, meta } = await aiLuckyDays({
          year: now.getFullYear(),
          month: now.getMonth() + 1,
          eventType: event.eventType,
        });
        setUsedAi(meta.usedAi);
        setResult(JSON.stringify(days, null, 2));
      }
    } catch (e) {
      setError(e instanceof Error ? e.message : t(lang, "authError"));
    } finally {
      setLoading(false);
    }
  }

  return (
    <div>
      <PageHeader
        title="AI Tools"
        titleKh="✨ AI"
        subtitle={
          geminiConfigured === false
            ? pick(
                lang,
                "Gemini មិនទាន់ដំឡើង — ប្រើគំរូ offline (បន្ថែម GEMINI_API_KEY ក្នុង backend/.env)",
                "Gemini not set — using offline templates (add GEMINI_API_KEY to backend/.env)",
              )
            : pick(lang, "Powered by Google Gemini", "Powered by Google Gemini")
        }
      />

      {usedAi === false && (
        <p className="mb-4 rounded-xl bg-white/5 px-4 py-3 text-sm text-muted">
          {pick(lang, "📋 បានប្រើគំរូ offline", "📋 Used offline template")}
        </p>
      )}
      {usedAi === true && (
        <p className="mb-4 rounded-xl bg-accent/10 px-4 py-3 text-sm">
          ✨ Gemini AI
        </p>
      )}

      <div className="flex flex-wrap gap-2">
        {tabs.map((item) => (
          <button
            key={item.id}
            type="button"
            className={`btn-ghost ${tab === item.id ? "!border-[#f0c96a]/50 !bg-white/12" : ""}`}
            onClick={() => setTab(item.id)}
          >
            {pick(lang, item.kh, item.en)}
          </button>
        ))}
      </div>

      <div className="glass-strong mt-6 space-y-4 rounded-[22px] p-5">
        {(tab === "budget" || tab === "tasks") && (
          <>
            <label className="field-group block">
              <span className="label">{pick(lang, "ខេត្ត", "Province")}</span>
              <input className="field" value={province} onChange={(e) => setProvince(e.target.value)} />
            </label>
            <label className="field-group block">
              <span className="label">{t(lang, "guests")}</span>
              <input className="field" type="number" value={guestCount} onChange={(e) => setGuestCount(e.target.value)} />
            </label>
          </>
        )}
        {tab === "speech" && (
          <label className="field-group block">
            <span className="label">{pick(lang, "តួនាទី", "Role")}</span>
            <select className="field" value={speechRole} onChange={(e) => setSpeechRole(e.target.value)}>
              <option value="parent">{pick(lang, "ឪពុកម្តាយ", "Parent")}</option>
              <option value="groom">{pick(lang, "កូនប្រុស", "Groom")}</option>
              <option value="bride">{pick(lang, "កូនស្រី", "Bride")}</option>
              <option value="mc">MC</option>
            </select>
          </label>
        )}
        {tab === "invite" && (
          <label className="field-group block">
            <span className="label">{pick(lang, "ឈ្មោះម្ចាស់ផ្ទះ", "Host names")}</span>
            <input className="field font-khmer" value={hostNames} onChange={(e) => setHostNames(e.target.value)} />
          </label>
        )}

        <button type="button" className="btn-primary w-full py-3.5" disabled={loading} onClick={run}>
          {loading ? pick(lang, "កំពុង…", "Generating…") : pick(lang, "✨ បង្កើត", "✨ Generate")}
        </button>

        {error && <p className="text-sm text-danger">{error}</p>}
        {result && (
          <pre className="max-h-96 overflow-auto rounded-xl bg-black/30 p-4 text-sm leading-relaxed whitespace-pre-wrap font-khmer">
            {result}
          </pre>
        )}
      </div>
    </div>
  );
}
