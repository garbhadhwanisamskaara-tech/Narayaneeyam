import { useCallback, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Loader2, Sparkles, X } from "lucide-react";
import { motion } from "framer-motion";
import { useAuth } from "@/contexts/AuthContext";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { participationLabel } from "@/lib/participationLabel";

interface Discoverable {
  session_id: string;
  parayanam_name: string;
  group_id: string;
  group_name: string;
  participation_type: "FREE" | "PAID";
}

export default function SelfJoinParayanamPrompt() {
  const { user } = useAuth();
  const [items, setItems] = useState<Discoverable[]>([]);
  const [loading, setLoading] = useState(true);

  const refresh = useCallback(async () => {
    if (!user) {
      setItems([]);
      setLoading(false);
      return;
    }
    setLoading(true);
    const { data } = await (supabase as any).rpc("get_discoverable_parayanams_for_me");
    setItems((data ?? []) as Discoverable[]);
    setLoading(false);
  }, [user]);

  useEffect(() => {
    void refresh();
  }, [refresh]);

  const remove = (sessionId: string) => {
    setItems((prev) => prev.filter((i) => i.session_id !== sessionId));
  };

  if (!user || loading || items.length === 0) return null;

  return (
    <div className="mb-8 space-y-3">
      {items.map((item) => (
        <SelfJoinCard key={item.session_id} item={item} onResolved={() => remove(item.session_id)} />
      ))}
    </div>
  );
}

function SelfJoinCard({ item, onResolved }: { item: Discoverable; onResolved: () => void }) {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [requestReceived, setRequestReceived] = useState(false);

  const decline = async () => {
    if (!user) return;
    setBusy(true);
    setError(null);
    try {
      await (supabase as any)
        .from("parayanam_self_join_dismissals")
        .insert({ user_id: user.id, challenge_session_id: item.session_id });
    } catch (e) {
      console.error("Could not record dismissal", e);
    } finally {
      setBusy(false);
      onResolved();
    }
  };

  const accept = async () => {
    if (!user) return;
    setBusy(true);
    setError(null);
    try {
      const { data: joinData, error: joinErr } = await supabase.functions.invoke("self-join-parayanam", {
        body: { session_id: item.session_id },
      });
      if (joinErr || joinData?.error) {
        throw new Error(joinData?.error || joinErr?.message || "Could not join this parayanam");
      }

      if (item.participation_type === "PAID" || joinData?.requested === true) {
        setBusy(false);
        setRequestReceived(true);
        return;
      }

      setBusy(false);
      onResolved();
      navigate(`/groups/${item.group_id}?session=${item.session_id}`);
    } catch (e: any) {
      setBusy(false);
      setError(e?.message ?? "Could not join this parayanam. Please try again.");
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: -10 }}
      animate={{ opacity: 1, y: 0 }}
      className="rounded-xl border border-primary/30 bg-primary/5 p-5"
    >
      <div className="flex items-start gap-4">
        <Sparkles className="h-6 w-6 text-primary shrink-0 mt-0.5" />
        <div className="flex-1 min-w-0">
          <p className="font-display text-base font-semibold text-foreground">
            {requestReceived ? "Awaiting Guru approval" : `Join ${item.parayanam_name}?`}
          </p>
          <p className="mt-1 text-sm text-muted-foreground font-sans">
            {item.group_name}
            {` · ${participationLabel(item.participation_type)}`}
          </p>
          <p className="mt-1 text-sm text-muted-foreground font-sans break-words">
            Joining parayanam is optional.
          </p>
          {error && <p className="mt-2 text-sm text-destructive font-sans">{error}</p>}
          {requestReceived ? (
            <p className="mt-4 font-sans text-sm text-foreground" role="status">
              Request received. You will be notified once your place is confirmed.
            </p>
          ) : (
          <div className="mt-4 flex flex-wrap gap-2">
            <Button
              onClick={() => void accept()}
              disabled={busy}
              className="inline-flex items-center gap-1.5 rounded-lg bg-gradient-peacock px-4 py-2 font-sans text-sm font-semibold text-primary-foreground hover:opacity-90 disabled:opacity-60"
            >
              {busy ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : null}
              {item.participation_type === "PAID" ? "Yes, Request to join" : "Yes, Join"}
            </Button>
            <Button
              variant="outline"
              onClick={() => void decline()}
              disabled={busy}
              className="inline-flex items-center gap-1.5 rounded-lg border border-border px-4 py-2 font-sans text-sm font-semibold text-muted-foreground hover:border-destructive hover:text-destructive disabled:opacity-60"
            >
              <X className="h-3.5 w-3.5" /> No
            </Button>
          </div>
          )}
        </div>
      </div>
    </motion.div>
  );
}
