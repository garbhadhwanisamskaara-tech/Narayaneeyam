import { useEffect, useMemo, useState } from "react";
import GroupedParayanamList from "@/components/GroupedParayanamList";
import { defaultGroupParayanam, groupParayanamsByDate } from "@/lib/groupParayanamPicker";
import { useMyGardenSessions } from "@/hooks/useMyGardenSessions";
import { useSessionGarden } from "@/hooks/useSessionGarden";
import DashakamGarden from "@/components/DashakamGarden";
import type { ParayanamReport } from "@/hooks/useParayanamReport";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

interface Props {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  initialSessionId?: string | null;
  initialSessionLabel?: string;
  ownerReport?: ParayanamReport | null;
}

/**
 * Floating "My Dashakam Garden" dialog — lets the user tap lotuses for any
 * active group parayanam they're confirmed in without leaving the page
 * they're on. Unlike the shared group garden, this view renders only the
 * user's own bloom state per dashakam: bud or full bloom, 0/1 or 1/1.
 *
 * The shared date-grouped picker keeps completed gardens reachable read-only.
 */
export default function MyGardenDialog({
  open,
  onOpenChange,
  initialSessionId,
  initialSessionLabel,
  ownerReport,
}: Props) {
  const { sessions, loading: sessionsLoading } = useMyGardenSessions({ view: "all" });
  const [selectedSessionId, setSelectedSessionId] = useState<string | null>(null);
  const grouped = groupParayanamsByDate(sessions);
  const viewingPast = grouped.completed.some(s => s.id === selectedSessionId);
  const [gardenView, setGardenView] = useState<"mine" | "group">("mine");

  // Fresh picker state each time the dialog opens.
  useEffect(() => {
    if (!open) {
      setSelectedSessionId(null);
      setGardenView("mine");
    } else if (initialSessionId) {
      setSelectedSessionId(initialSessionId);
    }
  }, [initialSessionId, open]);

  useEffect(() => {
    if (open && !sessionsLoading && !initialSessionId && !selectedSessionId) {
      setSelectedSessionId(defaultGroupParayanam(groupParayanamsByDate(sessions))?.id ?? null);
    }
  }, [open, sessionsLoading, initialSessionId, selectedSessionId, sessions]);

  const { tiles, occurrences, loading, pending, toggleDashakam, bloomMode } =
    useSessionGarden(selectedSessionId);


  // Personal view on top of the shared garden data: a dashakam is fully
  // bloomed once I completed it, otherwise it's a bud — other members'
  // progress stays out of this view entirely. canTap is untouched, so the
  // start-date gate and assignment rules still apply exactly as before.
  const myBlooms = useMemo(() => {
    const m = new Map<string, number>();
    for (const [key, t] of tiles) m.set(key, t.mineDone > 0 ? 100 : 0);
    return m;
  }, [tiles]);

  const myTiles = useMemo(() => {
    const m = new Map<string, { done: number; total: number; canTap: boolean; scheduled_date?: string | null }>();
    for (const [key, t] of tiles) m.set(key, { done: t.mineDone > 0 ? 1 : 0, total: 1, canTap: t.canTap, scheduled_date: t.scheduled_date });
    return m;
  }, [tiles]);

  const selectedSession = sessions.find((s) => s.id === selectedSessionId);
  const selectedLabel = selectedSession?.label ?? initialSessionLabel;
  const selectedOwnerReport = ownerReport?.session_id === selectedSessionId ? ownerReport : null;
  const groupOccurrences = selectedOwnerReport?.aggregateGarden.map((item) => ({
    key: item.key,
    dashakamNo: item.dashakamNo,
    scheduledDate: item.scheduledDate,
  }));
  const groupBlooms = new Map(selectedOwnerReport?.aggregateGarden.map((item) => [item.key, item.percent]) ?? []);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[85vh] max-w-lg overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="font-display text-lg font-semibold">My Dashakam Garden</DialogTitle>
          <DialogDescription className="font-sans text-sm">Choose a parayanam to see its garden.</DialogDescription>
        </DialogHeader>
        {!sessionsLoading && (
          <GroupedParayanamList
            items={sessions}
            selectedId={selectedSessionId}
            getId={s => s.id}
            renderItem={s => (
              <button key={s.id} type="button" aria-pressed={selectedSessionId === s.id}
                onClick={() => setSelectedSessionId(s.id)}
                className={`w-full rounded-xl border px-4 py-3 text-left font-sans text-sm font-semibold transition-colors hover:border-primary ${selectedSessionId === s.id ? "border-primary bg-primary/5" : "border-border bg-muted/30"}`}>
                {s.label}
              </button>
            )}
          />
        )}
        {!sessionsLoading && !sessions.length && !initialSessionId && (
          <p className="py-4 text-center font-sans text-sm text-muted-foreground">No parayanams yet — your gardens will appear here.</p>
        )}
        {selectedSessionId && (
          <>
            {!viewingPast && selectedOwnerReport && (
              <div className="mx-auto inline-flex rounded-lg border border-border bg-background p-1">
                <Button
                  type="button"
                  size="sm"
                  variant={gardenView === "mine" ? "default" : "ghost"}
                  onClick={() => setGardenView("mine")}
                >
                  Your garden
                </Button>
                <Button
                  type="button"
                  size="sm"
                  variant={gardenView === "group" ? "default" : "ghost"}
                  onClick={() => setGardenView("group")}
                >
                  Group garden
                </Button>
              </div>
            )}
            {viewingPast ? (
              <DashakamGarden
                blooms={myBlooms}
                occurrences={occurrences}
                loading={loading}
                title={selectedLabel ?? "Past garden"}
                subtitle="Completed parayanam — read-only"
                bloomMode={bloomMode}
              />

            ) : selectedOwnerReport && gardenView === "group" ? (
              <DashakamGarden
                blooms={groupBlooms}
                occurrences={groupOccurrences}
                title={selectedLabel ?? "Group garden"}
                subtitle="The whole group's bloom — read-only"
                bloomMode={bloomMode}
              />

            ) : sessionsLoading ? null : (
              <>
                <DashakamGarden
                  blooms={myBlooms}
                  tiles={myTiles}
                  occurrences={occurrences}
                  onTapDashakam={toggleDashakam}
                  pendingDashakam={pending}
                  loading={loading}
                  title={selectedLabel ?? "My Dashakam Garden"}
                  bloomMode={bloomMode}
                />

              </>
            )}
          </>
        )}
      </DialogContent>
    </Dialog>
  );
}
