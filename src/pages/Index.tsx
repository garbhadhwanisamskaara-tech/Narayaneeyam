import { useState, useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import { Link } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import {
  Mic,
  FileText,
  
  BookOpen,
  Headphones,
  ChevronDown,
  ChevronUp,
  MoreHorizontal,
  Bookmark,
  Heart,
  Settings,
  Users,
  Crown,
  Newspaper,
  HelpCircle,
  Sparkles,
  Flower2,
  Footprints,
  Route,
  X,
  Lock,
  Video,
} from "lucide-react";
import { getProgress } from "@/lib/progress";
import heroBg from "@/assets/hero-bg.jpg";
import FestivalBanner from "@/components/FestivalBanner";
import FestivalReminder from "@/components/FestivalReminder";
import { supabase } from "@/integrations/supabase/client";
import SEO from "@/components/SEO";
import TrialStatusLine from "@/components/TrialStatusLine";
import UpcomingLiveSessionCard from "@/components/UpcomingLiveSessionCard";
import PastLiveSessionsCard from "@/components/PastLiveSessionsCard";
import TodaysDashakamCard from "@/components/TodaysDashakamCard";
import HomeGardenRollerCard from "@/components/HomeGardenRollerCard";
import SelfJoinParayanamPrompt from "@/components/SelfJoinParayanamPrompt";
import OwnParayanamCard from "@/components/OwnParayanamCard";
import JourneyHomeFloatingPrompt from "@/components/JourneyHomeFloatingPrompt";
import ContinueJourneyCard from "@/components/ContinueJourneyCard";

import { SUBSCRIPTION_ENABLED } from "@/config/features";
import { useAuth } from "@/contexts/AuthContext";
import { canOpenPath } from "@/components/RequireAccess";


export default function Index() {
  // Defined inside the component so icon components are referenced at render
  // time (module-level references can hit a TDZ ReferenceError when the chunk
  // graph initialises out of order in production builds).
  const mainFeatures = [
    { path: "/chant", icon: Mic, title: "Chant with Me", desc: "Chant along with synchronized text highlighting" },
    { path: "/podcast", icon: Headphones, title: "Listen", desc: "Listen to dashakams in the background" },
  ];

  const moreFeatures = [
    ...(SUBSCRIPTION_ENABLED
      ? [{ path: "/subscribe", icon: Crown, title: "Subscription", desc: "View your plan, upgrade, or renew" }]
      : []),
    {
      path: "/script",
      icon: FileText,
      title: "Script Library",
      desc: "View slokas in multiple scripts with transliteration",
    },
    {
      path: "/journeys",
      icon: Footprints,
      title: "Guided Journeys",
      desc: "Day-by-day guided paths through the Narayaneeyam",
    },
    {
      path: "/festivals",
      icon: Sparkles,
      title: "Festival Parayanams",
      desc: "Recommended Dashakams for each sacred day",
    },
    { path: "/prasadam", icon: Flower2, title: "Prasadam Guide", desc: "Offerings mentioned in the verses" },
    {
      path: "/devotion-pathways",
      icon: Route,
      title: "Devotion Pathways",
      desc: "Structured journeys like the 100-Day and Mini Narayaneeyam",
    },
    {
      path: "/shlokas",
      icon: BookOpen,
      title: "Shlokas",
      desc: "Opening and closing prayers for your chanting practice, in script and audio.",
    },
    { path: "/saved-places", icon: Bookmark, title: "Bookmarks", desc: "Your saved verses for quick access" },
    { path: "/heart-shelf", icon: Heart, title: "Favourites", desc: "Slokas close to your heart" },
    {
      path: "/groups",
      icon: Users,
      title: "My Groups",
      desc: "Chant together, become an Achaarya, and see your group's Garden",
    },
    { path: "/blog", icon: Newspaper, title: "Blog", desc: "Stories and guides for your Narayaneeyam journey" },
    { path: "/faq", icon: HelpCircle, title: "FAQ", desc: "Answers to common questions" },
    {
      path: "/user-guide",
      icon: Settings,
      title: "Help & Settings",
      desc: "App guide, preferences, and raising a support ticket",
    },
  ];

  const progress = getProgress();
  const showNithyaOrientation = Date.now() < new Date("2026-12-26T23:30:00+05:30").getTime();
  const { user, isMember, progressAccess, memberOnlyPaths } = useAuth();
  const { data: nithyaRequestPending } = useQuery({
    queryKey: ["nithya-request-pending", user?.id],
    enabled: Boolean(user?.id),
    queryFn: async () => {
      const { data, error } = await supabase.rpc("my_nithya_request_pending");
      if (error) throw error;
      return data === true;
    },
    staleTime: Infinity,
    gcTime: Infinity,
    retry: false,
  });
  const [showAbout, setShowAbout] = useState(false);
  const [showMore, setShowMore] = useState(false);
  // Permanent dismiss flag from profiles — once true the card never shows again.
  const [continueCardDismissed, setContinueCardDismissed] = useState<boolean | null>(null);
  const [festivalMessage, setFestivalMessage] = useState<string | null>(null);

  useEffect(() => {
    if (!user) {
      setContinueCardDismissed(null);
      return;
    }
    let cancelled = false;
    (async () => {
      try {
        const { data } = await (supabase as any)
          .from("profiles")
          .select("continue_card_dismissed")
          .eq("id", user.id)
          .maybeSingle();
        if (!cancelled) setContinueCardDismissed(data?.continue_card_dismissed === true);
      } catch {
        if (!cancelled) setContinueCardDismissed(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [user]);

  const dismissContinueCard = async () => {
    setContinueCardDismissed(true); // optimistic — hide immediately
    if (!user) return;
    try {
      await (supabase as any)
        .from("profiles")
        .update({ continue_card_dismissed: true })
        .eq("id", user.id);
    } catch {
      // silent — card stays hidden this view regardless
    }
  };

  useEffect(() => {
    async function fetchFestival() {
      try {
        const nowIST = new Date(new Date().toLocaleString("en-US", { timeZone: "Asia/Kolkata" }));
        const todayIST = nowIST.toISOString().split("T")[0];
        const threeDaysAhead = new Date(nowIST);
        threeDaysAhead.setDate(threeDaysAhead.getDate() + 3);
        const maxDate = threeDaysAhead.toISOString().split("T")[0];

        const { data } = await (supabase as any)
          .from("festival_dashakams")
          .select("festival_date, custom_message")
          .eq("is_active", true)
          .gte("festival_date", todayIST)
          .lte("festival_date", maxDate)
          .order("festival_date", { ascending: true })
          .limit(1);

        if (data && data.length > 0 && data[0].custom_message) {
          setFestivalMessage(data[0].custom_message);
        }
      } catch {
        // silent
      }
    }
    fetchFestival();
  }, []);

  return (
    <div>
      <SEO
        path="/"
        title="Sriman Narayaneeyam — Chant · Learn · Grow"
        description="A sacred journey through 100 Dashakams — chant, learn, and grow in devotion with the divine grace of Guruvayurappan."
      />
      <TrialStatusLine />
      {/* Hero Section */}
      <section className="relative overflow-hidden">
        <div className="pointer-events-none absolute inset-0">
          <img src={heroBg} alt="Lord Mahavishnu at Guruvayur" className="h-full w-full object-contain object-top" />
          <div className="absolute inset-0 bg-gradient-to-b from-peacock-dark/80 via-peacock/60 to-background" />
        </div>
        <div className="relative container mx-auto px-4 py-20 md:py-32 text-center">
          <motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8 }}>
            <h1 className="font-display text-4xl md:text-6xl font-bold text-primary-foreground mb-4 leading-tight">
              Sriman Narayaneeyam
            </h1>
            <p className="text-gold-light font-body text-lg md:text-xl max-w-2xl mx-auto mb-4">
              Your Gateway to Divine Grace
            </p>
            <p className="text-primary-foreground/80 font-sans text-sm md:text-base max-w-2xl mx-auto mb-4">
              A sacred journey through 100 Dashakams — chant, learn, and grow in devotion with the divine grace of
              Guruvayurappan
            </p>
            {festivalMessage && (
              <motion.p
                initial={{ opacity: 0 }}
                animate={{ opacity: [0.4, 1, 0.4] }}
                transition={{ duration: 2.5, repeat: Infinity, ease: "easeInOut" }}
                className="font-sans text-base md:text-xl text-primary-foreground font-semibold max-w-3xl mx-auto mb-4 text-center px-4 break-words whitespace-normal leading-snug"
              >
                {festivalMessage}
              </motion.p>
            )}
          </motion.div>
          {progress.lastSessionDate && continueCardDismissed !== true && (
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 0.4 }}
              className="inline-flex items-center gap-4 rounded-xl bg-card/90 backdrop-blur-sm px-6 py-4 shadow-gold relative"
            >
              <button
                type="button"
                onClick={dismissContinueCard}
                className="absolute -top-2 -right-2 rounded-full bg-muted p-1 text-muted-foreground shadow-sm hover:bg-muted/80 hover:text-foreground transition-colors"
                aria-label="Hide continue card"
              >
                <X className="h-3.5 w-3.5" />
              </button>
              <div className="text-left">
                <p className="text-sm text-muted-foreground font-sans">Continue where you left off</p>
                <p className="font-display text-foreground font-semibold">
                  Dashakam {progress.lastDashakam}, Verse {progress.lastParagraph}
                </p>
              </div>
              <Link
                to={progress.lastPage || "/chant"}
                className="rounded-lg bg-gradient-gold px-4 py-2 font-sans text-sm font-semibold text-primary shadow-gold transition-transform hover:scale-105"
              >
                Resume
              </Link>
            </motion.div>
          )}
          <div className="mt-4">
            <TodaysDashakamCard />
          </div>
          <div className="mt-4">
            <ContinueJourneyCard />
          </div>
        </div>
      </section>

      <section className="container mx-auto px-4 mt-4 relative z-20">
        <div className="mx-auto max-w-2xl">
          <HomeGardenRollerCard />
        </div>
      </section>

      <section className="container mx-auto px-4 -mt-4 relative z-20">

        <FestivalReminder />
        <FestivalBanner />
      </section>

      <section className="container mx-auto px-4 mt-4 relative z-20">
        <SelfJoinParayanamPrompt />
      </section>

      <section className="container mx-auto px-4 mt-4 mb-8 relative z-20">
        <div className="mx-auto max-w-2xl">
          {showNithyaOrientation && (
            <div className="mb-4 rounded-xl border border-primary/30 bg-primary/5 p-4 shadow-sm">
              <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <div className="min-w-0">
                  <p className="font-display text-base font-semibold text-foreground">
                    Nithya Narayaneeyam Orientation
                  </p>
                  <p className="mt-1 font-sans text-sm text-muted-foreground">Aligned to North America time zone</p>
                  <p className="mt-1 font-sans text-sm text-muted-foreground">Sat 26 Dec, 9:30 pm IST (11:00 am ET · 8:00 am PT)</p>
                </div>
                <a
                  href="https://meet.google.com/ctr-npnd-fby"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex shrink-0 items-center justify-center gap-2 rounded-lg bg-gradient-peacock px-4 py-2 font-sans text-sm font-semibold text-primary-foreground hover:opacity-90"
                >
                  <Video className="h-4 w-4" aria-hidden="true" />
                  Join meeting
                </a>
              </div>
            </div>
          )}
          {nithyaRequestPending === true && (
            <div className="mb-4 rounded-xl border border-primary/30 bg-primary/5 p-4 shadow-sm">
              <p className="font-display text-base font-semibold text-foreground">Nithya Narayaneeyam 2027</p>
              <p className="mt-1 font-sans text-sm text-muted-foreground">
                You asked to join. Your place is not yet confirmed.
              </p>
              <Link to="/support" className="mt-2 inline-block font-sans text-xs text-primary hover:underline">
                Have a question? Contact support
              </Link>
            </div>
          )}
          <OwnParayanamCard />
        </div>
      </section>

      <JourneyHomeFloatingPrompt />

      <section className="container mx-auto px-4 mt-4 relative z-20">
        <UpcomingLiveSessionCard />
      </section>

      <section className="container mx-auto px-4 mt-4 relative z-20">
        <PastLiveSessionsCard />
      </section>


      <section className="container mx-auto px-4 -mt-4 relative z-10 pb-8">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {mainFeatures.map((f, i) => (
            <motion.div
              key={f.path}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 + i * 0.1 }}
            >
              <Link
                to={f.path}
                className="group block rounded-xl border border-border bg-card p-5 shadow-md transition-all hover:shadow-gold hover:-translate-y-1"
              >
                <div className="mb-3 flex h-10 w-10 items-center justify-center rounded-lg bg-gradient-peacock">
                  <f.icon className="h-5 w-5 text-primary-foreground" />
                </div>
                <h3 className="font-display text-base font-semibold text-foreground mb-1 group-hover:text-primary transition-colors">
                  {f.title}
                </h3>
                <p className="text-xs text-muted-foreground font-sans">{f.desc}</p>
              </Link>
            </motion.div>
          ))}
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.4 }}>
            <button
              onClick={() => setShowMore(!showMore)}
              className="w-full text-left group block rounded-xl border border-border bg-card p-5 shadow-md transition-all hover:shadow-gold hover:-translate-y-1"
            >
              <div className="mb-3 flex h-10 w-10 items-center justify-center rounded-lg bg-gradient-peacock">
                <MoreHorizontal className="h-5 w-5 text-primary-foreground" />
              </div>
              <h3 className="font-display text-base font-semibold text-foreground mb-1 group-hover:text-primary transition-colors">
                More
              </h3>
              <p className="text-xs text-muted-foreground font-sans">Explore more features</p>
            </button>
          </motion.div>
        </div>

        <AnimatePresence>
          {showMore && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: "auto", opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              className="overflow-hidden mt-4"
            >
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {moreFeatures.map((f, i) => (
                  <motion.div
                    key={f.path}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: i * 0.05 }}
                  >
                    {canOpenPath(f.path, { isMember, progressAccess, memberOnlyPaths }) ? (
                      <Link
                        to={f.path}
                        className="group block rounded-xl border border-border bg-card p-5 shadow-md transition-all hover:shadow-gold hover:-translate-y-1"
                      >
                        <div className="mb-3 flex h-10 w-10 items-center justify-center rounded-lg bg-gradient-peacock">
                          <f.icon className="h-5 w-5 text-primary-foreground" />
                        </div>
                        <h3 className="font-display text-base font-semibold text-foreground mb-1 group-hover:text-primary transition-colors">
                          {f.title}
                        </h3>
                        <p className="text-xs text-muted-foreground font-sans">{f.desc}</p>
                      </Link>
                    ) : (
                      <div
                        aria-disabled="true"
                        className="relative block rounded-xl border border-border bg-card p-5 shadow-md opacity-50 cursor-not-allowed select-none"
                      >
                        <Lock className="absolute right-4 top-4 h-4 w-4 text-muted-foreground" aria-hidden="true" />
                        <div className="mb-3 flex h-10 w-10 items-center justify-center rounded-lg bg-gradient-peacock">
                          <f.icon className="h-5 w-5 text-primary-foreground" />
                        </div>
                        <h3 className="font-display text-base font-semibold text-foreground mb-1">{f.title}</h3>
                        <p className="text-xs text-muted-foreground font-sans">{f.desc}</p>
                      </div>
                    )}
                  </motion.div>
                ))}
              </div>
            </motion.div>
          )}
        </AnimatePresence>

      </section>

      <section className="container mx-auto px-4 pb-16">
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.9 }}
          className="rounded-xl border border-border bg-card overflow-hidden"
        >
          <button
            onClick={() => setShowAbout(!showAbout)}
            className="w-full flex items-center justify-between p-6 text-left hover:bg-muted/50 transition-colors"
          >
            <div>
              <h2 className="font-display text-2xl font-bold text-foreground">About Narayaneeyam</h2>
              <p className="text-sm text-muted-foreground font-sans mt-1">Your Gateway to Divine Grace</p>
            </div>
            {showAbout ? (
              <ChevronUp className="h-5 w-5 text-muted-foreground" />
            ) : (
              <ChevronDown className="h-5 w-5 text-muted-foreground" />
            )}
          </button>
          <AnimatePresence>
            {showAbout && (
              <motion.div
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: "auto", opacity: 1 }}
                exit={{ height: 0, opacity: 0 }}
                className="overflow-hidden"
              >
                <div className="px-6 pb-6 space-y-6 font-sans text-foreground">
                  <div>
                    <h3 className="font-display text-lg font-semibold mb-2">Introduction</h3>
                    <p className="text-sm leading-relaxed text-muted-foreground">
                      The Narayaneeyam, composed by the saint-poet Melpathur Narayana Bhattathiri, is a magnificent
                      1034-verse condensation of the Srimad Bhagavatam. It is not just a masterpiece of Sanskrit poetry;
                      it is a powerful Anugraha Grantha—a book of blessings.
                    </p>
                  </div>
                  <div className="rounded-xl bg-gradient-peacock p-6 text-center">
                    <p className="font-display text-lg text-primary-foreground italic mb-2">
                      "Agre Paśyāmi" — "I see Him before me."
                    </p>
                    <p className="text-sm text-gold-light">
                      Like Bhattathiri, may you find the vision of the Lord through these verses.
                    </p>
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </motion.div>
      </section>
    </div>
  );
}
