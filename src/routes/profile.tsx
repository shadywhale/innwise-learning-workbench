import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useEffect, useState, type FormEvent } from "react";
import { Settings2 } from "lucide-react";
import { supabase } from "@/lib/supabase";
import { getCurrentProfile, roleHome, type Profile } from "@/lib/auth";
import { PageHeading, Panel, SavedNotice } from "@/components/workbench-ui";

export const Route = createFileRoute("/profile")({
  head: () => ({
    meta: [
      { title: "My profile | AvantStay Learning OS" },
      { name: "description", content: "View and update your AvantStay workspace profile." },
    ],
  }),
  component: ProfilePage,
});

function ProfilePage() {
  const navigate = useNavigate();
  const [profile, setProfile] = useState<Profile | null>(null);
  const [fullName, setFullName] = useState("");
  const [preferredLanguage, setPreferredLanguage] = useState("en");
  const [notice, setNotice] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    supabase?.auth.getSession().then(async ({ data }) => {
      if (!active) return;
      if (!data.session) {
        await navigate({ to: "/login", replace: true });
        return;
      }
      try {
        const nextProfile = await getCurrentProfile(data.session.user);
        if (!active) return;
        if (!nextProfile || nextProfile.is_active === false) {
          await supabase?.auth.signOut();
          await navigate({ to: "/login", replace: true });
          return;
        }
        setProfile(nextProfile);
        setFullName(nextProfile.full_name || "");
        setPreferredLanguage(nextProfile.preferred_language || "en");
      } catch (error) {
        setNotice(error instanceof Error ? error.message : "Could not load profile.");
      } finally {
        if (active) setLoading(false);
      }
    });
    return () => {
      active = false;
    };
  }, [navigate]);

  const saveProfile = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!supabase || !profile) return;
    try {
      const { data: sessionData } = await supabase.auth.getSession();
      const user = sessionData.session?.user;
      if (!user) throw new Error("Please sign in again.");
      const { error } = await supabase
        .from("profiles")
        .update({
          full_name: fullName.trim(),
          preferred_language: preferredLanguage,
        })
        .eq("id", user.id);
      if (error) throw error;
      await supabase.auth.updateUser({
        data: {
          full_name: fullName.trim(),
          preferred_language: preferredLanguage,
        },
      });
      setNotice("Profile updated.");
      setProfile((current) =>
        current
          ? {
              ...current,
              full_name: fullName.trim(),
              preferred_language: preferredLanguage,
            }
          : current,
      );
    } catch (error) {
      setNotice(error instanceof Error ? error.message : "Could not update profile.");
    }
  };

  const signOut = async () => {
    if (supabase) {
      try {
        await Promise.race([
          supabase.auth.signOut({ scope: "local" }),
          new Promise((_, reject) =>
            setTimeout(() => reject(new Error("Sign-out timed out.")), 3000),
          ),
        ]);
      } catch {
        // Local sign-out should remain available during provider outages.
      }
      Object.keys(localStorage)
        .filter((key) => key.startsWith("sb-"))
        .forEach((key) => localStorage.removeItem(key));
    }
    await navigate({ to: "/login", replace: true });
  };

  if (loading) {
    return (
      <div className="page-stack">
        <PageHeading
          eyebrow="Account"
          title="My profile"
          description="Loading your workspace profile."
        />
      </div>
    );
  }

  return (
    <div className="page-stack">
      <PageHeading
        eyebrow="Account"
        title="My profile"
        description="View your workspace identity and personal preferences."
        actions={
          <>
            {profile?.role === "admin" ? (
              <button
                type="button"
                className="icon-button profile-settings-button"
                aria-label="Open workspace settings"
                title="Workspace settings"
                onClick={() => navigate({ to: "/settings" })}
              >
                <Settings2 size={17} />
              </button>
            ) : null}
            <button
              type="button"
              className="button button-secondary button-regular"
              onClick={signOut}
            >
              Sign out
            </button>
          </>
        }
      />
      {notice ? <SavedNotice message={notice} /> : null}
      <div className="profile-grid">
        <Panel title="Profile details" subtitle="Your signed-in workspace identity">
          <form className="profile-form" onSubmit={saveProfile}>
            <label className="field-label">
              <span>Full name</span>
              <input value={fullName} onChange={(event) => setFullName(event.target.value)} />
            </label>
            <label className="field-label">
              <span>Email address</span>
              <input value={profile?.email || ""} disabled />
            </label>
            <label className="field-label">
              <span>Preferred language</span>
              <select
                value={preferredLanguage}
                onChange={(event) => setPreferredLanguage(event.target.value)}
              >
                <option value="en">English</option>
                <option value="es">Spanish</option>
                <option value="pt">Portuguese</option>
              </select>
            </label>
            <button type="submit" className="button button-primary button-regular">
              Save profile
            </button>
          </form>
        </Panel>
        <Panel title="Workspace access" subtitle="Your current role and region">
          <dl className="profile-details">
            <div>
              <dt>Role</dt>
              <dd>
                {profile?.role === "admin"
                  ? "Learning admin"
                  : profile?.role === "sme"
                    ? "SME reviewer"
                    : profile?.role === "director"
                      ? "Leadership learner"
                      : "Field learner"}
              </dd>
            </div>
            <div>
              <dt>Region</dt>
              <dd>{profile?.region || "Not assigned"}</dd>
            </div>
            <div>
              <dt>Account status</dt>
              <dd>{profile?.is_active ? "Active" : "Inactive"}</dd>
            </div>
            <div>
              <dt>Home page</dt>
              <dd>{roleHome(profile?.role)}</dd>
            </div>
          </dl>
        </Panel>
      </div>
    </div>
  );
}
