import { FormEvent, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { pick, registerVendor, t } from "@pithii/shared";
import { useLanguage } from "../context/LanguageContext";
import { AppNavbar } from "../components/Navbar";
import { GlassShell } from "../components/GlassShell";

const CATEGORIES = [
  "CATERING", "MUSIC", "FLOWERS", "PHOTOGRAPHY", "VENUE",
  "DRESS", "TRANSPORT", "DECORATION", "MAKEUP", "MC", "OTHER",
];

export function VendorRegisterPage() {
  const { lang } = useLanguage();
  const navigate = useNavigate();
  const [businessName, setBusinessName] = useState("");
  const [businessNameKh, setBusinessNameKh] = useState("");
  const [category, setCategory] = useState("CATERING");
  const [province, setProvince] = useState("");
  const [phone, setPhone] = useState("");
  const [description, setDescription] = useState("");
  const [priceFrom, setPriceFrom] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError("");
    try {
      const vendor = await registerVendor({
        businessName,
        businessNameKh: businessNameKh || undefined,
        category,
        province,
        phone,
        description: description || undefined,
        priceFrom: priceFrom ? Number(priceFrom) : undefined,
      });
      navigate(`/vendors/${vendor.id}`);
    } catch (err) {
      setError(err instanceof Error ? err.message : t(lang, "authError"));
    } finally {
      setLoading(false);
    }
  }

  return (
    <GlassShell>
      <AppNavbar />
      <main className="mx-auto max-w-xl px-4 py-8">
        <Link to="/vendors" className="text-sm text-muted hover:text-white">
          ← {pick(lang, "Vendor", "Vendors")}
        </Link>
        <h1 className="font-khmer mt-4 text-3xl font-bold">
          {pick(lang, "ចុះឈ្មោះ Vendor", "Register as vendor")}
        </h1>

        <form className="glass-strong mt-8 space-y-4 rounded-[28px] p-6" onSubmit={onSubmit}>
          <input className="field" placeholder={pick(lang, "ឈ្មោះអាជីវកម្ម", "Business name")} value={businessName} onChange={(e) => setBusinessName(e.target.value)} required />
          <input className="field font-khmer" placeholder={pick(lang, "ឈ្មោះ (ខ្មែរ)", "Name (Khmer)")} value={businessNameKh} onChange={(e) => setBusinessNameKh(e.target.value)} />
          <select className="field" value={category} onChange={(e) => setCategory(e.target.value)}>
            {CATEGORIES.map((c) => (
              <option key={c} value={c}>{c}</option>
            ))}
          </select>
          <input className="field" placeholder={pick(lang, "ខេត្ត", "Province")} value={province} onChange={(e) => setProvince(e.target.value)} required />
          <input className="field" placeholder={t(lang, "phone")} value={phone} onChange={(e) => setPhone(e.target.value)} required />
          <input className="field" type="number" placeholder={pick(lang, "តម្លៃចាប់ផ្តើម ($)", "Starting price ($)")} value={priceFrom} onChange={(e) => setPriceFrom(e.target.value)} />
          <textarea className="field min-h-[100px]" placeholder={pick(lang, "ពិពណ៌នា", "Description")} value={description} onChange={(e) => setDescription(e.target.value)} />
          {error && <p className="text-sm text-danger">{error}</p>}
          <button type="submit" className="btn-primary w-full py-3.5" disabled={loading}>
            {t(lang, "save")}
          </button>
        </form>
      </main>
    </GlassShell>
  );
}
