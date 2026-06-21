import { FormEvent, useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { getToken, getVendor, pick, submitVendorReview } from "@pithii/shared";
import type { Vendor } from "@pithii/shared";
import { useLanguage } from "../context/LanguageContext";
import { AppNavbar, Navbar } from "../components/Navbar";
import { GlassShell } from "../components/GlassShell";
import { PageHeader, formatMoney } from "../components/ui";

type VendorDetail = Vendor & {
  reviews?: Array<{ id: string; userName: string; rating: number; comment?: string; createdAt: string }>;
};

export function VendorDetailPage() {
  const { id } = useParams<{ id: string }>();
  const { lang } = useLanguage();
  const [vendor, setVendor] = useState<VendorDetail | null>(null);
  const [userName, setUserName] = useState("");
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const Nav = getToken() ? AppNavbar : Navbar;

  useEffect(() => {
    if (!id) return;
    setLoading(true);
    getVendor(id)
      .then(setVendor)
      .catch(() => { setVendor(null); setError("Vendor not found"); })
      .finally(() => setLoading(false));
  }, [id]);

  async function onReview(e: FormEvent) {
    e.preventDefault();
    if (!id) return;
    setSubmitting(true);
    try {
      await submitVendorReview(id, { userName, rating, comment: comment || undefined });
      setComment("");
      getVendor(id).then(setVendor);
    } finally {
      setSubmitting(false);
    }
  }

  if (loading) {
    return (
      <GlassShell>
        <Nav />
        <main className="mx-auto max-w-3xl px-4 py-8"><div className="shimmer h-32" /></main>
      </GlassShell>
    );
  }

  if (!vendor) {
    return (
      <GlassShell>
        <Nav />
        <main className="mx-auto max-w-3xl px-4 py-16 text-center">
          <p className="text-danger">{error || "Not found"}</p>
          <Link to="/vendors" className="btn-primary mt-4 inline-flex">← Vendors</Link>
        </main>
      </GlassShell>
    );
  }

  return (
    <GlassShell>
      <Nav />
      <main className="mx-auto max-w-3xl px-4 py-8">
        <Link to="/vendors" className="text-sm text-muted hover:text-white">
          ← {pick(lang, "Vendor", "Vendors")}
        </Link>
        <PageHeader
          title={vendor.businessName}
          titleKh={vendor.businessNameKh ?? undefined}
          subtitle={`${vendor.category} · ${vendor.province}`}
        />

        <div className="glass-strong rounded-[28px] p-6">
          {vendor.description && <p className="text-muted">{vendor.description}</p>}
          <div className="mt-4 flex flex-wrap gap-4 text-sm">
            {vendor.phone && <span>📞 {vendor.phone}</span>}
            {vendor.priceFrom != null && <span className="text-accent">{formatMoney(vendor.priceFrom)}+</span>}
            {vendor.rating != null && <span>★ {vendor.rating.toFixed(1)}</span>}
          </div>
          {vendor.facebookUrl && (
            <a href={vendor.facebookUrl} target="_blank" rel="noreferrer" className="btn-ghost mt-4 inline-flex">
              Facebook
            </a>
          )}
        </div>

        <div className="glass-strong mt-6 rounded-[28px] p-6">
          <h3 className="font-khmer font-bold">{pick(lang, "មតិយោបល់", "Reviews")}</h3>
          <div className="mt-4 space-y-3">
            {(vendor.reviews ?? []).map((r) => (
              <div key={r.id} className="card card-static p-4">
                <p className="font-semibold">{r.userName} · {"★".repeat(r.rating)}</p>
                {r.comment && <p className="mt-1 text-sm text-muted">{r.comment}</p>}
              </div>
            ))}
            {(vendor.reviews ?? []).length === 0 && (
              <p className="text-sm text-muted">{pick(lang, "មិនទាន់មាន review", "No reviews yet")}</p>
            )}
          </div>

          <form className="mt-6 space-y-3 border-t border-white/10 pt-6" onSubmit={onReview}>
            <input className="field" placeholder={pick(lang, "ឈ្មោះ", "Your name")} value={userName} onChange={(e) => setUserName(e.target.value)} required />
            <select className="field" value={rating} onChange={(e) => setRating(Number(e.target.value))}>
              {[5, 4, 3, 2, 1].map((n) => (
                <option key={n} value={n}>{"★".repeat(n)}</option>
              ))}
            </select>
            <textarea className="field min-h-[80px]" placeholder={pick(lang, "មតិ", "Comment")} value={comment} onChange={(e) => setComment(e.target.value)} />
            <button type="submit" className="btn-primary w-full" disabled={submitting}>
              {pick(lang, "ផ្ញើ review", "Submit review")}
            </button>
          </form>
        </div>
      </main>
    </GlassShell>
  );
}
