"use client";

import { useAuthStore } from "@/app/stores/auth-store";
import { useRouter } from "next/navigation";
import { useEffect, useSyncExternalStore } from "react";

// This is a simple subscriber to the browser's mounting state
const subscribe = (callback: () => void) => {
  window.addEventListener("storage", callback);
  return () => window.removeEventListener("storage", callback);
};

export default function ProtectedRoute({
  children,
}: {
  children: React.ReactNode;
}) {
  const user = useAuthStore((state) => state.user);
  const router = useRouter();

  // useSyncExternalStore is the React-recommended way to handle
  // external state (like localStorage) to avoid cascading render errors.
  const isHydrated = useSyncExternalStore(
    subscribe,
    () => true, // Client value
    () => false // Server value (Initial)
  );

  useEffect(() => {
    // Only attempt redirect once the client has "hydrated"
    if (isHydrated && !user) {
      router.push("/login");
    }
  }, [user, isHydrated, router]);

  // 1. If we are still on the server or just mounted, show the Mira loader
  if (!isHydrated) {
    return (
      <div className="min-h-screen bg-[#F8F9FC] flex flex-col items-center justify-center">
        <div className="relative flex items-center justify-center">
          <div className="h-12 w-12 rounded-full border-4 border-gray-200 border-t-[#1A237E] animate-spin" />
          <div className="absolute text-[10px] font-bold text-[#1A237E]">M</div>
        </div>
        <p className="mt-4 text-sm font-medium text-gray-400 animate-pulse">
          Securing session...
        </p>
      </div>
    );
  }

  // 2. If hydrated but no user, stay on the loader while router redirects
  if (!user) {
    return null;
  }

  // 3. User is authenticated and store is ready
  return <>{children}</>;
}
