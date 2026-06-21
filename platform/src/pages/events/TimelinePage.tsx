import { FormEvent, useCallback, useEffect, useState } from "react";
import { useOutletContext } from "react-router-dom";
import {
  activateTimelineItem,
  createTimelineItem,
  deleteTimelineItem,
  listTimeline,
  pick,
  t,
  updateTimelineItem,
  type TimelineItem,
} from "@pithii/shared";
import { useLanguage } from "../../context/LanguageContext";
import type { EventOutletContext } from "../../components/EventLayout";
import { EmptyState, PageHeader } from "../../components/ui";
import { useEventSocket } from "../../hooks/useEventSocket";

export function TimelinePage() {
  const { lang } = useLanguage();
  const { event } = useOutletContext<EventOutletContext>();
  const [items, setItems] = useState<TimelineItem[]>([]);
  const [title, setTitle] = useState("");
  const [startTime, setStartTime] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState<TimelineItem | null>(null);
  const [editTitle, setEditTitle] = useState("");
  const [editStartTime, setEditStartTime] = useState("");

  const load = useCallback(() => {
    listTimeline(event.id).then(setItems);
  }, [event.id]);

  useEffect(() => { load(); }, [load]);

  useEventSocket(event.id, {
    onTimelineUpdate: () => load(),
  });

  async function onAdd(e: FormEvent) {
    e.preventDefault();
    await createTimelineItem(event.id, { title, startTime: startTime || undefined });
    setTitle("");
    setStartTime("");
    setShowForm(false);
    load();
  }

  function openEdit(item: TimelineItem) {
    setEditing(item);
    setEditTitle(item.title);
    setEditStartTime(item.startTime ?? "");
  }

  async function onSaveEdit(e: FormEvent) {
    e.preventDefault();
    if (!editing) return;
    await updateTimelineItem(event.id, editing.id, {
      title: editTitle,
      startTime: editStartTime || undefined,
    });
    setEditing(null);
    load();
  }

  return (
    <div>
      <PageHeader
        title="Timeline"
        titleKh="Timeline Live"
        action={
          <button type="button" className="btn-primary" onClick={() => setShowForm(!showForm)}>
            + {t(lang, "add")}
          </button>
        }
      />

      {showForm && (
        <form className="glass-strong mb-6 space-y-3 rounded-[22px] p-5" onSubmit={onAdd}>
          <input className="field font-khmer" placeholder={pick(lang, "ឈ្មោះពិធី", "Program item")} value={title} onChange={(e) => setTitle(e.target.value)} required />
          <input className="field" type="time" value={startTime} onChange={(e) => setStartTime(e.target.value)} />
          <button type="submit" className="btn-primary w-full">{t(lang, "save")}</button>
        </form>
      )}

      {editing && (
        <form className="glass-strong mb-6 space-y-3 rounded-[22px] p-5 ring-1 ring-accent/30" onSubmit={onSaveEdit}>
          <p className="text-sm font-medium">{pick(lang, "កែ agenda", "Edit item")}</p>
          <input className="field font-khmer" value={editTitle} onChange={(e) => setEditTitle(e.target.value)} required />
          <input className="field" type="time" value={editStartTime} onChange={(e) => setEditStartTime(e.target.value)} />
          <div className="flex gap-2">
            <button type="submit" className="btn-primary flex-1">{t(lang, "save")}</button>
            <button type="button" className="btn-ghost flex-1" onClick={() => setEditing(null)}>{t(lang, "cancel")}</button>
          </div>
        </form>
      )}

      {items.length === 0 ? (
        <EmptyState icon="⏱" message={pick(lang, "បន្ថែម agenda", "Add program items")} />
      ) : (
        <div className="space-y-2">
          {items.map((item, i) => (
            <div
              key={item.id}
              className={`card card-static flex items-center justify-between p-4 ${item.isCurrent ? "ring-2 ring-[#e8b84a]/50" : ""}`}
            >
              <div className="flex items-center gap-3">
                <span className="badge-muted badge">{i + 1}</span>
                <div>
                  <p className="font-khmer font-semibold">{item.titleKh || item.title}</p>
                  {item.startTime && <p className="text-xs text-muted">{item.startTime}</p>}
                </div>
              </div>
              <div className="flex flex-wrap gap-2">
                <button type="button" className="btn-ghost text-xs" onClick={() => openEdit(item)}>
                  {pick(lang, "កែ", "Edit")}
                </button>
                <button
                  type="button"
                  className="btn-ghost text-xs"
                  onClick={async () => {
                    await activateTimelineItem(event.id, item.id);
                    load();
                  }}
                >
                  {t(lang, "live")}
                </button>
                <button
                  type="button"
                  className="btn-ghost text-xs text-danger"
                  onClick={async () => {
                    await deleteTimelineItem(event.id, item.id);
                    load();
                  }}
                >
                  {t(lang, "delete")}
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
