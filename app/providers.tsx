"use client";

import { useState, type ReactNode } from "react";
import { QueryClient } from "@tanstack/react-query";
import { PersistQueryClientProvider } from "@tanstack/react-query-persist-client";
import { createSyncStoragePersister } from "@tanstack/query-sync-storage-persister";

const CACHE_MAX_AGE = 24 * 60 * 60 * 1000;

export function Providers({
  children,
}: {
  children: ReactNode;
}) {
  const [queryClient] = useState(
    () =>
      new QueryClient({
        defaultOptions: {
          queries: {
            staleTime: 30_000,
            gcTime: CACHE_MAX_AGE,
            retry: 1,
            refetchOnReconnect: true,
          },
          mutations: {
            retry: 0,
          },
        },
      }),
  );

  const [persister] = useState(() =>
    createSyncStoragePersister({
      storage:
        typeof window !== "undefined"
          ? window.localStorage
          : undefined,
      key: "tdd-shopify-query-cache-v1",
      throttleTime: 1_000,
    }),
  );

  return (
    <PersistQueryClientProvider
      client={queryClient}
      persistOptions={{
        persister,
        maxAge: CACHE_MAX_AGE,
        buster: "tdd-new-arrivals-cache-v1",
        dehydrateOptions: {
          // Persist only this listing query, not every query used by the site.
          shouldDehydrateQuery: (query) =>
            query.state.status === "success" &&
            query.queryKey[0] === "shopify" &&
            query.queryKey[1] === "new-arrivals",
        },
      }}
    >
      {children}
    </PersistQueryClientProvider>
  );
}
