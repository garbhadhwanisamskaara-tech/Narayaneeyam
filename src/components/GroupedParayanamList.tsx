import type { ReactNode } from "react";
import { groupParayanamsByDate, type ParayanamDates } from "@/lib/groupParayanamPicker";

/** Date groups share the group page's rule without changing each entry's panel. */
export default function GroupedParayanamList<T extends ParayanamDates>({ items, renderItem, selectedId, getId }: {
  items: T[];
  renderItem: (item: T) => ReactNode;
  selectedId?: string | null;
  getId?: (item: T) => string;
}) {
  const groups = groupParayanamsByDate(items);
  const completedOnly = !groups.inProgress.length && !groups.startingSoon.length;
  const selectedCompleted = !!selectedId && !!getId && groups.completed.some(item => getId(item) === selectedId);
  return (
    <div className="space-y-3">
      {([ ["In progress", groups.inProgress], ["Starting soon", groups.startingSoon] ] as const).map(([label, rows]) => rows.length > 0 && (
        <div key={label} className="space-y-2">
          <h4 className="font-sans text-xs font-semibold text-muted-foreground">{label}</h4>
          {rows.map(renderItem)}
        </div>
      ))}
      {groups.completed.length > 0 && (
        <details key={`${completedOnly}-${selectedCompleted}`} open={completedOnly || selectedCompleted} className="space-y-2">
          <summary className="cursor-pointer py-2 font-sans text-sm font-semibold text-muted-foreground">Completed ({groups.completed.length})</summary>
          <div className="space-y-2">{groups.completed.map(renderItem)}</div>
        </details>
      )}
    </div>
  );
}