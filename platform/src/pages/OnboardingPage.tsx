import { Link } from "react-router-dom";
import { pick } from "@pithii/shared";
import { useLanguage } from "../context/LanguageContext";
import { GlassShell } from "../components/GlassShell";

const ONBOARDING_KEY = "pithii_onboarded";

export function isOnboarded() {
  return localStorage.getItem(ONBOARDING_KEY) === "1";
}

export function markOnboarded() {
  localStorage.setItem(ONBOARDING_KEY, "1");
}

export function OnboardingPage() {
  const { lang } = useLanguage();

  function finish() {
    markOnboarded();
    window.location.href = "/dashboard";
  }

  return (
    <GlassShell>
      <main className="mx-auto flex min-h-[80vh] max-w-lg flex-col items-center justify-center px-4 py-12 text-center">
        <p className="text-5xl">🎊</p>
        <h1 className="font-khmer hero-glow mt-6 text-3xl font-bold">
          {pick(lang, "សូមស្វាគមន៍ទៅពិធី!", "Welcome to Pithii!")}
        </h1>
        <p className="mt-4 text-muted">
          {pick(
            lang,
            "គ្រប់គ្រងពិធីមង្គលការ កំណើត និងពិធីខ្មែរទាំងអស់ក្នុងកន្លែងតែមួយ",
            "Plan weddings, birthdays, and Cambodian ceremonies in one place",
          )}
        </p>
        <ul className="glass-strong mt-8 w-full space-y-3 rounded-[28px] p-6 text-left text-sm">
          <li>👥 {pick(lang, "ភ្ញៀវ & RSVP + QR check-in", "Guests, RSVP & QR check-in")}</li>
          <li>💰 {pick(lang, "ថវិកា & កិច្ចការ", "Budget & tasks")}</li>
          <li>📸 {pick(lang, "រូបថត Live & Timeline", "Live photos & timeline")}</li>
          <li>✨ {pick(lang, "AI ជំនួយ", "AI assistant")}</li>
        </ul>
        <button type="button" className="btn-primary mt-8 w-full py-4 text-lg" onClick={finish}>
          {pick(lang, "ចាប់ផ្តើម", "Get started")}
        </button>
        <Link to="/events/new" className="btn-ghost mt-3 w-full py-3 text-center">
          {pick(lang, "+ បង្កើតពិធី", "+ Create event")}
        </Link>
      </main>
    </GlassShell>
  );
}
