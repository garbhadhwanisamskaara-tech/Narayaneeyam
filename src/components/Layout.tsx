import { Link, useLocation, useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import {
  LayoutDashboard,
  Mic,
  Headphones,
  BarChart3,
  X,
  LogIn,
  LogOut,
  User,
  Sun,
  Moon,
  LifeBuoy,
  Users,
  CreditCard,
  SlidersHorizontal,
  ChevronDown,
  Shield,
} from "lucide-react";

import { useState, useEffect } from "react";
import logoImg from "@/assets/logo.png";
import { useAuth } from "@/contexts/AuthContext";
import BottomNav from "@/components/BottomNav";
import RequireAccess from "@/components/RequireAccess";
import NotificationBell from "@/components/NotificationBell";
import SubscriptionBanner from "@/components/SubscriptionBanner";
import PwaInstallBanner from "@/components/PwaInstallBanner";
import PaidParayanamBadge from "@/components/PaidParayanamBadge";
import { useNithyaRegistration } from "@/hooks/useNithyaRegistration";
import { SUBSCRIPTION_ENABLED } from "@/config/features";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

const navItems = [
  { path: "/", label: "Home", icon: LayoutDashboard },
  { path: "/chant", label: "Chant", icon: Mic },
  { path: "/podcast", label: "Listen", icon: Headphones },
  { path: "/progress", label: "Progress", icon: BarChart3 },
];

export default function Layout({ children }: { children: React.ReactNode }) {
  const location = useLocation();
  const navigate = useNavigate();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [isDark, setIsDark] = useState(() => {
    if (typeof window !== "undefined") {
      return document.documentElement.classList.contains("dark") || localStorage.getItem("theme") === "dark";
    }
    return false;
  });
  const { user, displayName, signOut, loading, isEmailVerified, isMember, progressAccess } = useAuth();
  const showNithyaRegistration = useNithyaRegistration(loading ? undefined : user?.id, location.pathname);
  const registrationLine = showNithyaRegistration ? (
    <span className="ml-auto block w-fit whitespace-nowrap rounded-full bg-secondary px-2.5 py-0.5 text-right font-sans text-[12px] lg:text-[13px] font-semibold leading-tight text-peacock">
      ★ Registered for Nithya Narayaneeyam 2027
    </span>
  ) : null;

  const toggleTheme = () => {
    const next = !isDark;
    setIsDark(next);
    document.documentElement.classList.toggle("dark", next);
    localStorage.setItem("theme", next ? "dark" : "light");
  };

  useEffect(() => {
    if (loading) return;
    const path = location.pathname;
    if (path === "/auth" || path === "/reset-password") return;
    if (!user) {
      navigate("/", { replace: true });
      return;
    }
    if (!isEmailVerified && path !== "/verify-email") {
      navigate("/verify-email", { replace: true });
      return;
    }
    // The app is never locked: without full access a user simply keeps the free
    // features (gated screens are handled by RequireAccess).
    if (isEmailVerified && (path === "/verify-email" || path === "/trial-expired")) {
      navigate("/", { replace: true });
    }
  }, [loading, user, isEmailVerified, location.pathname, navigate]);

  useEffect(() => {
    const saved = localStorage.getItem("theme");
    if (saved === "dark") {
      document.documentElement.classList.add("dark");
      setIsDark(true);
    } else {
      document.documentElement.classList.remove("dark");
    }
  }, []);

  // Block rendering until auth state is resolved — never flash protected content
  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary" />
      </div>
    );
  }

  // If not authenticated, render nothing — the useEffect redirect will kick in
  if (!user) {
    return null;
  }

  return (
    <div className="min-h-screen bg-background">
      <header className="sticky top-0 z-50 bg-gradient-peacock shadow-peacock">
        <div className="container mx-auto flex items-center justify-between px-3 sm:px-4 py-2 lg:py-3 min-w-0">
          <Link to="/" className="flex items-center gap-2 lg:gap-3 min-w-0 flex-1">
            <img
              src={logoImg}
              alt="Narayaneeyam Logo"
              className="h-8 w-8 lg:h-10 lg:w-10 rounded-full object-cover flex-shrink-0 bg-transparent"
            />
            <div className="min-w-0 flex-1">
              <h1 className="font-display text-sm lg:text-lg font-semibold text-primary-foreground leading-tight truncate">
                Sriman Narayaneeyam
              </h1>
              <p className="text-[10px] lg:text-xs text-gold-light font-sans hidden sm:block">
                Learn · Chant · Listen · Grow
              </p>
            </div>
          </Link>

          <nav className="hidden lg:flex items-center gap-1">
            {navItems.filter((item) => item.path !== "/progress" || progressAccess).map((item) => {
              const isActive = location.pathname === item.path;
              return (
                <Link
                  key={item.path}
                  to={item.path}
                  className={`relative flex items-center gap-2 px-3 py-2 text-sm font-sans transition-colors ${isActive ? "text-secondary font-semibold" : "text-primary-foreground/70 hover:text-primary-foreground"}`}
                >
                  <item.icon className="h-4 w-4" />
                  {item.label}
                  {isActive && (
                    <motion.div
                      layoutId="nav-underline"
                      className="absolute bottom-0 left-2 right-2 h-0.5 rounded-full bg-secondary"
                      transition={{ type: "spring", bounce: 0.2, duration: 0.6 }}
                    />
                  )}
                </Link>
              );
            })}
          </nav>

          <div className="hidden lg:flex items-center gap-3">
            {user && <NotificationBell />}

            <button
              type="button"
              onClick={toggleTheme}
              className="flex items-center justify-center rounded-lg p-2 text-primary-foreground/70 hover:text-primary-foreground transition-colors"
              title={isDark ? "Morning Mode" : "Night Mode"}
            >
              {isDark ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
            </button>
            {!loading && user ? (
              <div className="relative">
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <button
                    type="button"
                    className="flex items-center gap-2 rounded-lg bg-primary-foreground/10 px-3 py-1.5 text-primary-foreground transition-colors hover:bg-primary-foreground/15"
                    title="Account menu"
                  >
                    <div className="relative flex-shrink-0">
                      <div className="flex h-7 w-7 items-center justify-center rounded-full bg-secondary text-secondary-foreground">
                        <User className="h-4 w-4" />
                      </div>
                      <div className="absolute -bottom-1 -right-1">
                        <PaidParayanamBadge />
                      </div>
                    </div>
                    <span className="text-sm font-sans font-medium max-w-[120px] truncate">{displayName}</span>
                    <ChevronDown className="h-4 w-4 text-primary-foreground/70" />
                  </button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="min-w-[180px]">
                  <DropdownMenuItem asChild className="cursor-pointer">
                    <Link to="/preferences">
                      <SlidersHorizontal className="mr-2 h-4 w-4" />
                      My Preferences
                    </Link>
                  </DropdownMenuItem>
                  {(isMember || progressAccess) && (
                    <DropdownMenuItem asChild className="cursor-pointer">
                      <Link to="/groups">
                        <Users className="mr-2 h-4 w-4" />
                        My Groups
                      </Link>
                    </DropdownMenuItem>
                  )}
                  {SUBSCRIPTION_ENABLED && (
                    <DropdownMenuItem asChild className="cursor-pointer">
                      <Link to="/subscribe">
                        <CreditCard className="mr-2 h-4 w-4" />
                        Subscription
                      </Link>
                    </DropdownMenuItem>
                  )}
                  <DropdownMenuSeparator />
                  <DropdownMenuItem asChild className="cursor-pointer">
                    <Link to="/support">
                      <LifeBuoy className="mr-2 h-4 w-4" />
                      Help & Support
                    </Link>
                  </DropdownMenuItem>
                  <DropdownMenuItem asChild className="cursor-pointer">
                    <Link to="/privacy">
                      <Shield className="mr-2 h-4 w-4" />
                      Privacy Policy
                    </Link>
                  </DropdownMenuItem>
                  <DropdownMenuItem onClick={() => signOut()} className="cursor-pointer">
                    <LogOut className="mr-2 h-4 w-4" />
                    Sign Out
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
              </div>
            ) : !loading ? (
              <Link
                to="/auth"
                className="flex items-center gap-2 rounded-lg bg-secondary/90 px-4 py-2 text-sm font-sans font-semibold text-secondary-foreground hover:bg-secondary transition-colors"
              >
                <LogIn className="h-4 w-4" /> Sign In
              </Link>
            ) : null}
          </div>

          <div className="lg:hidden flex items-center gap-2 flex-shrink-0">
            {!loading && user && <NotificationBell />}
            {!loading && user && (
              <div className="relative">
                <button
                  type="button"
                  onClick={() => setMobileOpen(!mobileOpen)}
                  className="flex h-8 w-8 items-center justify-center rounded-full bg-secondary text-secondary-foreground text-xs font-bold transition-transform"
                  title="Account menu"
                >
                  {mobileOpen ? <X className="h-4 w-4" /> : (displayName?.[0] ?? "U").toUpperCase()}
                </button>
                {!mobileOpen && (
                  <div className="absolute -bottom-1 -right-1">
                    <PaidParayanamBadge />
                  </div>
                )}
              </div>
            )}
          </div>
        </div>

        {registrationLine && (
          <div className="container mx-auto px-3 sm:px-4 pb-2">
            {registrationLine}
          </div>
        )}

        {mobileOpen && (
          <motion.nav
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            className="lg:hidden border-t border-primary-foreground/10 px-4 pb-4 max-h-[calc(100vh-3.5rem)] overflow-y-auto overscroll-contain"
          >
            <button
              type="button"
              onClick={toggleTheme}
              className="flex items-center gap-3 rounded-lg px-3 py-3 text-sm font-sans text-primary-foreground/70"
            >
              {isDark ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
              {isDark ? "Morning Mode" : "Night Mode"}
            </button>
            <div className="mt-2 pt-2 border-t border-primary-foreground/10">
              {user ? (
                <>
                  <Link
                    to="/preferences"
                    onClick={() => setMobileOpen(false)}
                    className="flex items-center gap-3 rounded-lg px-3 py-3 text-sm font-sans text-primary-foreground/70"
                  >
                    <SlidersHorizontal className="h-4 w-4" /> My Preferences
                  </Link>
                  {(isMember || progressAccess) && (
                    <Link
                      to="/groups"
                      onClick={() => setMobileOpen(false)}
                      className="flex items-center gap-3 rounded-lg px-3 py-3 text-sm font-sans text-primary-foreground/70"
                    >
                      <Users className="h-4 w-4" /> My Groups
                    </Link>
                  )}
                  {SUBSCRIPTION_ENABLED && (
                    <Link
                      to="/subscribe"
                      onClick={() => setMobileOpen(false)}
                      className="flex items-center gap-3 rounded-lg px-3 py-3 text-sm font-sans text-primary-foreground/70"
                    >
                      <CreditCard className="h-4 w-4" /> Subscription
                    </Link>
                  )}

                  <div className="my-1 border-t border-primary-foreground/10" />
                  <Link
                    to="/support"
                    onClick={() => setMobileOpen(false)}
                    className="flex items-center gap-3 rounded-lg px-3 py-3 text-sm font-sans text-primary-foreground/70"
                  >
                    <LifeBuoy className="h-4 w-4" /> Help & Support
                  </Link>
                  <Link
                    to="/privacy"
                    onClick={() => setMobileOpen(false)}
                    className="flex items-center gap-3 rounded-lg px-3 py-3 text-sm font-sans text-primary-foreground/70"
                  >
                    <Shield className="h-4 w-4" /> Privacy Policy
                  </Link>

                  <div className="flex items-center gap-2 px-3 py-3">
                    <User className="h-4 w-4 text-secondary" />
                    <span className="text-sm font-sans text-primary-foreground">{displayName}</span>
                  </div>
                  <div className="my-1 border-t border-primary-foreground/10" />
                  <button
                    type="button"
                    onClick={() => {
                      void signOut();
                      setMobileOpen(false);
                    }}
                    className="flex w-full items-center gap-3 rounded-lg px-3 py-3 text-sm font-sans font-semibold text-secondary"
                  >
                    <LogOut className="h-4 w-4" /> Sign Out
                  </button>
                </>
              ) : (
                <Link
                  to="/auth"
                  onClick={() => setMobileOpen(false)}
                  className="flex items-center gap-3 rounded-lg px-3 py-3 text-sm font-sans text-secondary"
                >
                  <LogIn className="h-4 w-4" /> Sign In / Sign Up
                </Link>
              )}
            </div>
          </motion.nav>
        )}
      </header>

      <SubscriptionBanner />
      <PwaInstallBanner />
      <main className="pb-16 lg:pb-0">
        <RequireAccess>{children}</RequireAccess>
      </main>
      <BottomNav />
    </div>
  );
}
