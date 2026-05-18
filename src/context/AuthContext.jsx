import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { supabase } from "../lib/supabaseClient";

const AuthContext = createContext(null);

const ADMIN_EMAILS = ["josephaikenya@gmail.com", "mugendievans10@gmail.com"];

function normalizeEmail(email) {
  return String(email || "").trim().toLowerCase();
}

function getRoleFromEmail(email) {
  return ADMIN_EMAILS.includes(normalizeEmail(email)) ? "admin" : "member";
}

function getDisplayName(authUser, profile) {
  const email = normalizeEmail(authUser?.email);
  const metadata = authUser?.user_metadata || {};

  return (
    profile?.full_name ||
    metadata.full_name ||
    metadata.name ||
    metadata.display_name ||
    email?.split("@")[0] ||
    "Joseph AI Member"
  );
}

function formatUser(authUser, profile = null) {
  if (!authUser) return null;

  const email = normalizeEmail(authUser.email);
  const metadata = authUser.user_metadata || {};
  const appMetadata = authUser.app_metadata || {};
  const role = getRoleFromEmail(email);

  return {
    id: authUser.id,
    fullName: getDisplayName(authUser, profile),
    email,
    phone: profile?.phone || authUser.phone || metadata.phone || "",
    avatarUrl: profile?.avatar_url || metadata.avatar_url || metadata.picture || "",
    provider: appMetadata.provider || "google",
    role,
    idNumber: profile?.id_number || "",
    country: profile?.country || "Kenya",
    county: profile?.county || "",
    constituency: profile?.constituency || "",
    ward: profile?.ward || "",
    createdAt: profile?.created_at || authUser.created_at || null,
    updatedAt: profile?.updated_at || authUser.updated_at || null,
    lastSignInAt: authUser.last_sign_in_at || null,
  };
}

async function fetchProfile(userId) {
  const { data, error } = await supabase
    .from("profiles")
    .select("*")
    .eq("id", userId)
    .maybeSingle();

  if (error) throw error;
  return data;
}

async function upsertProfile(authUser) {
  if (!authUser) return null;

  const email = normalizeEmail(authUser.email);
  const metadata = authUser.user_metadata || {};
  const existingProfile = await fetchProfile(authUser.id);

  const payload = {
    id: authUser.id,
    full_name:
      existingProfile?.full_name ||
      metadata.full_name ||
      metadata.name ||
      metadata.display_name ||
      email?.split("@")[0] ||
      "Joseph AI Member",
    email,
    avatar_url:
      existingProfile?.avatar_url || metadata.avatar_url || metadata.picture || "",
    role: getRoleFromEmail(email),
    phone: existingProfile?.phone || null,
    id_number: existingProfile?.id_number || null,
    country: existingProfile?.country || "Kenya",
    county: existingProfile?.county || null,
    constituency: existingProfile?.constituency || null,
    ward: existingProfile?.ward || null,
    updated_at: new Date().toISOString(),
  };

  const { data, error } = await supabase
    .from("profiles")
    .upsert(payload, { onConflict: "id" })
    .select()
    .single();

  if (error) throw error;
  return data;
}

export function AuthProvider({ children }) {
  const mountedRef = useRef(true);

  const [user, setUser] = useState(null);
  const [session, setSession] = useState(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [authError, setAuthError] = useState("");

  async function hydrateSession(nextSession) {
    if (!nextSession?.user) {
      setSession(null);
      setUser(null);
      return null;
    }

    setSession(nextSession);

    try {
      const profile = await upsertProfile(nextSession.user);
      if (!mountedRef.current) return null;

      const formattedUser = formatUser(nextSession.user, profile);
      setUser(formattedUser);
      setAuthError("");

      return formattedUser;
    } catch (error) {
      console.error("Joseph AI profile sync failed:", error);
      if (!mountedRef.current) return null;

      const fallbackUser = formatUser(nextSession.user, null);
      setUser(fallbackUser);
      setAuthError(error.message || "Profile sync failed, but login is active.");

      return fallbackUser;
    }
  }

  useEffect(() => {
    mountedRef.current = true;

    async function bootAuth() {
      try {
        setAuthLoading(true);
        setAuthError("");

        const { data, error } = await supabase.auth.getSession();
        if (error) throw error;

        await hydrateSession(data?.session || null);
      } catch (error) {
        console.error("Joseph AI auth boot failed:", error);

        if (mountedRef.current) {
          setSession(null);
          setUser(null);
          setAuthError(error.message || "Failed to load login session.");
        }
      } finally {
        if (mountedRef.current) setAuthLoading(false);
      }
    }

    bootAuth();

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((event, nextSession) => {
      if (event === "SIGNED_OUT") {
        setSession(null);
        setUser(null);
        setAuthError("");
        setAuthLoading(false);
        return;
      }

      setSession(nextSession || null);

      setTimeout(async () => {
        try {
          await hydrateSession(nextSession);
        } finally {
          if (mountedRef.current) setAuthLoading(false);
        }
      }, 0);
    });

    return () => {
      mountedRef.current = false;
      subscription?.unsubscribe();
    };
  }, []);

  async function loginWithGoogle() {
    try {
      setAuthLoading(true);
      setAuthError("");

      const redirectTo = `${window.location.origin}/dashboard`;

      const { data, error } = await supabase.auth.signInWithOAuth({
        provider: "google",
        options: {
          redirectTo,
          queryParams: {
            access_type: "offline",
            prompt: "select_account consent",
          },
        },
      });

      if (error) throw error;
      return data;
    } catch (error) {
      console.error("Joseph AI Google login failed:", error);
      setAuthError(error.message || "Google login failed.");
      setAuthLoading(false);
      throw error;
    }
  }

  async function logout() {
    try {
      setAuthLoading(true);
      setAuthError("");

      const { error } = await supabase.auth.signOut();
      if (error) throw error;

      setSession(null);
      setUser(null);
    } catch (error) {
      console.error("Joseph AI logout failed:", error);
      setAuthError(error.message || "Logout failed.");
      throw error;
    } finally {
      setAuthLoading(false);
    }
  }

  async function refreshUser() {
    if (!session?.user) return null;

    const profile = await upsertProfile(session.user);
    const nextUser = formatUser(session.user, profile);

    setUser(nextUser);
    return nextUser;
  }

  async function updateProfile(payload) {
    if (!user?.id) throw new Error("No logged-in user found.");

    const profilePayload = {
      id: user.id,
      full_name: payload.fullName || user.fullName,
      email: user.email,
      phone: payload.phone || user.phone || null,
      avatar_url: payload.avatarUrl || user.avatarUrl || "",
      role: getRoleFromEmail(user.email),
      id_number: payload.idNumber || user.idNumber || null,
      country: payload.country || user.country || "Kenya",
      county: payload.county || user.county || null,
      constituency: payload.constituency || user.constituency || null,
      ward: payload.ward || user.ward || null,
      updated_at: new Date().toISOString(),
    };

    const { data: profile, error } = await supabase
      .from("profiles")
      .upsert(profilePayload, { onConflict: "id" })
      .select()
      .single();

    if (error) {
      setAuthError(error.message || "Failed to update profile.");
      throw error;
    }

    const nextUser = {
      ...user,
      fullName: profile.full_name,
      phone: profile.phone || "",
      avatarUrl: profile.avatar_url || "",
      role: getRoleFromEmail(user.email),
      idNumber: profile.id_number || "",
      country: profile.country || "Kenya",
      county: profile.county || "",
      constituency: profile.constituency || "",
      ward: profile.ward || "",
      updatedAt: profile.updated_at,
    };

    setUser(nextUser);
    return nextUser;
  }

  const value = useMemo(
    () => ({
      user,
      session,
      authLoading,
      authError,
      isAuthenticated: Boolean(user && session),
      isAdmin: user?.role === "admin",
      adminEmails: ADMIN_EMAILS,
      loginWithGoogle,
      logout,
      refreshUser,
      updateProfile,
    }),
    [user, session, authLoading, authError]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error("useAuth must be used inside AuthProvider");
  return context;
}