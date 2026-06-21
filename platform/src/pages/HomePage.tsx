import { Link } from "react-router-dom";
import { LANDING_FEATURES, pick, t } from "@pithii/shared";
import { useLanguage } from "../context/LanguageContext";
import { GlassShell } from "../components/GlassShell";
import { Navbar } from "../components/Navbar";

const BENTO_LAYOUT = [
  { span: "bento-item-wide bento-item-tall", featured: true },
  { span: "bento-item" },
  { span: "bento-item" },
  { span: "bento-item-wide" },
  { span: "bento-item" },
  { span: "bento-item" },
] as const;

export function HomePage() {
  const { lang } = useLanguage();

  return (
    <GlassShell>
      <Navbar />
      <main className="mx-auto max-w-6xl px-4 pb-24 pt-8">
        <section className="landing-hero text-center">
          <span className="badge mb-5 inline-flex">
            {pick(lang, "ពិធីខ្មែរ · AI · Ang Pav", "Khmer ceremonies · AI · Ang Pav")}
          </span>
          <h1 className="font-khmer hero-glow mx-auto max-w-3xl text-5xl font-bold leading-[1.1] md:text-6xl">
            {t(lang, "tagline")}
          </h1>
          <p className="mx-auto mt-6 max-w-2xl text-lg leading-relaxed text-muted">
            {pick(
              lang,
              "រៀបចំអាពាហ៍ពិពាហ៍ បុណ្យខួបកំណើត និងពិធីខ្មែរ — AI planner, Live diaspora, និងបញ្ជីសងវិញ",
              "Plan weddings, birthdays & Khmer ceremonies — AI planner, diaspora live, reciprocity ledger",
            )}
          </p>
          <div className="mt-10 flex flex-wrap justify-center gap-3">
            <Link to="/auth?mode=register" className="btn-primary px-8 py-3.5 text-base">
              {t(lang, "getStarted")}
            </Link>
            <Link to="/auth" className="btn-ghost px-8 py-3.5 text-base">
              {t(lang, "login")}
            </Link>
          </div>
        </section>

        <section className="mt-20">
          <p className="section-label mb-4 text-center">{pick(lang, "មុខងារ", "Features")}</p>
          <div className="bento-grid">
            {LANDING_FEATURES.map((feature, i) => {
              const layout = BENTO_LAYOUT[i] ?? { span: "bento-item" as const, featured: false };
              const featured = "featured" in layout && layout.featured;
              return (
                <article
                  key={feature.title.en}
                  className={`${layout.span} bento-card ${featured ? "bento-card-featured" : ""}`}
                >
                  <div className="icon-bubble">{feature.icon}</div>
                  <h2 className="font-khmer mt-5 text-xl font-bold">
                    {pick(lang, feature.title.kh, feature.title.en)}
                  </h2>
                  <p className="mt-2 text-sm leading-relaxed text-muted">
                    {pick(lang, feature.desc.kh, feature.desc.en)}
                  </p>
                </article>
              );
            })}
          </div>
        </section>

        <section className="section-card section-card-accent mt-16 p-10 text-center">
          <p className="font-khmer text-2xl font-bold">
            {pick(lang, "ពិធីការ 500+ បានប្រើ platform នេះ", "500+ events planned on this platform")}
          </p>
          <p className="mt-3 text-sm text-muted">
            {pick(lang, "ទុកចិត្តដោយគ្រួសារខ្មែរទូទាំងប្រទេស", "Trusted by Cambodian families nationwide")}
          </p>
          <Link to="/auth?mode=register" className="btn-primary mt-8 inline-flex">
            {t(lang, "getStarted")}
          </Link>
        </section>
      </main>
    </GlassShell>
  );
}
