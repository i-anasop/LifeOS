"use client";

import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { useEffect, useState } from "react";
import { useKeyStore } from "@/lib/encryption/key-store";
import { useDailyReminder } from "@/lib/reminders";
import { useThemeStore } from "@/lib/theme";

export function Providers({ children }: { children: React.ReactNode }) {
  const [queryClient] = useState(
    () =>
      new QueryClient({
        defaultOptions: {
          queries: { staleTime: 30_000, retry: 1 },
        },
      }),
  );

  // Restore the E2EE key from sessionStorage once per load
  const restore = useKeyStore((s) => s.restore);
  useEffect(() => {
    void restore();
  }, [restore]);

  // Sync the theme store with the class set pre-hydration
  const hydrateTheme = useThemeStore((s) => s.hydrate);
  useEffect(() => {
    hydrateTheme();
  }, [hydrateTheme]);

  // Daily logging reminder (fires while the app is open)
  useDailyReminder();

  return (
    <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
  );
}
