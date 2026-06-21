import { FormEvent, useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { getPublicGiftKhqr, pick, submitPublicGift, t } from "@pithii/shared";
import { useLanguage } from "../../context/LanguageContext";
import { GlassShell } from "../../components/GlassShell";
import { Navbar } from "../../components/Navbar";

export function PublicGiftsPage() {
  const { id } = useParams<{ id: string }>();
  const { lang } = useLanguage();
  const [senderName, setSenderName] = useState("");
  const [amount, setAmount] = useState("");
  const [message, setMessage] = useState("");
  const [qrImage, setQrImage] = useState("");
  const [done, setDone] = useState(false);
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!id || !amount || Number(amount) <= 0) {
      setQrImage("");
      return;
    }
    getPublicGiftKhqr(id, Number(amount))
      .then((d) => setQrImage(d.qrImage))
      .catch(() => setQrImage(""));
  }, [id, amount]);

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    if (!id) return;
    setError("");
    setSubmitting(true);
    try {
      await submitPublicGift(id, {
        senderName,
        amount: Number(amount),
        message,
        paymentMethod: "KHQR",
      });
      setDone(true);
    } catch (err) {
      setError(err instanceof Error ? err.message : t(lang, "authError"));
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <GlassShell className="flex min-h-dvh flex-col">
      <Navbar />
      <main className="flex flex-1 items-center justify-center px-4 py-12">
        <div className="glass-strong w-full max-w-md rounded-[28px] p-8">
          <h1 className="font-khmer hero-glow text-center text-3xl font-bold">
            🧧 {pick(lang, "អំណោយ", "Digital gift")}
          </h1>

          {done ? (
            <div className="mt-8 text-center">
              <p className="font-khmer text-xl text-accent">
                {pick(lang, "អរគុណចំពោះអំណោយ!", "Thank you for your gift!")}
              </p>
              <Link to="/" className="btn-ghost mt-6 inline-flex">{pick(lang, "ទំព័រដើម", "Home")}</Link>
            </div>
          ) : (
            <form className="mt-8 space-y-3" onSubmit={onSubmit}>
              <input className="field" placeholder={t(lang, "name")} value={senderName} onChange={(e) => setSenderName(e.target.value)} required />
              <input className="field" type="number" min="1" placeholder="$" value={amount} onChange={(e) => setAmount(e.target.value)} required />
              {qrImage && (
                <div className="text-center">
                  <p className="text-xs text-muted">{pick(lang, "Scan KHQR (ABA/Wing)", "Scan KHQR")}</p>
                  <img src={qrImage} alt="KHQR" className="mx-auto mt-2 h-44 w-44 rounded-xl bg-white p-2" />
                </div>
              )}
              <textarea className="field min-h-20 resize-none" placeholder={pick(lang, "សារ", "Message")} value={message} onChange={(e) => setMessage(e.target.value)} />
              {error && <p className="text-sm text-danger">{error}</p>}
              <button type="submit" className="btn-primary w-full py-3.5" disabled={submitting}>
                {submitting ? "…" : pick(lang, "បញ្ជាក់អំណោយ", "Confirm gift")}
              </button>
            </form>
          )}
        </div>
      </main>
    </GlassShell>
  );
}
