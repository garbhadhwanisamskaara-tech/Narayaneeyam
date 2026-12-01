import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { ChevronDown, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";
import SEO from "@/components/SEO";
import { useAuth } from "@/contexts/AuthContext";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "@/hooks/use-toast";
import { GUIDE_POSTS, PARAYANAM_CHECKLISTS } from "@/data/parayanamChecklists";

const tickKey = (checklistId: string, itemId: string) => `${checklistId}::${itemId}`;
const checklistPrefix = (checklistId: string) => `${checklistId}::`;

interface SavedTick {
  checklist_id: string;
  item_id: string;
}

export default function ParayanamGuidePage() {
  const { user, loading: authLoading } = useAuth();
  const userId = user?.id;
  const [ticks, setTicks] = useState<Set<string>>(() => new Set());
  const [loadingTicks, setLoadingTicks] = useState(true);
  const [openChecklists, setOpenChecklists] = useState<Set<string>>(() => new Set());
  const [pendingItems, setPendingItems] = useState<Set<string>>(() => new Set());
  const [pendingClears, setPendingClears] = useState<Set<string>>(() => new Set());

  useEffect(() => {
    if (authLoading) return;
    if (!userId) {
      setTicks(new Set());
      setLoadingTicks(false);
      return;
    }

    let active = true;
    setLoadingTicks(true);
    void (async () => {
      const { data, error } = await (supabase as any)
        .from("guide_checklist_ticks")
        .select("checklist_id, item_id")
        .eq("user_id", userId);

      if (!active) return;
      if (error) {
        setTicks(new Set());
        toast({
          title: "Your saved checklist progress could not be loaded",
          description: "Please try again in a moment.",
          variant: "destructive",
        });
      } else {
        const saved = (data ?? []) as SavedTick[];
        setTicks(new Set(saved.map((row) => tickKey(row.checklist_id, row.item_id))));
      }
      setLoadingTicks(false);
    })();

    return () => {
      active = false;
    };
  }, [authLoading, userId]);

  const toggleChecklist = (checklistId: string, open: boolean) => {
    setOpenChecklists((current) => {
      const next = new Set(current);
      if (open) next.add(checklistId);
      else next.delete(checklistId);
      return next;
    });
  };

  const toggleTick = async (checklistId: string, itemId: string, checked: boolean) => {
    if (!userId || loadingTicks) return;
    const key = tickKey(checklistId, itemId);
    if (pendingItems.has(key) || pendingClears.has(checklistId)) return;

    const wasChecked = ticks.has(key);
    if (wasChecked === checked) return;

    setPendingItems((current) => new Set(current).add(key));
    setTicks((current) => {
      const next = new Set(current);
      if (checked) next.add(key);
      else next.delete(key);
      return next;
    });

    const query = (supabase as any).from("guide_checklist_ticks");
    const { error } = checked
      ? await query.insert({ user_id: userId, checklist_id: checklistId, item_id: itemId })
      : await query
          .delete()
          .eq("user_id", userId)
          .eq("checklist_id", checklistId)
          .eq("item_id", itemId);

    if (error) {
      setTicks((current) => {
        const next = new Set(current);
        if (wasChecked) next.add(key);
        else next.delete(key);
        return next;
      });
      toast({
        title: "Your checklist update could not be saved",
        description: "Please try again.",
        variant: "destructive",
      });
    }
    setPendingItems((current) => {
      const next = new Set(current);
      next.delete(key);
      return next;
    });
  };

  const clearChecklist = async (checklistId: string) => {
    if (!userId || loadingTicks || pendingClears.has(checklistId)) return;
    const prefix = checklistPrefix(checklistId);
    if ([...pendingItems].some((key) => key.startsWith(prefix))) return;

    const previous = [...ticks].filter((key) => key.startsWith(prefix));
    if (previous.length === 0) return;

    setPendingClears((current) => new Set(current).add(checklistId));
    setTicks((current) => {
      const next = new Set(current);
      previous.forEach((key) => next.delete(key));
      return next;
    });

    const { error } = await (supabase as any)
      .from("guide_checklist_ticks")
      .delete()
      .eq("user_id", userId)
      .eq("checklist_id", checklistId);

    if (error) {
      setTicks((current) => new Set([...current, ...previous]));
      toast({
        title: "This checklist could not be cleared",
        description: "Please try again.",
        variant: "destructive",
      });
    }
    setPendingClears((current) => {
      const next = new Set(current);
      next.delete(checklistId);
      return next;
    });
  };

  return (
    <main className="container mx-auto max-w-5xl px-4 py-8">
      <SEO
        path="/parayanam-guide"
        title="Parayanam Guide — Sriman Narayaneeyam"
        description="Read the Narayaneeyam parayanam guide and keep your preparation checklists together."
      />
      <header className="mb-8">
        <h1 className="font-display text-3xl font-bold text-foreground">Parayanam Guide</h1>
      </header>

      <section aria-labelledby="guide-posts-heading" className="mb-10">
        <h2 id="guide-posts-heading" className="mb-4 font-display text-2xl font-semibold text-foreground">
          Read the guide
        </h2>
        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
          {GUIDE_POSTS.map((post) => (
            <Link
              key={post.slug}
              to={`/blog/${post.slug}`}
              className="group rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              <Card className="h-full overflow-hidden transition-shadow group-hover:shadow-md">
                <img
                  src={post.image}
                  alt={post.imageAlt}
                  loading="lazy"
                  className="aspect-video w-full rounded-md object-cover"
                />
                <CardContent className="p-4">
                  <p className="mb-1 text-xs font-semibold text-secondary">{post.part}</p>
                  <h3 className="mb-2 font-display text-lg font-semibold text-foreground">{post.title}</h3>
                  <p className="text-sm leading-relaxed text-muted-foreground">{post.blurb}</p>
                </CardContent>
              </Card>
            </Link>
          ))}
        </div>
      </section>

      <section aria-labelledby="checklists-heading" className="space-y-4">
        <h2 id="checklists-heading" className="font-display text-2xl font-semibold text-foreground">
          Checklists
        </h2>
        {!userId && !authLoading && (
          <p className="text-sm text-muted-foreground">
            <Link to="/auth" className="font-medium text-secondary underline underline-offset-4">
              Sign in
            </Link>{" "}
            to save your checklist progress.
          </p>
        )}
        {authLoading && (
          <p className="flex items-center gap-2 text-sm text-muted-foreground">
            <Loader2 className="h-4 w-4 animate-spin motion-reduce:animate-none" aria-hidden="true" />
            Loading your checklist progress…
          </p>
        )}

        {PARAYANAM_CHECKLISTS.map((checklist) => {
          const itemCount = checklist.groups.reduce((count, group) => count + group.items.length, 0);
          const doneCount = checklist.groups.reduce(
            (count, group) => count + group.items.filter((item) => ticks.has(tickKey(checklist.id, item.id))).length,
            0,
          );
          const isOpen = openChecklists.has(checklist.id);
          const prefix = checklistPrefix(checklist.id);
          const hasPendingItems = [...pendingItems].some((key) => key.startsWith(prefix));

          return (
            <Collapsible
              key={checklist.id}
              open={isOpen}
              onOpenChange={(open) => toggleChecklist(checklist.id, open)}
              asChild
            >
              <Card>
                <div className="flex flex-wrap items-center gap-3 p-4">
                  <CollapsibleTrigger asChild>
                    <Button
                      type="button"
                      variant="ghost"
                      className="min-w-0 flex-1 justify-between px-2 text-left"
                      aria-label={`${isOpen ? "Collapse" : "Expand"} ${checklist.title}`}
                    >
                      <span className="min-w-0">
                        <span className="block truncate font-display text-base font-semibold text-foreground">
                          {checklist.title}
                        </span>
                        <span className="block truncate text-xs font-normal text-muted-foreground">
                          {checklist.description}
                        </span>
                      </span>
                      <ChevronDown
                        className={`h-4 w-4 shrink-0 transition-transform ${isOpen ? "rotate-180" : ""}`}
                        aria-hidden="true"
                      />
                    </Button>
                  </CollapsibleTrigger>
                  <div className="ml-auto flex shrink-0 items-center gap-2">
                    <span className="whitespace-nowrap text-xs tabular-nums text-muted-foreground" aria-live="polite">
                      {loadingTicks ? (
                        <Loader2 className="h-3.5 w-3.5 animate-spin motion-reduce:animate-none" aria-label="Loading" />
                      ) : (
                        `${doneCount} / ${itemCount} done`
                      )}
                    </span>
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      disabled={!userId || loadingTicks || doneCount === 0 || hasPendingItems || pendingClears.has(checklist.id)}
                      onClick={() => void clearChecklist(checklist.id)}
                    >
                      Clear all
                    </Button>
                  </div>
                </div>

                <CollapsibleContent>
                  <CardContent className="space-y-6 border-t border-border pt-5">
                    {checklist.groups.map((group) => (
                      <section key={group.id} aria-labelledby={`${checklist.id}-${group.id}-heading`}>
                        <h3
                          id={`${checklist.id}-${group.id}-heading`}
                          className="mb-1 font-display text-base font-semibold text-foreground"
                        >
                          {group.title}
                        </h3>
                        {group.note && <p className="mb-3 text-sm text-muted-foreground">{group.note}</p>}
                        <div className="space-y-1">
                          {group.items.map((item) => {
                            const key = tickKey(checklist.id, item.id);
                            return (
                              <label
                                key={item.id}
                                className="flex min-h-11 cursor-pointer items-start gap-3 rounded-md px-2 py-2 text-sm text-foreground hover:bg-muted/50"
                              >
                                <Checkbox
                                  checked={ticks.has(key)}
                                  disabled={!userId || loadingTicks || pendingItems.has(key) || pendingClears.has(checklist.id)}
                                  onCheckedChange={(checked) => void toggleTick(checklist.id, item.id, checked === true)}
                                  className="mt-0.5"
                                />
                                <span className="min-w-0 flex-1 leading-relaxed">{item.label}</span>
                              </label>
                            );
                          })}
                        </div>
                      </section>
                    ))}
                  </CardContent>
                </CollapsibleContent>
              </Card>
            </Collapsible>
          );
        })}
      </section>
    </main>
  );
}