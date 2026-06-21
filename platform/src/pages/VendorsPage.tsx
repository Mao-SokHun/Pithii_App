import { useEffect, useMemo, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { getToken, listVendors, pick, VENDOR_CATEGORIES, VENDOR_CATEGORY_LABELS, type Vendor, type VendorCategory } from "@pithii/shared";
import { useLanguage } from "../context/LanguageContext";
import { AppNavbar, Navbar } from "../components/Navbar";
import { GlassShell } from "../components/GlassShell";
import { EmptyState, PageHeader, formatMoney } from "../components/ui";

export function VendorsPage() {
  const { lang } = useLanguage();
  const [searchParams, setSearchParams] = useSearchParams();
  const categoryParam = searchParams.get("category") as VendorCategory | null;
  const [vendors, setVendors] = useState<Vendor[]>([]);
  const [loading, setLoading] = useState(true);
  const Nav = getToken() ? AppNavbar : Navbar;

  useEffect(() => {
    setLoading(true);
    listVendors(categoryParam ? { category: categoryParam } : undefined)
      .then(setVendors)
      .finally(() => setLoading(false));
  }, [categoryParam]);

  const filtered = useMemo(() => {
    if (!categoryParam) return vendors;
    return vendors.filter((v) => v.category === categoryParam);
  }, [vendors, categoryParam]);

  function setCategory(cat: VendorCategory | null) {
    if (cat) setSearchParams({ category: cat });
    else setSearchParams({});
  }

  return (
    <GlassShell>
      <Nav />
      <main className="mx-auto max-w-6xl px-4 py-8">
        <PageHeader
          title="Vendors"
          titleKh="Vendor Marketplace"
          subtitle={pick(lang, "រក vendor សម្រាប់ពិធី", "Find vendors for your event")}
          action={
            getToken() ? (
              <Link to="/vendors/register" className="btn-primary">
                + {pick(lang, "ចុះឈ្មោះ", "Register")}
              </Link>
            ) : (
              <Link to="/auth" className="btn-primary">
                {pick(lang, "ចូលដើម្បីចុះឈ្មោះ", "Login to register")}
              </Link>
            )
          }
        />

        <div className="mb-6 flex flex-wrap gap-2">
          <button
            type="button"
            className={`btn-ghost text-xs ${!categoryParam ? "!border-accent !bg-white/12" : ""}`}
            onClick={() => setCategory(null)}
          >
            {pick(lang, "ទាំងអស់", "All")}
          </button>
          {VENDOR_CATEGORIES.map((cat) => (
            <button
              key={cat}
              type="button"
              className={`btn-ghost text-xs ${categoryParam === cat ? "!border-accent !bg-white/12" : ""}`}
              onClick={() => setCategory(cat)}
            >
              {pick(lang, VENDOR_CATEGORY_LABELS[cat].km, VENDOR_CATEGORY_LABELS[cat].en)}
            </button>
          ))}
        </div>

        {categoryParam && (
          <p className="mb-4 text-sm text-muted">
            {pick(lang, "កំពុង filter", "Filtering")}: {pick(lang, VENDOR_CATEGORY_LABELS[categoryParam].km, VENDOR_CATEGORY_LABELS[categoryParam].en)}
          </p>
        )}

        {loading && <div className="shimmer h-32" />}
        {!loading && filtered.length === 0 && (
          <EmptyState icon="🏪" message={pick(lang, "មិនទាន់មាន vendor", "No vendors listed yet")} />
        )}

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((v) => (
            <Link key={v.id} to={`/vendors/${v.id}`} className="card block p-5">
              <div className="flex items-start justify-between">
                <h2 className="font-khmer text-lg font-bold">{v.businessNameKh || v.businessName}</h2>
                {v.featured && <span className="badge">★</span>}
              </div>
              <p className="mt-1 text-sm text-muted">
                {pick(lang, VENDOR_CATEGORY_LABELS[v.category]?.km ?? v.category, VENDOR_CATEGORY_LABELS[v.category]?.en ?? v.category)}
                {" · "}{v.province}
              </p>
              {v.priceFrom != null && (
                <p className="mt-2 text-sm text-accent">
                  {formatMoney(v.priceFrom)}+
                </p>
              )}
              {v.rating != null && (
                <p className="mt-1 text-xs text-muted">★ {v.rating.toFixed(1)}</p>
              )}
            </Link>
          ))}
        </div>
      </main>
    </GlassShell>
  );
}
