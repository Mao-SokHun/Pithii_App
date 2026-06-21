import { createRequire } from "node:module";
import QRCode from "qrcode";

const require = createRequire(import.meta.url);
const { BakongKHQR, khqrData, IndividualInfo } = require("bakong-khqr");

export type KhqrInput = {
  account: string;
  merchantName: string;
  merchantCity?: string;
  currency?: "USD" | "KHR";
  amount?: number;
  purpose?: string;
};

export function generateKhqrString(input: KhqrInput): string {
  const currency =
    input.currency === "USD" ? khqrData.currency.usd : khqrData.currency.khr;
  const optional: Record<string, unknown> = { currency };
  if (input.amount && input.amount > 0) {
    optional.amount = input.currency === "USD" ? input.amount : Math.round(input.amount);
    optional.expirationTimestamp = Date.now() + 24 * 60 * 60 * 1000;
  }
  if (input.purpose) optional.purposeOfTransaction = input.purpose.slice(0, 25);

  const info = new IndividualInfo(
    input.account,
    input.merchantName.slice(0, 25),
    (input.merchantCity ?? "Phnom Penh").slice(0, 15),
    optional,
  );
  const khqr = new BakongKHQR();
  const result = khqr.generateIndividual(info);
  if (result?.status?.code) {
    throw new Error(result.status.message ?? "KHQR generation failed");
  }
  return result.data?.qr ?? result.qr;
}

export async function generateKhqrDataUrl(input: KhqrInput): Promise<{ qrString: string; qrImage: string }> {
  const qrString = generateKhqrString(input);
  const qrImage = await QRCode.toDataURL(qrString, { width: 280, margin: 2 });
  return { qrString, qrImage };
}
