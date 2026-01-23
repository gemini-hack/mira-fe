"use client";

import { ReactNode, useState } from "react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { useAuthBootstrap } from "./hooks/use-auth-bootstrap";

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
    <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
  );
}
