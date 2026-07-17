import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { getToken, logoutUser, pick, t } from "@pithii/shared";
import { useLanguage } from "../context/LanguageContext";

function LangToggle() {
  const { lang, setLang } = useLanguage();
  return (
    <div className="flex gap-1 rounded-xl p-0.5" style={{ background: "rgb(255 255 255 / 0.06)" }}>
      {(["kh", "en"] as const).map((code) => (
        <button
          key={code}
          type="button"
          className={`rounded-lg px-2.5 py-1 text-xs font-semibold transition-all ${
            lang === code ? "bg-white/15 text-white shadow-sm" : "text-white/45 hover:text-white/70"
          }`}
          onClick={() => setLang(code)}
        >
          {code.toUpperCase()}
        </button>
      ))}
    </div>
  );
}

export function Navbar() {
  const { lang } = useLanguage();
  const loggedIn = Boolean(getToken());

  return (
    <header className="sticky top-0 z-50 px-4 pt-4 pb-2">
      <div className="glass-nav mx-auto flex max-w-6xl items-center justify-between rounded-2xl px-4 py-3 sm:px-5">
        <Link to="/" className="font-khmer text-xl font-bold text-accent">
          {t(lang, "appName")}
        </Link>
        <nav className="flex items-center gap-2">
          <LangToggle />
          <Link to="/vendors" className="btn-ghost hidden sm:inline-flex">
            {pick(lang, "Vendor", "Vendors")}
          </Link>
          {loggedIn ? (
            <Link to="/dashboard" className="btn-primary">
              {pick(lang, "Dashboard", "Dashboard")}
            </Link>
          ) : (
            <>
              <Link to="/auth" className="btn-ghost hidden sm:inline-flex">
                {t(lang, "login")}
              </Link>
              <Link to="/auth?mode=register" className="btn-primary text-sm sm:text-base">
                {pick(lang, "ចាប់ផ្តើម", "Start")}
              </Link>
            </>
          )}
        </nav>
      </div>
    </header>
  );
}

export function AppNavbar() {
  const { lang } = useLanguage();
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function onClickOutside(e: MouseEvent) {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setMenuOpen(false);
      }
    }
    if (menuOpen) document.addEventListener("mousedown", onClickOutside);
    return () => document.removeEventListener("mousedown", onClickOutside);
  }, [menuOpen]);

  return (
    <header className="sticky top-0 z-50 px-4 pt-4 pb-2">
      <div className="glass-nav mx-auto flex max-w-6xl items-center justify-between rounded-2xl px-4 py-3 sm:px-5">
        <Link to="/dashboard" className="font-khmer text-xl font-bold text-accent">
          {t(lang, "appName")}
        </Link>

        <div className="flex items-center gap-2">
          <LangToggle />

          <div className="hidden items-center gap-2 md:flex">
            <Link to="/vendors" className="btn-ghost">
              {pick(lang, "Vendor", "Vendors")}
            </Link>
            <Link to="/profile" className="btn-ghost">
              {pick(lang, "គណនី", "Profile")}
            </Link>
            <Link to="/events/new" className="btn-primary">
              + {t(lang, "createEvent")}
            </Link>
            <button
              type="button"
              className="btn-ghost text-xs"
              onClick={() => { logoutUser(); window.location.href = "/"; }}
            >
              {t(lang, "logout")}
            </button>
          </div>

          <div className="relative md:hidden" ref={menuRef}>
            <button
              type="button"
              className="btn-ghost px-3"
              aria-expanded={menuOpen}
              aria-label={pick(lang, "ម៉ឺនុយ", "Menu")}
              onClick={() => setMenuOpen((v) => !v)}
            >
              ☰
            </button>
            {menuOpen && (
              <div className="app-nav-menu glass-strong absolute right-0 mt-2 w-52 rounded-2xl p-2 shadow-xl">
                <Link to="/vendors" className="app-nav-menu-item" onClick={() => setMenuOpen(false)}>
                  {pick(lang, "Vendor", "Vendors")}
                </Link>
                <Link to="/profile" className="app-nav-menu-item" onClick={() => setMenuOpen(false)}>
                  {pick(lang, "គណនី", "Profile")}
                </Link>
                <Link to="/events/new" className="app-nav-menu-item font-semibold text-accent" onClick={() => setMenuOpen(false)}>
                  + {t(lang, "createEvent")}
                </Link>
                <button
                  type="button"
                  className="app-nav-menu-item w-full text-left text-danger"
                  onClick={() => { logoutUser(); window.location.href = "/"; }}
                >
                  {t(lang, "logout")}
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </header>
  );
}
