import { FormEvent, useEffect, useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import {
  getTelegramBotInfo,
  loginUser,
  pick,
  registerUser,
  sendPhoneOtp,
  t,
  verifyPhoneOtp,
} from "@pithii/shared";
import { useLanguage } from "../context/LanguageContext";
import { GlassShell } from "../components/GlassShell";

export function AuthPage() {
  const { lang, setLang } = useLanguage();
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const [mode, setMode] = useState<"login" | "register">(
    params.get("mode") === "register" ? "register" : "login",
  );
  const [method, setMethod] = useState<"email" | "phone">("phone");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [name, setName] = useState("");
  const [nameKh, setNameKh] = useState("");
  const [phone, setPhone] = useState("");
  const [telegramChatId, setTelegramChatId] = useState("");
  const [botUrl, setBotUrl] = useState<string | null>(null);
  const [otp, setOtp] = useState("");
  const [otpSent, setOtpSent] = useState(false);
  const [devCode, setDevCode] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    getTelegramBotInfo().then((info) => setBotUrl(info.botUrl)).catch(() => {});
  }, []);

  async function onSendOtp() {
    setLoading(true);
    setError("");
    try {
      const res = await sendPhoneOtp(phone, telegramChatId.trim() || undefined);
      setOtpSent(true);
      if (res.devCode) setDevCode(res.devCode);
    } catch (err) {
      setError(err instanceof Error ? err.message : t(lang, "authError"));
    } finally {
      setLoading(false);
    }
  }

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError("");
    try {
      if (method === "phone") {
        if (!otpSent) {
          await onSendOtp();
          setLoading(false);
          return;
        }
        await verifyPhoneOtp({
          phone,
          code: otp,
          telegramChatId: telegramChatId.trim() || undefined,
          name: mode === "register" ? name : undefined,
          nameKh: mode === "register" ? nameKh : undefined,
        });
      } else if (mode === "login") {
        await loginUser({ email, password });
      } else {
        await registerUser({ email, password, name, nameKh, phone });
      }
      navigate("/dashboard");
    } catch (err) {
      const msg = err instanceof Error ? err.message : t(lang, "authError");
      setError(msg.includes("Cannot reach") ? t(lang, "apiOffline") : msg);
    } finally {
      setLoading(false);
    }
  }

  return (
    <GlassShell variant="auth" className="flex min-h-dvh flex-col">
      <header className="flex items-center justify-between px-6 pt-6">
        <Link to="/" className="auth-back">
          ← {pick(lang, "ទំព័រដើម", "Home")}
        </Link>
        <div className="lang-pill">
          {(["kh", "en"] as const).map((code) => (
            <button
              key={code}
              type="button"
              className={lang === code ? "active" : ""}
              onClick={() => setLang(code)}
            >
              {code.toUpperCase()}
            </button>
          ))}
        </div>
      </header>

      <div className="flex flex-1 items-center justify-center px-4 py-8 md:px-8">
        <div className="auth-layout w-full max-w-5xl">
          <aside className="auth-brand hidden md:flex">
            <div className="auth-brand-inner">
              <div className="auth-logo-ring">
                <span className="auth-logo-icon">🎊</span>
              </div>
              <h1 className="font-khmer auth-brand-title">{t(lang, "appName")}</h1>
              <p className="auth-brand-tagline">{t(lang, "tagline")}</p>
            </div>
          </aside>

          <div className="auth-panel">
            <div className="auth-panel-shine" aria-hidden />
            <h2 className="font-khmer auth-panel-title">
              {mode === "login" ? t(lang, "login") : t(lang, "register")}
            </h2>

            <div className="segmented segmented-auth mt-6">
              <button type="button" className={`segmented-btn ${mode === "login" ? "active" : ""}`} onClick={() => setMode("login")}>
                {t(lang, "login")}
              </button>
              <button type="button" className={`segmented-btn ${mode === "register" ? "active" : ""}`} onClick={() => setMode("register")}>
                {t(lang, "register")}
              </button>
            </div>

            <div className="segmented segmented-auth mt-3">
              <button type="button" className={`segmented-btn ${method === "phone" ? "active" : ""}`} onClick={() => { setMethod("phone"); setOtpSent(false); }}>
                📱 {pick(lang, "Telegram OTP", "Telegram OTP")}
              </button>
              <button type="button" className={`segmented-btn ${method === "email" ? "active" : ""}`} onClick={() => setMethod("email")}>
                ✉️ {t(lang, "email")}
              </button>
            </div>

            <form className="auth-form mt-7 space-y-4" onSubmit={onSubmit}>
              {method === "phone" ? (
                <>
                  {mode === "register" && !otpSent && (
                    <>
                      <input className="field" placeholder={t(lang, "name")} value={name} onChange={(e) => setName(e.target.value)} required />
                      <input className="field font-khmer" placeholder={t(lang, "nameKh")} value={nameKh} onChange={(e) => setNameKh(e.target.value)} />
                    </>
                  )}
                  <input
                    className="field"
                    placeholder="012 345 678"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    required
                    disabled={otpSent}
                  />
                  {!otpSent && (
                    <>
                      <input
                        className="field"
                        placeholder={pick(lang, "Telegram Chat ID", "Telegram Chat ID")}
                        value={telegramChatId}
                        onChange={(e) => setTelegramChatId(e.target.value)}
                      />
                      <div className="rounded-xl bg-white/5 p-3 text-xs text-muted">
                        <p className="font-khmer">
                          {pick(
                            lang,
                            "1. បើក bot Telegram → /start",
                            "1. Open Telegram bot → send /start",
                          )}
                        </p>
                        <p className="mt-1">
                          {pick(lang, "2. Copy Chat ID មកបិទភ្ជាប់", "2. Copy Chat ID here")}
                        </p>
                        {botUrl && (
                          <a href={botUrl} target="_blank" rel="noreferrer" className="mt-2 inline-block text-accent underline">
                            {pick(lang, "បើក Telegram Bot", "Open Telegram Bot")} →
                          </a>
                        )}
                        <p className="mt-2 opacity-70">
                          {pick(lang, "OTP ផ្ញើតាម Telegram (free)", "OTP sent via Telegram (free)")}
                        </p>
                      </div>
                    </>
                  )}
                  {otpSent && (
                    <>
                      <input className="field" placeholder="OTP 6 digits" value={otp} onChange={(e) => setOtp(e.target.value)} required maxLength={6} />
                      <p className="text-xs text-muted">
                        {pick(lang, "ពិនិត្យ Telegram របស់អ្នក", "Check your Telegram for the code")}
                      </p>
                      {devCode && (
                        <p className="text-xs text-muted">
                          Dev OTP: <strong>{devCode}</strong>
                        </p>
                      )}
                    </>
                  )}
                </>
              ) : (
                <>
                  {mode === "register" && (
                    <>
                      <input className="field" placeholder={t(lang, "name")} value={name} onChange={(e) => setName(e.target.value)} required />
                      <input className="field font-khmer" placeholder={t(lang, "nameKh")} value={nameKh} onChange={(e) => setNameKh(e.target.value)} />
                      <input className="field" placeholder={t(lang, "phone")} value={phone} onChange={(e) => setPhone(e.target.value)} />
                    </>
                  )}
                  <input className="field" type="email" autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} required />
                  <input className="field" type="password" autoComplete={mode === "login" ? "current-password" : "new-password"} value={password} onChange={(e) => setPassword(e.target.value)} required minLength={6} />
                </>
              )}

              {error && <div className="auth-error" role="alert">{error}</div>}

              <button type="submit" className="btn-primary btn-auth w-full" disabled={loading}>
                {loading
                  ? pick(lang, "កំពុង…", "Loading…")
                  : method === "phone"
                    ? otpSent
                      ? pick(lang, "បញ្ជាក់ OTP", "Verify OTP")
                      : pick(lang, "ផ្ញើ OTP (Telegram)", "Send OTP via Telegram")
                    : mode === "login"
                      ? t(lang, "login")
                      : t(lang, "register")}
              </button>
            </form>
          </div>
        </div>
      </div>
    </GlassShell>
  );
}
