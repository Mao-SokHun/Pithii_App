import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { getCheckinPreview, pick, publicCheckin } from "@pithii/shared";
import { useLanguage } from "../../context/LanguageContext";
import { GlassShell } from "../../components/GlassShell";

export function PublicCheckinPage() {
  const { token } = useParams<{ token: string }>();
  const { lang } = useLanguage();
  const [preview, setPreview] = useState<Awaited<ReturnType<typeof getCheckinPreview>> | null>(null);
  const [done, setDone] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!token) return;
    getCheckinPreview(token)
      .then(setPreview)
      .catch((e) => setError(e instanceof Error ? e.message : "Invalid link"))
      .finally(() => setLoading(false));
  }, [token]);

  async function onCheckin() {
    if (!token) return;
    setLoading(true);
    try {
      await publicCheckin(token);
      setDone(true);
      setPreview((p) =>
        p ? { ...p, guest: { ...p.guest, checkedIn: true } } : p,
      );
    } catch (e) {
      setError(e instanceof Error ? e.message : "Check-in failed");
    } finally {
      setLoading(false);
    }
  }

  return (
    <GlassShell>
      <main className="mx-auto flex min-h-[70vh] max-w-md flex-col items-center justify-center px-4 py-12">
        {loading && !preview && !error && <div className="shimmer h-32 w-full rounded-[28px]" />}

        {error && (
          <div className="glass-strong w-full rounded-[28px] p-8 text-center">
            <p className="text-4xl">❌</p>
            <p className="mt-4 text-danger">{error}</p>
          </div>
        )}

        {preview && (
          <div className="glass-strong w-full rounded-[28px] p-8 text-center">
            <p className="text-sm text-muted">{preview.event.nameKh || preview.event.name}</p>
            <h1 className="font-khmer mt-2 text-2xl font-bold">
              {preview.guest.nameKh || preview.guest.name}
            </h1>
            {preview.event.date && (
              <p className="mt-2 text-sm text-accent">
                📅 {new Date(preview.event.date).toLocaleDateString(lang === "kh" ? "km-KH" : "en-US")}
              </p>
            )}

            {preview.guest.checkedIn || done ? (
              <div className="mt-8">
                <p className="text-5xl">✅</p>
                <p className="font-khmer mt-4 text-lg text-accent">
                  {pick(lang, "អ្នកបាន check-in រួច!", "You're checked in!")}
                </p>
              </div>
            ) : (
              <button
                type="button"
                className="btn-primary mt-8 w-full py-4 text-lg"
                disabled={loading}
                onClick={onCheckin}
              >
                {pick(lang, "Check-in ឥឡូវ", "Check in now")}
              </button>
            )}
          </div>
        )}
      </main>
    </GlassShell>
  );
}
