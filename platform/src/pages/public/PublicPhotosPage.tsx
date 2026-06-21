import { useCallback, useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { getPublicPhotos, pick, type Photo } from "@pithii/shared";
import { useLanguage } from "../../context/LanguageContext";
import { GlassShell } from "../../components/GlassShell";
import { PhotoUploader } from "../../components/PhotoUploader";
import { useEventSocket } from "../../hooks/useEventSocket";

export function PublicPhotosPage() {
  const { id } = useParams<{ id: string }>();
  const { lang } = useLanguage();
  const [eventName, setEventName] = useState("");
  const [photos, setPhotos] = useState<Photo[]>([]);
  const [uploaderName, setUploaderName] = useState("");

  function load() {
    if (!id) return;
    getPublicPhotos(id).then((d) => {
      setEventName(d.event.nameKh || d.event.name);
      setPhotos(d.photos);
    });
  }

  useEffect(() => { load(); }, [id]);

  const onNewPhoto = useCallback((payload: unknown) => {
    const photo = payload as Photo;
    setPhotos((prev) => [photo, ...prev.filter((p) => p.id !== photo.id)]);
  }, []);

  useEventSocket(id, { onNewPhoto });

  return (
    <GlassShell>
      <main className="mx-auto max-w-4xl px-4 py-10">
        <h1 className="font-khmer hero-glow text-center text-3xl font-bold">{eventName}</h1>
        <p className="mt-2 text-center text-muted">📸 {pick(lang, "រូបថត Live", "Live photo wall")}</p>

        <div className="glass-strong mx-auto mt-8 max-w-md space-y-3 rounded-[22px] p-5">
          <input
            className="field"
            placeholder={pick(lang, "ឈ្មោះអ្នក", "Your name")}
            value={uploaderName}
            onChange={(e) => setUploaderName(e.target.value)}
          />
          {id && (
            <PhotoUploader
              mode="public"
              eventId={id}
              uploaderName={uploaderName || "Guest"}
              onUploaded={() => load()}
            />
          )}
        </div>

        <div className="mt-8 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {photos.map((p) => (
            <img key={p.id} src={p.storageUrl} alt="" className="card aspect-square w-full object-cover" />
          ))}
        </div>
      </main>
    </GlassShell>
  );
}
