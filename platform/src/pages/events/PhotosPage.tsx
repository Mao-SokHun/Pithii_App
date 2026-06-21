import { useCallback, useEffect, useState } from "react";
import { useOutletContext } from "react-router-dom";
import { approvePhoto, createPhoto, deletePhoto, listPhotos, pick, type Photo } from "@pithii/shared";
import { useLanguage } from "../../context/LanguageContext";
import type { EventOutletContext } from "../../components/EventLayout";
import { EmptyState, PageHeader } from "../../components/ui";
import { PhotoUploader } from "../../components/PhotoUploader";
import { useEventSocket } from "../../hooks/useEventSocket";

export function PhotosPage() {
  const { lang } = useLanguage();
  const { event } = useOutletContext<EventOutletContext>();
  const [photos, setPhotos] = useState<Photo[]>([]);

  function load() {
    listPhotos(event.id).then(setPhotos);
  }

  useEffect(() => { load(); }, [event.id]);

  const onNewPhoto = useCallback((payload: unknown) => {
    const photo = payload as Photo;
    setPhotos((prev) => [photo, ...prev.filter((p) => p.id !== photo.id)]);
  }, []);

  useEventSocket(event.id, { onNewPhoto });

  async function onUploaded(url: string) {
    await createPhoto(event.id, { storageUrl: url, approved: true });
    load();
  }

  const pendingCount = photos.filter((p) => !p.approved).length;

  return (
    <div>
      <PageHeader
        title="Photos"
        titleKh="រូបថត Live"
        subtitle={
          pendingCount > 0
            ? pick(lang, `${pendingCount} រូបរង់ចាំ approve`, `${pendingCount} pending approval`)
            : pick(lang, "ភ្ញៀវ upload តាម public link", "Guests upload via public link")
        }
        action={
          <div className="w-40">
            <PhotoUploader mode="auth" onUploaded={onUploaded} />
          </div>
        }
      />

      {photos.length === 0 ? (
        <EmptyState icon="📸" message={pick(lang, "មិនទាន់មានរូប", "No photos yet")} />
      ) : (
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {photos.map((photo) => (
            <div
              key={photo.id}
              className={`card card-static overflow-hidden ${!photo.approved ? "ring-2 ring-amber-400/40" : ""}`}
            >
              <div className="relative">
                <img src={photo.storageUrl} alt="" className="aspect-square w-full object-cover" />
                {!photo.approved && (
                  <span className="absolute left-2 top-2 badge bg-amber-500/80 text-xs">
                    {pick(lang, "រង់ចាំ", "Pending")}
                  </span>
                )}
              </div>
              <div className="flex flex-wrap items-center justify-between gap-2 p-3">
                <p className="text-xs text-muted">{photo.uploaderName ?? "Guest"}</p>
                <div className="flex gap-1">
                  {!photo.approved && (
                    <button
                      type="button"
                      className="btn-primary text-xs"
                      onClick={async () => { await approvePhoto(event.id, photo.id); load(); }}
                    >
                      {pick(lang, "Approve", "Approve")}
                    </button>
                  )}
                  <button
                    type="button"
                    className="btn-ghost text-xs"
                    onClick={async () => { await deletePhoto(event.id, photo.id); load(); }}
                  >
                    {pick(lang, "លុប", "Delete")}
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
