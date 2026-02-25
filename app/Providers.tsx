"use client";

import { ReactNode, useState } from "react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { useAuthBootstrap } from "./hooks/use-auth-bootstrap";
import { Toaster } from "react-hot-toast";
import { Toaster as SonnerToaster } from "sonner";
import VoiceAgent from "@/components/voice/VoiceAgent";

export default function Providers({ children }: { children: ReactNode }) {
  const [queryClient] = useState(
    () =>
      new QueryClient({
        defaultOptions: {
          queries: {
            retry: 1,
            refetchOnWindowFocus: false,
          },
          mutations: {
            retry: 0,
          },
        },
      })
  );

  /**
   * Bootstraps auth from refresh token cookie on first load
   */
  useAuthBootstrap();

  return (
    <QueryClientProvider client={queryClient}>
      {children}
      <VoiceAgent />
      <Toaster position="top-right" />
      <SonnerToaster position="top-right" richColors />
    </QueryClientProvider>
  );
}
