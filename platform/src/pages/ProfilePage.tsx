import { FormEvent, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { fetchMe, pick, t, updateProfile } from "@pithii/shared";
import type { User } from "@pithii/shared";
import { useLanguage } from "../context/LanguageContext";
import { AppNavbar } from "../components/Navbar";
import { GlassShell } from "../components/GlassShell";
import { PageHeader } from "../components/ui";
import { PhotoUploader } from "../components/PhotoUploader";

export function ProfilePage() {
  const { lang } = useLanguage();
  const [user, setUser] = useState<User | null>(null);
  const [name, setName] = useState("");
  const [nameKh, setNameKh] = useState("");
  const [phone, setPhone] = useState("");
  const [saving, setSaving] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    fetchMe()
      .then((u) => {
        setUser(u);
        setName(u.name);
        setNameKh(u.nameKh ?? "");
        setPhone(u.phone ?? "");
      })
      .catch(() => setError(pick(lang, "រកមិនឃើញគណនី", "Could not load profile")))
      .finally(() => setLoading(false));
  }, [lang]);

  async function onSave(e: FormEvent) {
    e.preventDefault();
    setSaving(true);
    setError("");
    try {
      const updated = await updateProfile({ name, nameKh: nameKh || undefined, phone: phone || undefined });
      setUser(updated);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Save failed");
    } finally {
      setSaving(false);
    }
  }

  async function onAvatar(url: string) {
    const updated = await updateProfile({ avatarUrl: url });
    setUser(updated);
  }

  if (loading) {
    return (
      <GlassShell>
        <AppNavbar />
        <main className="mx-auto max-w-md px-4 py-8"><div className="shimmer h-32" /></main>
      </GlassShell>
    );
  }

  if (!user) {
    return (
      <GlassShell>
        <AppNavbar />
        <main className="mx-auto max-w-md px-4 py-16 text-center">
          <p className="text-danger">{error || "Error"}</p>
          <Link to="/dashboard" className="btn-primary mt-4 inline-flex">{pick(lang, "ត្រឡប់", "Back")}</Link>
        </main>
      </GlassShell>
    );
  }

  return (
    <GlassShell>
      <AppNavbar />
      <main className="mx-auto max-w-md px-4 py-8">
        <PageHeader title="Profile" titleKh="គណនី" />
        <div className="glass-strong rounded-[28px] p-6 text-center">
          {user.avatarUrl ? (
            <img src={user.avatarUrl} alt="" className="mx-auto h-24 w-24 rounded-full object-cover" />
          ) : (
            <div className="icon-bubble mx-auto text-3xl">👤</div>
          )}
          <p className="mt-2 text-sm text-muted">{user.email}</p>
          <div className="mt-4">
            <PhotoUploader mode="auth" onUploaded={onAvatar} />
          </div>
        </div>

        <form className="glass-strong mt-6 space-y-4 rounded-[28px] p-6" onSubmit={onSave}>
          <input className="field" placeholder={t(lang, "name")} value={name} onChange={(e) => setName(e.target.value)} required />
          <input className="field font-khmer" placeholder={t(lang, "nameKh")} value={nameKh} onChange={(e) => setNameKh(e.target.value)} />
          <input className="field" placeholder={t(lang, "phone")} value={phone} onChange={(e) => setPhone(e.target.value)} />
          {error && <p className="text-sm text-danger">{error}</p>}
          <button type="submit" className="btn-primary w-full" disabled={saving}>
            {t(lang, "save")}
          </button>
        </form>
        <Link to="/dashboard" className="btn-ghost mt-4 block w-full py-3 text-center">
          {pick(lang, "ត្រឡប់", "Back")}
        </Link>
      </main>
    </GlassShell>
  );
}
