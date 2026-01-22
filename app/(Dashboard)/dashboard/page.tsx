"use client";

import { useAuthStore } from "@/app/stores/auth-store";
import { useLogout } from "@/app/hooks/use-auth";
import Button from "@/components/ui/button";

export default function Dashboard() {
  const user = useAuthStore((state) => state.user);
  const logoutMutation = useLogout();

  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-gray-50">
      <h1 className="text-3xl font-bold mb-4">Welcome, {user?.id}</h1>
      <p className="text-gray-700 mb-6">You are logged in!</p>
      <Button
        onClick={() => logoutMutation.mutate()}
        isLoading={logoutMutation.isPending}
      >
        Logout
      </Button>
    </div>
  );
}
