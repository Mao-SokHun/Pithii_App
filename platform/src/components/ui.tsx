import type { ReactNode } from "react";
import { pick } from "@pithii/shared";
import { useLanguage } from "../context/LanguageContext";

type Props = {
  title: string;
  titleKh?: string;
  subtitle?: string;
  action?: ReactNode;
};

export function PageHeader({ title, titleKh, subtitle, action }: Props) {
  const { lang } = useLanguage();
  return (
    <div className="mb-6 flex flex-wrap items-start justify-between gap-4">
      <div>
        <h2 className="font-khmer text-2xl font-bold tracking-tight">
          {titleKh && lang === "kh" ? titleKh : title}
        </h2>
        {subtitle && <p className="mt-1.5 max-w-xl text-sm leading-relaxed text-muted">{subtitle}</p>}
      </div>
      {action}
    </div>
  );
}

export function FeatureHero({
  icon,
  title,
  titleKh,
  desc,
  descKh,
  badge,
}: {
  icon: string;
  title: string;
  titleKh?: string;
  desc?: string;
  descKh?: string;
  badge?: string;
}) {
  const { lang } = useLanguage();
  return (
    <div className="feature-hero">
      <div className="flex flex-wrap items-start gap-4">
        <div className="feature-hero-icon">{icon}</div>
        <div className="min-w-0 flex-1">
          {badge && <span className="badge mb-2 inline-flex">{badge}</span>}
          <h2 className="font-khmer text-xl font-bold md:text-2xl">
            {titleKh && lang === "kh" ? titleKh : title}
          </h2>
          {(desc || descKh) && (
            <p className="mt-1.5 text-sm leading-relaxed text-muted">
              {pick(lang, descKh ?? desc ?? "", desc ?? descKh ?? "")}
            </p>
          )}
        </div>
      </div>
    </div>
  );
}

export function SectionCard({
  title,
  titleKh,
  action,
  accent,
  children,
  className = "",
}: {
  title?: string;
  titleKh?: string;
  action?: ReactNode;
  accent?: boolean;
  children: ReactNode;
  className?: string;
}) {
  const { lang } = useLanguage();
  return (
    <section className={`section-card mb-5 ${accent ? "section-card-accent" : ""} ${className}`}>
      {title && (
        <div className="section-card-header">
          <h3 className="font-khmer font-bold">{titleKh && lang === "kh" ? titleKh : title}</h3>
          {action}
        </div>
      )}
      <div className={title ? "section-card-body" : "p-5"}>{children}</div>
    </section>
  );
}

export function MetricGrid({ items }: { items: Array<{ label: string; value: string | number; icon?: string }> }) {
  return (
    <div className="metric-grid">
      {items.map((item) => (
        <div key={item.label} className="metric-card">
          {item.icon && <span className="text-lg">{item.icon}</span>}
          <p className="metric-card-value">{item.value}</p>
          <p className="metric-card-label">{item.label}</p>
        </div>
      ))}
    </div>
  );
}

export function EmptyState({ icon, message }: { icon: string; message: string }) {
  return (
    <div className="section-card p-12 text-center">
      <div className="icon-bubble mx-auto text-3xl">{icon}</div>
      <p className="font-khmer mt-4 text-lg text-muted">{message}</p>
    </div>
  );
}

export function StatPill({ label, value }: { label: string; value: string | number }) {
  return (
    <div className="metric-card">
      <p className="metric-card-value">{value}</p>
      <p className="metric-card-label">{label}</p>
    </div>
  );
}

export function copyText(text: string) {
  return navigator.clipboard.writeText(text);
}

export function formatMoney(n: number, currency = "USD") {
  return new Intl.NumberFormat("en-US", { style: "currency", currency }).format(n);
}

export { pick };
