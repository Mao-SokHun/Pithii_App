import { Link } from "react-router-dom";
import { pick } from "@pithii/shared";
import { useLanguage } from "../context/LanguageContext";
import { GlassShell } from "../components/GlassShell";

export function NotFoundPage() {
  const { lang } = useLanguage();
  return (
    <GlassShell className="flex min-h-dvh items-center justify-center px-4">
      <div className="glass-strong max-w-md rounded-[28px] p-10 text-center">
        <p className="text-5xl">🔍</p>
        <h1 className="font-khmer mt-4 text-2xl font-bold">
          {pick(lang, "រកមិនឃើញ", "Page not found")}
        </h1>
        <Link to="/" className="btn-primary mt-6 inline-flex">
          {pick(lang, "ទំព័រដើម", "Go home")}
        </Link>
      </div>
    </GlassShell>
  );
}
