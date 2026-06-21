import { NavLink } from "react-router-dom";
import {
  EVENT_MODULES,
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
          `flex flex-col items-center gap-0.5 rounded-xl px-2 py-1.5 text-[10px] font-medium transition-all ${
            isActive ? "text-accent" : "text-white/45"
          }`
        }
      >
        {({ isActive }) => (
          <>
            <span
              className={`flex h-9 w-9 items-center justify-center rounded-xl text-lg transition-all ${
                isActive
                  ? "bg-gradient-to-b from-accent/25 to-accent/10 shadow-[0_0_20px_rgb(240_201_106/0.2)] ring-1 ring-accent/40"
                  : "bg-white/5"
              }`}
            >
              {mod.icon}
            </span>
            <span className="font-khmer max-w-[4.5rem] truncate">{label}</span>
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

export function EventSidebar({ base, variant = "sidebar" }: Props) {
  const { lang } = useLanguage();

  if (variant === "mobile") {
    const mods = EVENT_MODULES.filter((m) =>
      ["overview", "ai-planner", "guests", "gifts", "live"].includes(m.key),
    );
    return (
      <nav className="event-mobile-nav glass-nav fixed inset-x-0 bottom-0 z-40 mx-3 mb-3 flex justify-around rounded-2xl px-1 py-2 lg:hidden">
        {mods.map((mod) => (
          <NavItem key={mod.key} mod={mod} base={base} variant="mobile" />
        ))}
      </nav>
    );
  }

  return (
    <aside className="event-sidebar glass-strong rounded-[24px] p-4">
      {GROUP_ORDER.map((group) => {
        const mods = EVENT_MODULES.filter((m) => m.group === group);
        return (
          <div key={group} className="mb-5 last:mb-0">
            <p className="section-label mb-2 px-3">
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
