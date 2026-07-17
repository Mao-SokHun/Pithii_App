import { FormEvent, useCallback, useEffect, useRef, useState, type PointerEvent } from "react";
import { useOutletContext } from "react-router-dom";
import {
  addSeatingTable,
  getSeating,
  listGuests,
  pick,
  saveSeatingLayout,
  updateGuest,
  type Guest,
  type SeatingLayout,
  type SeatingTable,
} from "@pithii/shared";
import { useLanguage } from "../../context/LanguageContext";
import type { EventOutletContext } from "../../components/EventLayout";
import { EmptyState, PageHeader } from "../../components/ui";

export function SeatingPage() {
  const { lang } = useLanguage();
  const { event } = useOutletContext<EventOutletContext>();
  const [layout, setLayout] = useState<SeatingLayout>({ tables: [] });
  const [guests, setGuests] = useState<Guest[]>([]);
  const [selectedTable, setSelectedTable] = useState<string | null>(null);
  const [label, setLabel] = useState("");
  const [dragging, setDragging] = useState<string | null>(null);
  const [saveError, setSaveError] = useState("");
  const [saving, setSaving] = useState(false);
  const canvasRef = useRef<HTMLDivElement>(null);
  const saveTimer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);

  function load() {
    getSeating(event.id).then(setLayout);
    listGuests(event.id).then(setGuests);
  }

  useEffect(() => { load(); }, [event.id]);

  const scheduleSave = useCallback((next: SeatingLayout) => {
    clearTimeout(saveTimer.current);
    saveTimer.current = setTimeout(() => {
      setSaving(true);
      setSaveError("");
      saveSeatingLayout(event.id, next)
        .catch((e) => {
          setSaveError(e instanceof Error ? e.message : pick(lang, "រក្សាទុកមិនបាន", "Save failed"));
        })
        .finally(() => setSaving(false));
    }, 400);
  }, [event.id, lang]);

  async function onAdd(e: FormEvent) {
    e.preventDefault();
    const cols = layout.tables.length % 4;
    const rows = Math.floor(layout.tables.length / 4);
    const next = await addSeatingTable(event.id, label, 8);
    const withPos = {
      ...next,
      tables: next.tables.map((t, i) =>
        i === next.tables.length - 1 ? { ...t, x: 40 + cols * 140, y: 40 + rows * 140 } : t,
      ),
    };
    setLayout(withPos);
    setSaveError("");
    try {
      await saveSeatingLayout(event.id, withPos);
    } catch (err) {
      setSaveError(err instanceof Error ? err.message : pick(lang, "រក្សាទុកមិនបាន", "Save failed"));
    }
    setLabel("");
  }

  function onDragStart(tableId: string) {
    setDragging(tableId);
  }

  function onDragMove(e: PointerEvent) {
    if (!dragging || !canvasRef.current) return;
    const rect = canvasRef.current.getBoundingClientRect();
    const x = Math.max(0, Math.min(e.clientX - rect.left - 40, rect.width - 80));
    const y = Math.max(0, Math.min(e.clientY - rect.top - 40, rect.height - 80));
    setLayout((prev) => {
      const next = {
        tables: prev.tables.map((t) => (t.id === dragging ? { ...t, x, y } : t)),
      };
      scheduleSave(next);
      return next;
    });
  }

  function onDragEnd() {
    setDragging(null);
  }

  function tableNumberFromLabel(label: string): number | undefined {
    const n = parseInt(label, 10);
    return Number.isNaN(n) ? undefined : n;
  }

  function toggleGuest(tableId: string, guestId: string) {
    const table = layout.tables.find((t) => t.id === tableId);
    if (!table) return;

    const isAssigned = table.guestIds.includes(guestId);
    const tableNum = tableNumberFromLabel(table.label);

    setLayout((prev) => {
      const t = prev.tables.find((x) => x.id === tableId);
      if (!t) return prev;

      const assigned = t.guestIds.includes(guestId);
      let next: SeatingLayout;

      if (assigned) {
        next = {
          tables: prev.tables.map((x) =>
            x.id === tableId ? { ...x, guestIds: x.guestIds.filter((id) => id !== guestId) } : x,
          ),
        };
      } else {
        if (t.guestIds.length >= t.seats) return prev;
        next = {
          tables: prev.tables.map((x) => {
            if (x.id === tableId) return { ...x, guestIds: [...x.guestIds, guestId] };
            return { ...x, guestIds: x.guestIds.filter((id) => id !== guestId) };
          }),
        };
      }

      scheduleSave(next);
      return next;
    });

    if (tableNum !== undefined) {
      updateGuest(event.id, guestId, { tableNumber: isAssigned ? undefined : tableNum }).catch(() => {});
    }
  }

  const selected = layout.tables.find((t) => t.id === selectedTable);
  const assignedElsewhere = new Set(
    layout.tables.flatMap((t) => (t.id === selectedTable ? [] : t.guestIds)),
  );

  return (
    <div>
      <PageHeader title="Seating" titleKh="តុអង្គុយ" />

      {(saveError || saving) && (
        <p className={`mb-4 text-sm ${saveError ? "text-danger" : "text-muted"}`}>
          {saveError || pick(lang, "កំពុងរក្សាទុក…", "Saving…")}
        </p>
      )}

      <form className="glass-strong mb-6 flex flex-col gap-2 rounded-[22px] p-4 sm:flex-row" onSubmit={onAdd}>
        <input
          className="field flex-1"
          placeholder={pick(lang, "តុ A, B, C…", "Table A, B, C…")}
          value={label}
          onChange={(e) => setLabel(e.target.value)}
          required
        />
        <button type="submit" className="btn-primary shrink-0">+ {pick(lang, "តុ", "Table")}</button>
      </form>

      {layout.tables.length === 0 ? (
        <EmptyState icon="🪑" message={pick(lang, "បន្ថែមតុដំបូង", "Add your first table")} />
      ) : (
        <>
          <div
            ref={canvasRef}
            className="glass-strong relative min-h-[320px] touch-none overflow-hidden rounded-[22px] sm:min-h-[420px]"
            onPointerMove={onDragMove}
            onPointerUp={onDragEnd}
            onPointerLeave={onDragEnd}
            onPointerCancel={onDragEnd}
          >
            <p className="absolute left-4 top-3 text-xs text-muted">
              {pick(lang, "អូសតុដើម្បីរៀប · ចុច 👥 ដើម្បីចាត់ភ្ញៀវ", "Drag tables · tap 👥 to assign guests")}
            </p>
            {layout.tables.map((table) => (
              <TableNode
                key={table.id}
                table={table}
                guests={guests}
                dragging={dragging === table.id}
                selected={selectedTable === table.id}
                onDragStart={() => onDragStart(table.id)}
                onAssign={() => setSelectedTable(selectedTable === table.id ? null : table.id)}
              />
            ))}
          </div>

          {selected && (
            <div className="glass-strong mt-4 rounded-[22px] p-5">
              <div className="flex items-center justify-between">
                <p className="font-khmer font-bold">
                  {pick(lang, `តុ ${selected.label}`, `Table ${selected.label}`)} ({selected.guestIds.length}/{selected.seats})
                </p>
                <button type="button" className="btn-ghost text-xs" onClick={() => setSelectedTable(null)}>
                  {pick(lang, "បិទ", "Close")}
                </button>
              </div>
              <div className="mt-3 max-h-64 space-y-2 overflow-y-auto">
                {guests.length === 0 ? (
                  <p className="text-sm text-muted">{pick(lang, "មិនទាន់មានភ្ញៀវ", "No guests yet")}</p>
                ) : (
                  guests.map((g) => {
                    const assigned = selected.guestIds.includes(g.id);
                    const elsewhere = assignedElsewhere.has(g.id);
                    const full = !assigned && selected.guestIds.length >= selected.seats;
                    return (
                      <label
                        key={g.id}
                        className={`flex cursor-pointer items-center gap-3 rounded-xl p-3 ${assigned ? "bg-white/12" : "bg-white/5"} ${elsewhere || full ? "opacity-50" : ""}`}
                      >
                        <input
                          type="checkbox"
                          checked={assigned}
                          disabled={elsewhere || full}
                          onChange={() => toggleGuest(selected.id, g.id)}
                        />
                        <span className="font-khmer text-sm">{g.nameKh || g.name}</span>
                      </label>
                    );
                  })
                )}
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
}

function TableNode({
  table,
  guests,
  dragging,
  selected,
  onDragStart,
  onAssign,
}: {
  table: SeatingTable;
  guests: Guest[];
  dragging: boolean;
  selected: boolean;
  onDragStart: () => void;
  onAssign: () => void;
}) {
  const assignedNames = table.guestIds
    .map((id) => guests.find((g) => g.id === id)?.name)
    .filter(Boolean)
    .slice(0, 2);

  return (
    <div
      className={`absolute flex h-20 w-20 touch-none flex-col items-center justify-center rounded-full border-2 border-dashed bg-white/5 select-none active:cursor-grabbing ${dragging ? "z-10 scale-105 border-accent" : selected ? "border-accent bg-white/10" : "cursor-grab border-white/25"}`}
      style={{ left: table.x, top: table.y, touchAction: "none" }}
      onPointerDown={(e) => {
        if (e.button !== 0) return;
        e.preventDefault();
        e.currentTarget.setPointerCapture(e.pointerId);
        onDragStart();
      }}
    >
      <span className="font-khmer text-sm font-bold">{table.label}</span>
      <span className="text-[10px] text-muted">{table.guestIds.length}/{table.seats}</span>
      {assignedNames.length > 0 && (
        <span className="mt-0.5 max-w-[72px] truncate text-[9px] text-muted">{assignedNames.join(", ")}</span>
      )}
      <button
        type="button"
        className="absolute -right-1 -top-1 flex h-7 w-7 items-center justify-center rounded-full bg-white/15 text-xs"
        onPointerDown={(e) => e.stopPropagation()}
        onClick={(e) => { e.stopPropagation(); onAssign(); }}
      >
        👥
      </button>
    </div>
  );
}
