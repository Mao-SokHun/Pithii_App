import PDFDocument from "pdfkit";
import QRCode from "qrcode";
import {
  buildInviteVars,
  resolveInviteMessage,
} from "../../../packages/shared/src/data/inviteTemplates.js";
import type { InviteConfig } from "../../../packages/shared/src/types.js";

type EventForPdf = {
  name: string;
  nameKh?: string | null;
  date?: Date | null;
  timeStart?: string | null;
  location?: string | null;
  khmerDay?: string | null;
};

const TEMPLATE_COLORS: Record<string, { bg: string; accent: string }> = {
  gold: { bg: "#1a1205", accent: "#e8b84a" },
  lotus: { bg: "#1a0a14", accent: "#f4a0c0" },
  jade: { bg: "#051408", accent: "#6ee7a0" },
};

export async function generateInvitePdf(
  event: EventForPdf,
  inviteConfig: InviteConfig | null | undefined,
  inviteUrl: string,
): Promise<Buffer> {
  const templateId = inviteConfig?.templateId ?? "gold";
  const colors = TEMPLATE_COLORS[templateId] ?? TEMPLATE_COLORS.gold;
  const vars = buildInviteVars(
    {
      name: event.name,
      nameKh: event.nameKh,
      date: event.date?.toISOString() ?? null,
      timeStart: event.timeStart,
      location: event.location,
      khmerDay: event.khmerDay,
    },
    inviteConfig,
    inviteUrl,
  );
  const messageEn = resolveInviteMessage("en", inviteConfig, vars);
  const messageKh = resolveInviteMessage("kh", inviteConfig, vars);

  const qrDataUrl = await QRCode.toDataURL(inviteUrl, { width: 160, margin: 1 });
  const qrBase64 = qrDataUrl.replace(/^data:image\/png;base64,/, "");
  const qrBuffer = Buffer.from(qrBase64, "base64");

  return new Promise((resolve, reject) => {
    const doc = new PDFDocument({ size: "A5", margin: 40 });
    const chunks: Buffer[] = [];
    doc.on("data", (c) => chunks.push(c as Buffer));
    doc.on("end", () => resolve(Buffer.concat(chunks)));
    doc.on("error", reject);

    doc.rect(0, 0, doc.page.width, doc.page.height).fill(colors.bg);

    doc.fillColor(colors.accent).fontSize(10).text("PITHII INVITATION", { align: "center" });
    doc.moveDown(0.5);

    if (inviteConfig?.groomParents || inviteConfig?.brideParents) {
      if (inviteConfig.groomParents) {
        doc.fillColor("#dddddd").fontSize(10).text(inviteConfig.groomParents, { align: "center" });
      }
      if (inviteConfig.brideParents) {
        doc.text(inviteConfig.brideParents, { align: "center" });
      }
      doc.moveDown(0.5);
    } else if (inviteConfig?.hostNames) {
      if (inviteConfig.hostTitle) {
        doc.fillColor("#aaaaaa").fontSize(9).text(inviteConfig.hostTitle, { align: "center" });
      }
      doc.fillColor("#dddddd").fontSize(10).text(inviteConfig.hostNames, { align: "center" });
      doc.moveDown(0.5);
    }

    if (inviteConfig?.groomName || inviteConfig?.brideName) {
      doc.fillColor("#ffffff").fontSize(14).text(
        [inviteConfig.groomName, inviteConfig.brideName].filter(Boolean).join(" & "),
        { align: "center" },
      );
      doc.moveDown(0.3);
    }

    doc.fillColor("#ffffff").fontSize(18).text(event.nameKh || event.name, { align: "center" });
    if (event.nameKh && event.name !== event.nameKh) {
      doc.fontSize(11).fillColor("#cccccc").text(event.name, { align: "center" });
    }
    doc.moveDown(1);

    doc.fontSize(10).fillColor("#eeeeee").text(messageKh, { align: "center", lineGap: 4 });
    doc.moveDown(0.8);
    doc.fontSize(9).fillColor("#bbbbbb").text(messageEn, { align: "center", lineGap: 3 });
    doc.moveDown(1);

    if (event.date) {
      doc.fillColor(colors.accent).fontSize(10).text(
        `Date: ${event.date.toLocaleDateString("en-US")}${event.timeStart ? ` · ${event.timeStart}` : ""}`,
        { align: "center" },
      );
    }
    if (event.location) {
      doc.fillColor("#cccccc").fontSize(9).text(`Location: ${event.location}`, { align: "center" });
    }
    if (event.khmerDay) {
      doc.fillColor(colors.accent).fontSize(9).text(event.khmerDay, { align: "center" });
    }

    doc.moveDown(1.2);
    const qrX = (doc.page.width - 100) / 2;
    doc.image(qrBuffer, qrX, doc.y, { width: 100, height: 100 });
    doc.moveDown(6.5);

    doc.fillColor("#888888").fontSize(7).text(inviteUrl, { align: "center", link: inviteUrl });

    doc.end();
  });
}
