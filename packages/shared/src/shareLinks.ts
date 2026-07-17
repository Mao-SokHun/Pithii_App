export type ShareChannel = "whatsapp" | "telegram" | "facebook" | "copy";

export function buildShareMessage(title: string, url: string, lang: "kh" | "en" = "kh"): string {
  if (lang === "kh") {
    return `🎊 ${title}\n\nចុចតំណខាងក្រោមដើម្បីមើលសំបុត្រ / RSVP:\n${url}`;
  }
  return `🎊 ${title}\n\nOpen your invitation & RSVP:\n${url}`;
}

export function shareUrl(channel: ShareChannel, url: string, text: string): string {
  const encodedUrl = encodeURIComponent(url);
  const encodedText = encodeURIComponent(text);
  switch (channel) {
    case "whatsapp":
      return `https://wa.me/?text=${encodedText}`;
    case "telegram":
      return `https://t.me/share/url?url=${encodedUrl}&text=${encodedText}`;
    case "facebook":
      return `https://www.facebook.com/sharer/sharer.php?u=${encodedUrl}`;
    default:
      return url;
  }
}

export function openShare(channel: ShareChannel, url: string, title: string, lang: "kh" | "en" = "kh") {
  const text = buildShareMessage(title, url, lang);
  if (channel === "copy") return;
  const href = shareUrl(channel, url, text);
  window.open(href, "_blank", "noopener,noreferrer");
}
