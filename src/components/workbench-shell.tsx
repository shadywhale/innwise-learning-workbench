import { useEffect, useState } from "react";
import {
  Bell,
  BookOpen,
  ClipboardList,
  Compass,
  Library,
  Sparkles,
  Workflow,
} from "lucide-react";
import { Link, Outlet, useNavigate, useRouterState } from "@tanstack/react-router";
import { supabase } from "@/lib/supabase";
import { getCurrentProfile, roleHome, type Profile } from "@/lib/auth";

const navigation = [
  { label: "Sprint Board", to: "/", icon: Workflow },
  { label: "SME Intake", to: "/intake", icon: ClipboardList },
  { label: "AI Studio", to: "/studio", icon: Sparkles },
  { label: "Library", to: "/library", icon: Library },
  { label: "Field View", to: "/field", icon: Compass },
  { label: "Leadership", to: "/leadership", icon: BookOpen },
] as const;

export function WorkbenchShell() {
  const pathname = useRouterState({ select: (state) => state.location.pathname });
  const navigate = useNavigate();
  const [hydrated, setHydrated] = useState(false);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [authLoading, setAuthLoading] = useState(true);
  useEffect(() => {
    setHydrated(true);
    if (!supabase) {
      setAuthLoading(false);
      return;
    }
    let active = true;
    const withTimeout = async <T,>(promise: Promise<T>, timeoutMs = 5000): Promise<T> => {
      let timeoutId: ReturnType<typeof setTimeout> | undefined;
      const timeout = new Promise<T>((_, reject) => {
        timeoutId = setTimeout(() => reject(new Error("Authentication timed out.")), timeoutMs);
      });
      try {
        return await Promise.race([promise, timeout]);
      } finally {
        if (timeoutId) clearTimeout(timeoutId);
      }
    };
    const resolveSession = async () => {
      try {
        const { data } = await withTimeout(supabase.auth.getSession());
        if (!active) return;
        if (!data.session) {
          setProfile(null);
          setAuthLoading(false);
          if (pathname !== "/login" && pathname !== "/signup") {
            await navigate({ to: "/login", replace: true });
          }
          return;
        }
        const nextProfile = await withTimeout(getCurrentProfile(data.session.user));
        if (!active) return;
        if (!nextProfile || nextProfile.is_active === false) {
          await withTimeout(supabase.auth.signOut());
          setProfile(null);
          if (pathname !== "/login" && pathname !== "/signup") {
            await navigate({ to: "/login", replace: true });
          }
        } else {
          setProfile(nextProfile);
          const allowed =
            nextProfile.role === "admin"
              ? [
                  "/",
                  "/intake",
                  "/studio",
                  "/library",
                  "/field",
                  "/leadership",
                  "/sprints",
                  "/settings",
                  "/profile",
                ]
              : nextProfile.role === "sme"
                ? ["/", "/intake", "/studio", "/library", "/sprints", "/profile"]
                : nextProfile.role === "director"
                  ? ["/", "/intake", "/library", "/leadership", "/sprints", "/profile"]
                  : ["/field", "/library", "/profile"];
          if (
            pathname !== "/login" &&
            pathname !== "/signup" &&
            !allowed.includes(pathname)
          ) {
            await navigate({ to: roleHome(nextProfile.role), replace: true });
          }
        }
      } catch {
        setProfile(null);
        setAuthLoading(false);
        if (pathname !== "/login" && pathname !== "/signup") {
          await navigate({ to: "/login", replace: true });
        }
      } finally {
        if (active) setAuthLoading(false);
      }
    };
    void resolveSession();
    const { data: listener } = supabase.auth.onAuthStateChange((_event, session) => {
      if (!session) {
        setProfile(null);
        if (pathname !== "/login") void navigate({ to: "/login", replace: true });
      }
    });
    return () => {
      active = false;
      listener.subscription.unsubscribe();
    };
  }, [navigate, pathname]);

  if (pathname === "/login" || pathname === "/signup") {
    return <Outlet />;
  }

  if (authLoading) {
    return <div className="auth-loading">Loading workspace…</div>;
  }

  const visibleNavigation = navigation.filter((item) => {
    if (profile?.role === "field_learner") return item.to === "/field" || item.to === "/library";
    if (profile?.role === "sme") return item.to !== "/settings" && item.to !== "/leadership";
    if (profile?.role === "director")
      return (
        item.to === "/" ||
        item.to === "/library" ||
        item.to === "/leadership" ||
        item.to === "/intake" ||
        item.to === "/sprints"
      );
    return true;
  });
  return (
    <div className="workbench-frame" data-testid={hydrated ? "workbench-ready" : undefined}>
      <header className="topbar">
        <div className="topbar-inner">
          <Link to="/" className="brand-lockup" aria-label="AvantStay Learning Workbench home">
            <span className="brand-word">AvantStay</span>
            <span className="brand-product">LEARNING OS</span>
          </Link>
          <nav className="primary-nav" aria-label="Main navigation">
            {visibleNavigation.map((item) => {
              const Icon = item.icon;
              const active =
                pathname === item.to || (item.to === "/" && pathname === "/sprints");
              return (
                <Link
                  key={item.to}
                  to={item.to}
                  aria-label={item.label}
                  className={`nav-link${active ? " nav-link-active" : ""}`}
                  aria-current={active ? "page" : undefined}
                >
                  <Icon size={14} strokeWidth={1.8} aria-hidden="true" />
                  <span>{item.label}</span>
                </Link>
              );
            })}
          </nav>
          <div className="topbar-tools">
            <button
              type="button"
              className="icon-button notification-button"
              aria-label="Notifications"
            >
              <Bell size={17} />
              <span />
            </button>
            <button
              type="button"
              className="icon-button profile-at-button"
              aria-label="Open profile"
              onClick={() => {
                void navigate({ to: "/profile" });
              }}
            >
              <span className="profile-avatar">AT</span>
            </button>
          </div>
        </div>
      </header>
      <main className="app-main">
        <Outlet />
      </main>
    </div>
  );
}
