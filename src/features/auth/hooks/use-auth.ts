"use client";

import { useCallback, useEffect, useState } from "react";
import { onAuthStateChanged, type User } from "firebase/auth";
import { auth } from "@/lib/firebaseClient";

interface AuthUser {
  uid: string;
  email: string | null;
  fullName: string | null;
  institutionId: string | null;
  career: string | null;
  campus: string | null;
  role: string | null;
  status: string | null;
}

interface UseAuthReturn {
  user: AuthUser | null;
  firebaseUser: User | null;
  isLoading: boolean;
  signOut: () => Promise<void>;
}

export function useAuth(): UseAuthReturn {
  const [firebaseUser, setFirebaseUser] = useState<User | null>(null);
  const [user, setUser] = useState<AuthUser | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (fbUser: User | null) => {
      setFirebaseUser(fbUser);

      if (fbUser) {
        try {
          const res = await fetch("/api/user/me", { credentials: "include" });
          if (res.ok) {
            const data = await res.json();
            setUser({
              uid: data.uid,
              email: data.email,
              fullName: data.fullName,
              institutionId: data.institutionId,
              career: data.career,
              campus: data.campus,
              role: data.role,
              status: data.status,
            });

            if (data.role === "admin" || data.role === "superadmin") {
              const currentPath = window.location.pathname;
              const studentRoutes = [
                "/dashboard",
                "/onboarding",
                "/resources",
                "/campus",
                "/chatbot",
                "/profile",
              ];

              if (studentRoutes.some((route) => currentPath.startsWith(route))) {
                window.location.href = "/admin";
              }
            }
          } else {
            setUser(null);
          }
        } catch {
          setUser(null);
        }
      } else {
        setUser(null);
      }

      setIsLoading(false);
    });

    return () => unsubscribe();
  }, []);

  const signOut = useCallback(async () => {
    try {
      setUser(null);
      setFirebaseUser(null);

      await fetch("/api/auth/session", { method: "DELETE", credentials: "include" });
      const { signOut: fbSignOut } = await import("firebase/auth");
      await fbSignOut(auth);
    } catch (error) {
      console.error("[signOut] error:", error);
    } finally {
      window.location.href = "/login";
    }
  }, []);

  const INACTIVITY_TIMEOUT = 30 * 60 * 1000;

  useEffect(() => {
    let timer: ReturnType<typeof setTimeout>;

    const resetTimer = () => {
      clearTimeout(timer);
      timer = setTimeout(() => {
        if (user) void signOut();
      }, INACTIVITY_TIMEOUT);
    };

    const events = ["mousedown", "mousemove", "keydown", "scroll", "touchstart", "click"];

    if (user) {
      events.forEach((e) => window.addEventListener(e, resetTimer));
      resetTimer();
    }

    return () => {
      clearTimeout(timer);
      events.forEach((e) => window.removeEventListener(e, resetTimer));
    };
  }, [user, signOut]);

  return { user, firebaseUser, isLoading, signOut };
}
