import { openShare, pick, t, type ShareChannel } from "@pithii/shared";
import { useLanguage } from "../context/LanguageContext";
import { copyText } from "./ui";

type Props = {
  url: string;
  title: string;
  compact?: boolean;
};

const CHANNELS: { key: ShareChannel; icon: string; kh: string; en: string }[] = [
  { key: "whatsapp", icon: "💬", kh: "WA", en: "WA" },
  { key: "telegram", icon: "✈️", kh: "TG", en: "TG" },
  { key: "facebook", icon: "📘", kh: "FB", en: "FB" },
];

export function ShareButtons({ url, title }: Props) {
  const { lang } = useLanguage();

  if (!url) return null;

  return (
    <div className="share-row mb-4 flex gap-2 overflow-x-auto pb-1">
      {CHANNELS.map((ch) => (
        <button
          key={ch.key}
          type="button"
          className="share-chip shrink-0"
          onClick={() => openShare(ch.key, url, title, lang)}
        >
          {ch.icon} {pick(lang, ch.kh, ch.en)}
        </button>
      ))}
      <button type="button" className="share-chip shrink-0" onClick={() => copyText(url)}>
        📋 {t(lang, "copy")}
      </button>
    </div>
  );
}
