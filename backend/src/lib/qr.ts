import QRCode from "qrcode";

export async function qrDataUrl(text: string): Promise<string> {
  return QRCode.toDataURL(text, {
    width: 280,
    margin: 2,
    color: { dark: "#1a1208", light: "#ffffff" },
  });
}

export function checkinUrl(token: string): string {
  const base = process.env.PLATFORM_URL ?? "http://localhost:5173";
  return `${base}/checkin/${token}`;
}
