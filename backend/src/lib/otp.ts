type OtpEntry = { code: string; expiresAt: number };

const store = new Map<string, OtpEntry>();

function normalizePhone(phone: string): string {
  const digits = phone.replace(/\D/g, "");
  if (digits.startsWith("855")) return digits;
  if (digits.startsWith("0")) return `855${digits.slice(1)}`;
  return `855${digits}`;
}

export function normalizeCambodiaPhone(phone: string): string {
  return normalizePhone(phone);
}

export function createOtp(phone: string): { code: string; normalized: string } {
  const normalized = normalizePhone(phone);
  const code = String(Math.floor(100000 + Math.random() * 900000));
  store.set(normalized, { code, expiresAt: Date.now() + 5 * 60 * 1000 });
  return { code, normalized };
}

export function verifyOtp(phone: string, code: string): boolean {
  const normalized = normalizePhone(phone);
  const entry = store.get(normalized);
  if (!entry) return false;
  if (Date.now() > entry.expiresAt) {
    store.delete(normalized);
    return false;
  }
  if (entry.code !== code) return false;
  store.delete(normalized);
  return true;
}

export function phoneToEmail(normalized: string): string {
  return `${normalized}@phone.pithii.app`;
}
