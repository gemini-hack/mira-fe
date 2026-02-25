"use client";

import { useAuthStore } from "@/app/stores/auth-store";
import { useRouter } from "next/navigation";
import { useEffect } from "react";

export default function ProtectedRoute({
  children,
}: {
  children: React.ReactNode;
}) {
  const user = useAuthStore((state) => state.user);
  const accessToken = useAuthStore((state) => state.accessToken);
  const hasHydrated = useAuthStore((state) => state._hasHydrated);
  const router = useRouter();

  useEffect(() => {
    // Only redirect once zustand has finished hydrating from localStorage
    if (hasHydrated && (!user || !accessToken)) {
      router.push("/login");
    } else if (hasHydrated && user && accessToken) {
    }
  }, [user, accessToken, hasHydrated, router]);

  // Show loader while zustand is hydrating from localStorage
  if (!hasHydrated) {
    return (
      <div className="min-h-screen bg-[#F8F9FC] flex flex-col items-center justify-center gap-4">
        {/* <div className="relative flex items-center justify-center w-10 h-10">
          <div className="absolute inset-0 rounded-full border-2 border-indigo-100"></div>
          <div className="absolute inset-0 rounded-full border-2 border-indigo-600 border-t-transparent animate-spin"></div>
        </div> */}
        <p className="text-sm font-medium text-gray-500 animate-pulse">
          Loading session...
        </p>
      </div>
    );
  }

  // Show loader while redirecting to login
  if (!user || !accessToken) {
    return (
      <div className="min-h-screen bg-[#F8F9FC] flex flex-col items-center justify-center gap-4">
        <div className="relative flex items-center justify-center w-10 h-10">
          <div className="absolute inset-0 rounded-full border-2 border-indigo-100" />
          <div className="absolute inset-0 rounded-full border-2 border-indigo-600 border-t-transparent animate-spin" />
        </div>
        <p className="text-sm font-medium text-gray-500 animate-pulse">
          Redirecting to login...
        </p>
      </div>
    );
  }

  // User is authenticated and store is ready
  return <>{children}</>;
}
