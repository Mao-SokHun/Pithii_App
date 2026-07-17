import { FormEvent, useEffect, useRef, useState } from "react";
import { useNavigate, useOutletContext } from "react-router-dom";
import { pick, publicCheckin } from "@pithii/shared";
import { useLanguage } from "../../context/LanguageContext";
import type { EventOutletContext } from "../../components/EventLayout";
import { PageHeader } from "../../components/ui";

export function CheckinScannerPage() {
  const { lang } = useLanguage();
  const { event } = useOutletContext<EventOutletContext>();
  const navigate = useNavigate();
  const videoRef = useRef<HTMLVideoElement>(null);
  const [token, setToken] = useState("");
  const [scanning, setScanning] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const streamRef = useRef<MediaStream | null>(null);

  useEffect(() => {
    return () => {
      streamRef.current?.getTracks().forEach((t) => t.stop());
    };
  }, []);

  async function startCamera() {
    setError("");
    setMessage("");
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: "environment" },
      });
      streamRef.current = stream;
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        await videoRef.current.play();
      }
      setScanning(true);
    } catch {
      setError(pick(lang, "មិនអាចបើកកាមេរ៉ា — បញ្ចូល token ដោយដៃ", "Cannot open camera — enter token manually"));
    }
  }

  function stopCamera() {
    streamRef.current?.getTracks().forEach((t) => t.stop());
    streamRef.current = null;
    setScanning(false);
  }

  function extractToken(input: string): string {
    const trimmed = input.trim();
    if (trimmed.includes("/checkin/")) return trimmed.split("/checkin/").pop()!.split("?")[0];
    return trimmed;
  }

  async function doCheckin(raw: string) {
    setError("");
    try {
      await publicCheckin(extractToken(raw));
      setMessage(pick(lang, "✓ Check-in ជោគជ័យ", "✓ Check-in successful"));
      setToken("");
    } catch (e) {
      setError(e instanceof Error ? e.message : pick(lang, "Check-in មិនបាន", "Check-in failed"));
    }
  }

  async function onManual(e: FormEvent) {
    e.preventDefault();
    if (!token.trim()) return;
    await doCheckin(token);
  }

  return (
    <div>
      <PageHeader title="Check-in scanner" titleKh="ស្កេន Check-in" />

      <div className="glass-strong rounded-[22px] p-5">
        <p className="mb-4 text-sm text-muted">
          {pick(lang, "ស្កេន QR ភ្ញៀវ ឬបញ្ចូល token check-in", "Scan guest QR or paste check-in token")}
        </p>

        {!scanning ? (
          <button type="button" className="btn-primary w-full" onClick={startCamera}>
            📷 {pick(lang, "បើកកាមេរ៉ា", "Open camera")}
          </button>
        ) : (
          <>
            <video ref={videoRef} className="aspect-video w-full rounded-2xl bg-black object-cover" muted playsInline />
            <p className="mt-2 text-center text-xs text-muted">
              {pick(lang, "មើល QR ហើយបញ្ចូល token ខាងក្រោម", "Point at QR, then paste token below")}
            </p>
            <button type="button" className="btn-ghost mt-3 w-full" onClick={stopCamera}>
              {pick(lang, "បិទកាមេរ៉ា", "Stop camera")}
            </button>
          </>
        )}

        <form className="mt-4 space-y-3" onSubmit={onManual}>
          <input
            className="field font-mono text-sm"
            placeholder={pick(lang, "QR token ឬ URL", "QR token or check-in URL")}
            value={token}
            onChange={(e) => setToken(e.target.value)}
            autoComplete="off"
          />
          <button type="submit" className="btn-primary w-full">
            {pick(lang, "Check-in", "Check in")}
          </button>
        </form>

        {message && <p className="mt-4 text-center text-sm text-accent">{message}</p>}
        {error && <p className="mt-4 text-center text-sm text-danger">{error}</p>}
      </div>

      <button type="button" className="btn-ghost mt-4 w-full" onClick={() => navigate(`/events/${event.id}/guests`)}>
        {pick(lang, "← ត្រឡប់ទៅភ្ញៀវ", "← Back to guests")}
      </button>
    </div>
  );
}
