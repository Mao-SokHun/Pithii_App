import { FormEvent, useEffect, useState } from "react";
import { Link, useOutletContext } from "react-router-dom";
import {
  createTask,
  cycleTaskStatus,
  deleteTask,
  listTasks,
  pick,
  reorderTasks,
  t,
  updateTask,
  VENDOR_CATEGORY_LABELS,
  vendorMarketplaceUrl,
  type Task,
  type VendorCategory,
} from "@pithii/shared";
import { useLanguage } from "../../context/LanguageContext";
import type { EventOutletContext } from "../../components/EventLayout";
import { EmptyState, PageHeader } from "../../components/ui";

const STATUS_LABEL: Record<string, { kh: string; en: string }> = {
  TODO: { kh: "ត្រូវធ្វើ", en: "To do" },
  IN_PROGRESS: { kh: "កំពុង", en: "In progress" },
  DONE: { kh: "រួច", en: "Done" },
};

export function TasksPage() {
  const { lang } = useLanguage();
  const { event, reloadEvent } = useOutletContext<EventOutletContext>();
  const [tasks, setTasks] = useState<Task[]>([]);
  const [title, setTitle] = useState("");
  const [showForm, setShowForm] = useState(false);

  function load() {
    listTasks(event.id).then(setTasks);
  }

  useEffect(() => { load(); }, [event.id]);

  async function onAdd(e: FormEvent) {
    e.preventDefault();
    await createTask(event.id, { title });
    setTitle("");
    setShowForm(false);
    load();
    reloadEvent();
  }

  async function toggleStatus(task: Task) {
    const next = cycleTaskStatus(task.status);
    await updateTask(event.id, task.id, { status: next });
    load();
    reloadEvent();
  }

  async function moveTask(taskId: string, dir: -1 | 1) {
    const idx = tasks.findIndex((t) => t.id === taskId);
    const swap = idx + dir;
    if (swap < 0 || swap >= tasks.length) return;
    const order = [...tasks];
    [order[idx], order[swap]] = [order[swap], order[idx]];
    const reordered = await reorderTasks(event.id, order.map((t) => t.id));
    setTasks(reordered);
  }

  const columns = ["TODO", "IN_PROGRESS", "DONE"] as const;

  return (
    <div>
      <PageHeader
        title="Tasks"
        titleKh="កិច្ចការ"
        action={
          <button type="button" className="btn-primary" onClick={() => setShowForm(!showForm)}>
            + {t(lang, "add")}
          </button>
        }
      />

      {showForm && (
        <form className="glass-strong mb-6 flex gap-2 rounded-[22px] p-4" onSubmit={onAdd}>
          <input className="field flex-1" placeholder={pick(lang, "កិច្ចការថ្មី", "New task")} value={title} onChange={(e) => setTitle(e.target.value)} required />
          <button type="submit" className="btn-primary">{t(lang, "save")}</button>
        </form>
      )}

      {tasks.length === 0 ? (
        <EmptyState icon="✅" message={pick(lang, "មិនទាន់មានកិច្ចការ", "No tasks yet")} />
      ) : (
        <div className="grid gap-4 md:grid-cols-3">
          {columns.map((col) => (
            <div key={col} className="glass-strong rounded-[22px] p-4">
              <h3 className="font-khmer mb-3 text-sm font-bold text-muted">
                {pick(lang, STATUS_LABEL[col].kh, STATUS_LABEL[col].en)}
              </h3>
              <div className="space-y-2">
                {tasks.filter((t) => t.status === col).map((task) => (
                  <div key={task.id} className="card card-static p-3">
                    <p className="font-khmer text-sm font-medium">{task.titleKh || task.title}</p>
                    {task.vendorCategory && (
                      <Link
                        to={vendorMarketplaceUrl(task.vendorCategory as VendorCategory)}
                        className="mt-1 inline-block text-xs text-accent underline"
                      >
                        🏪 {pick(
                          lang,
                          VENDOR_CATEGORY_LABELS[task.vendorCategory as VendorCategory]?.km ?? task.vendorCategory,
                          VENDOR_CATEGORY_LABELS[task.vendorCategory as VendorCategory]?.en ?? task.vendorCategory,
                        )}
                      </Link>
                    )}
                    <div className="mt-2 flex gap-1">
                      <button type="button" className="btn-ghost text-xs" onClick={() => moveTask(task.id, -1)}>↑</button>
                      <button type="button" className="btn-ghost text-xs" onClick={() => moveTask(task.id, 1)}>↓</button>
                      <button type="button" className="btn-ghost text-xs" onClick={() => toggleStatus(task)}>→</button>
                      <button type="button" className="btn-ghost text-xs text-danger" onClick={async () => { await deleteTask(event.id, task.id); load(); reloadEvent(); }}>
                        {t(lang, "delete")}
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
