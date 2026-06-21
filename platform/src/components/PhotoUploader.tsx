import { useRef, useState } from "react";
import { pick, uploadImage, uploadPublicPhoto } from "@pithii/shared";
import { useLanguage } from "../context/LanguageContext";

type Props = {
  mode: "auth" | "public";
  eventId?: string;
  onUploaded: (url: string) => void;
  uploaderName?: string;
};

export function PhotoUploader({ mode, eventId, onUploaded, uploaderName }: Props) {
  const { lang } = useLanguage();
  const inputRef = useRef<HTMLInputElement>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function onFile(file: File) {
    setLoading(true);
    setError("");
    try {
      if (mode === "public" && eventId) {
        const photo = await uploadPublicPhoto(eventId, file, uploaderName);
        onUploaded(photo.storageUrl);
      } else {
        const url = await uploadImage(file);
        onUploaded(url);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Upload failed");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div>
      <input
        ref={inputRef}
        type="file"
        accept="image/*"
        className="hidden"
        onChange={(e) => {
          const file = e.target.files?.[0];
          if (file) onFile(file);
          e.target.value = "";
        }}
      />
      <button
        type="button"
        className="btn-primary w-full"
        disabled={loading}
        onClick={() => inputRef.current?.click()}
      >
        {loading
          ? pick(lang, "កំពុងបង្ហោះ…", "Uploading…")
          : pick(lang, "📷 ជ្រើសរូប", "📷 Choose photo")}
      </button>
      {error && <p className="mt-2 text-sm text-danger">{error}</p>}
    </div>
  );
}
