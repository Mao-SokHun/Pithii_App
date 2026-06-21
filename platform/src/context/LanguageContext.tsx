import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import {
  DEFAULT_LANGUAGE,
  type AppLanguage,
} from "@pithii/shared";

type LanguageContextValue = {
  lang: AppLanguage;
  setLang: (lang: AppLanguage) => void;
};

const LanguageContext = createContext<LanguageContextValue | null>(null);

export function LanguageProvider({ children }: { children: ReactNode }) {
  const [lang, setLang] = useState<AppLanguage>(() => {
    const saved = localStorage.getItem("pithii_lang");
    return saved === "en" ? "en" : DEFAULT_LANGUAGE;
  });

  const value = useMemo(
    () => ({
      lang,
      setLang: (next: AppLanguage) => {
        localStorage.setItem("pithii_lang", next);
        setLang(next);
      },
    }),
    [lang],
  );

  useEffect(() => {
    document.documentElement.lang = lang === "kh" ? "km" : "en";
    document.documentElement.dataset.lang = lang;
  }, [lang]);

  return (
    <LanguageContext.Provider value={value}>{children}</LanguageContext.Provider>
  );
}

export function useLanguage() {
  const ctx = useContext(LanguageContext);
  if (!ctx) throw new Error("useLanguage must be used within LanguageProvider");
  return ctx;
}
