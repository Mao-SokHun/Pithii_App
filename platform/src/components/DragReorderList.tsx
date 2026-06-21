import { useState, type ReactNode } from "react";

type DragReorderListProps<T extends { id: string }> = {
  items: T[];
  onReorder: (items: T[]) => void;
  renderItem: (item: T, index: number) => ReactNode;
  className?: string;
};

export function DragReorderList<T extends { id: string }>({
  items,
  onReorder,
  renderItem,
  className = "space-y-2",
}: DragReorderListProps<T>) {
  const [dragId, setDragId] = useState<string | null>(null);
  const [overId, setOverId] = useState<string | null>(null);

  function reorder(fromId: string, toId: string) {
    if (fromId === toId) return;
    const fromIdx = items.findIndex((i) => i.id === fromId);
    const toIdx = items.findIndex((i) => i.id === toId);
    if (fromIdx < 0 || toIdx < 0) return;
    const next = [...items];
    const [moved] = next.splice(fromIdx, 1);
    next.splice(toIdx, 0, moved);
    onReorder(next);
  }

  return (
    <div className={className}>
      {items.map((item, index) => (
        <div
          key={item.id}
          draggable
          onDragStart={() => setDragId(item.id)}
          onDragEnd={() => { setDragId(null); setOverId(null); }}
          onDragOver={(e) => { e.preventDefault(); setOverId(item.id); }}
          onDrop={(e) => {
            e.preventDefault();
            if (dragId) reorder(dragId, item.id);
            setDragId(null);
            setOverId(null);
          }}
          className={`transition-opacity ${dragId === item.id ? "opacity-40" : ""} ${overId === item.id && dragId !== item.id ? "ring-1 ring-accent/50" : ""}`}
        >
          {renderItem(item, index)}
        </div>
      ))}
    </div>
  );
}
