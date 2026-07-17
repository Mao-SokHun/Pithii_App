import { useEffect, useState } from "react";
import { NavLink, useLocation } from "react-router-dom";
import {
  EVENT_MODULES,
  MOBILE_QUICK_NAV,
  MODULE_GROUPS,
  pick,
  type EventModule,
  type ModuleGroup,
} from "@pithii/shared";
import { useLanguage } from "../context/LanguageContext";

const GROUP_ORDER: ModuleGroup[] = ["plan", "people", "event_day", "tools"];

type Props = {
  base: string;
  variant?: "sidebar" | "mobile";
};

function NavItem({ mod, base, variant }: { mod: EventModule; base: string; variant: "sidebar" | "mobile" }) {
  const { lang } = useLanguage();
  const label = pick(lang, mod.label.kh, mod.label.en);

  if (variant === "mobile") {
    return (
      <NavLink
        to={mod.path ? `${base}/${mod.path}` : base}
        end={mod.path === ""}
        className={({ isActive }) =>
          `mobile-nav-item ${isActive ? "mobile-nav-item-active" : ""}`
        }
      >
        {({ isActive }) => (
          <>
            <span className={`mobile-nav-icon ${isActive ? "mobile-nav-icon-active" : ""}`}>
              {mod.icon}
            </span>
            <span className="mobile-nav-label font-khmer">{label}</span>
          </>
        )}
      </NavLink>
    );
  }

  return (
    <NavLink
      to={mod.path ? `${base}/${mod.path}` : base}
      end={mod.path === ""}
      className={({ isActive }) =>
        `group flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm transition-all ${
          isActive
            ? "bg-gradient-to-r from-accent/18 to-transparent text-white ring-1 ring-accent/30"
            : "text-white/55 hover:bg-white/6 hover:text-white/90"
        } ${mod.highlight && !isActive ? "ring-1 ring-accent/15" : ""}`
      }
    >
      {({ isActive }) => (
        <>
          <span
            className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-base ${
              isActive ? "bg-accent/20" : "bg-white/6"
            }`}
          >
            {mod.icon}
          </span>
          <span className="font-khmer truncate">{label}</span>
          {mod.highlight && (
            <span className="ml-auto h-1.5 w-1.5 shrink-0 rounded-full bg-accent shadow-[0_0_8px_var(--color-accent)]" />
          )}
        </>
      )}
    </NavLink>
  );
}

function MobileMoreSheet({
  base,
  open,
  onClose,
}: {
  base: string;
  open: boolean;
  onClose: () => void;
}) {
  const { lang } = useLanguage();

  if (!open) return null;

  return (
    <div className="event-mobile-sheet fixed inset-0 z-50 lg:hidden" role="dialog" aria-modal="true">
      <button
        type="button"
        className="absolute inset-0 bg-black/60 backdrop-blur-sm"
        aria-label="Close menu"
        onClick={onClose}
      />
      <div className="event-mobile-sheet-panel absolute inset-x-0 bottom-0 max-h-[82dvh] overflow-y-auto rounded-t-[24px] border-t border-white/10 bg-[#0c0a14] p-4 pb-[calc(5rem+env(safe-area-inset-bottom))]">
        <div className="mb-4 flex items-center justify-between">
          <p className="font-khmer text-lg font-bold">
            {pick(lang, "ម៉ឺនុយពិធី", "Event menu")}
          </p>
          <button type="button" className="btn-ghost min-h-[44px] px-4" onClick={onClose}>
            {pick(lang, "បិទ", "Close")}
          </button>
        </div>
        {GROUP_ORDER.map((group) => {
          const mods = EVENT_MODULES.filter((m) => m.group === group);
          return (
            <div key={group} className="mb-4 last:mb-0">
              <p className="section-label mb-2 px-1">
                {pick(lang, MODULE_GROUPS[group].kh, MODULE_GROUPS[group].en)}
              </p>
              <div className="grid grid-cols-1 gap-1.5 sm:grid-cols-2">
                {mods.map((mod) => (
                  <NavLink
                    key={mod.key}
                    to={mod.path ? `${base}/${mod.path}` : base}
                    end={mod.path === ""}
                    onClick={onClose}
                    className={({ isActive }) =>
                      `flex min-h-[48px] items-center gap-3 rounded-xl px-4 py-3 text-sm transition-all ${
                        isActive
                          ? "bg-accent/15 text-white ring-1 ring-accent/30"
                          : "bg-white/5 text-white/80 active:bg-white/10"
                      }`
                    }
                  >
                    <span className="text-xl">{mod.icon}</span>
                    <span className="font-khmer">{pick(lang, mod.label.kh, mod.label.en)}</span>
                  </NavLink>
                ))}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

export function EventSidebar({ base, variant = "sidebar" }: Props) {
  const { lang } = useLanguage();
  const location = useLocation();
  const [moreOpen, setMoreOpen] = useState(false);

  useEffect(() => {
    setMoreOpen(false);
  }, [location.pathname]);

  if (variant === "mobile") {
    const quickKeys = new Set<string>(MOBILE_QUICK_NAV);
    const quickMods = EVENT_MODULES.filter((m) => quickKeys.has(m.key));

    return (
      <>
        <nav className="event-mobile-nav fixed inset-x-0 bottom-0 z-40 lg:hidden">
          <div className="event-mobile-nav-inner mx-auto flex max-w-lg items-stretch justify-around px-2 py-2">
            {quickMods.map((mod) => (
              <NavItem key={mod.key} mod={mod} base={base} variant="mobile" />
            ))}
            <button
              type="button"
              className={`mobile-nav-item ${moreOpen ? "mobile-nav-item-active" : ""}`}
              onClick={() => setMoreOpen((v) => !v)}
              aria-expanded={moreOpen}
              aria-label={pick(lang, "ម៉ឺនុយបន្ថែម", "More menu")}
            >
              <span className={`mobile-nav-icon ${moreOpen ? "mobile-nav-icon-active" : ""}`}>☰</span>
              <span className="mobile-nav-label font-khmer">{pick(lang, "ទាំងអស់", "All")}</span>
            </button>
          </div>
        </nav>
        <MobileMoreSheet base={base} open={moreOpen} onClose={() => setMoreOpen(false)} />
      </>
    );
  }

  return (
    <aside className="event-sidebar rounded-[20px] border border-white/10 bg-white/[0.04] p-3">
      {GROUP_ORDER.map((group) => {
        const mods = EVENT_MODULES.filter((m) => m.group === group);
        return (
          <div key={group} className="mb-4 last:mb-0">
            <p className="section-label mb-1.5 px-2">
              {pick(lang, MODULE_GROUPS[group].kh, MODULE_GROUPS[group].en)}
            </p>
            <div className="space-y-0.5">
              {mods.map((mod) => (
                <NavItem key={mod.key} mod={mod} base={base} variant="sidebar" />
              ))}
            </div>
          </div>
        );
      })}
    </aside>
  );
}
