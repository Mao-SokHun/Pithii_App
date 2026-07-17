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
    <div className="page-header mb-5 sm:mb-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div className="min-w-0">
          <h2 className="font-khmer text-xl font-bold tracking-tight sm:text-2xl">
            {titleKh && lang === "kh" ? titleKh : title}
          </h2>
          {subtitle && <p className="mt-1 max-w-xl text-sm leading-relaxed text-muted">{subtitle}</p>}
        </div>
        {action && <div className="page-header-actions shrink-0">{action}</div>}
      </div>
    </div>
  );
}

export function ToolbarMenu({
  label,
  children,
}: {
  label?: string;
  children: ReactNode;
}) {
  const { lang } = useLanguage();
  return (
    <details className="toolbar-menu relative">
      <summary className="btn-ghost list-none cursor-pointer [&::-webkit-details-marker]:hidden">
        {label ?? pick(lang, "សកម្មភាព", "Actions")} ▾
      </summary>
      <div className="toolbar-menu-panel glass-strong absolute right-0 z-20 mt-1 min-w-[10rem] rounded-xl p-1 shadow-xl">
        {children}
      </div>
    </details>
  );
}

export function ToolbarItem({
  children,
  onClick,
  danger,
}: {
  children: ReactNode;
  onClick?: () => void;
  danger?: boolean;
}) {
  return (
    <button
      type="button"
      className={`toolbar-menu-item w-full text-left ${danger ? "text-danger" : ""}`}
      onClick={onClick}
    >
      {children}
    </button>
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
      <div className="flex flex-wrap items-start gap-3 sm:gap-4">
        <div className="feature-hero-icon">{icon}</div>
        <div className="min-w-0 flex-1">
          {badge && <span className="badge mb-2 inline-flex">{badge}</span>}
          <h2 className="font-khmer text-lg font-bold sm:text-xl">
            {titleKh && lang === "kh" ? titleKh : title}
          </h2>
          {(desc || descKh) && (
            <p className="mt-1 text-sm leading-relaxed text-muted">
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
  collapsible,
  defaultOpen = true,
}: {
  title?: string;
  titleKh?: string;
  action?: ReactNode;
  accent?: boolean;
  children: ReactNode;
  className?: string;
  collapsible?: boolean;
  defaultOpen?: boolean;
}) {
  const { lang } = useLanguage();
  const label = titleKh && lang === "kh" ? titleKh : title;

  if (collapsible && title) {
    return (
      <details className={`section-card section-card-collapsible mb-4 ${accent ? "section-card-accent" : ""} ${className}`} open={defaultOpen}>
        <summary className="section-card-header cursor-pointer list-none [&::-webkit-details-marker]:hidden">
          <h3 className="font-khmer font-bold">{label}</h3>
          <span className="text-xs text-muted">▾</span>
        </summary>
        <div className="section-card-body">{children}</div>
      </details>
    );
  }

  return (
    <section className={`section-card mb-4 sm:mb-5 ${accent ? "section-card-accent" : ""} ${className}`}>
      {title && (
        <div className="section-card-header">
          <h3 className="font-khmer font-bold">{label}</h3>
          {action}
        </div>
      )}
      <div className={title ? "section-card-body" : "p-4 sm:p-5"}>{children}</div>
    </section>
  );
}

export function MetricGrid({ items }: { items: Array<{ label: string; value: string | number; icon?: string }> }) {
  return (
    <div className="metric-grid">
      {items.map((item) => (
        <div key={item.label} className="metric-card">
          {item.icon && <span className="text-base sm:text-lg">{item.icon}</span>}
          <p className="metric-card-value">{item.value}</p>
          <p className="metric-card-label">{item.label}</p>
        </div>
      ))}
    </div>
  );
}

export function EmptyState({ icon, message }: { icon: string; message: string }) {
  return (
    <div className="section-card p-10 text-center sm:p-12">
      <div className="icon-bubble mx-auto text-3xl">{icon}</div>
      <p className="font-khmer mt-4 text-base text-muted sm:text-lg">{message}</p>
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
