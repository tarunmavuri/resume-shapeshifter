"use client";

import { useEffect } from "react";
import { useAppStore } from "@/lib/store";

/**
 * EC-1.4.3: Rehydrate the Zustand persist store on the client only.
 * This component is mounted inside the RootLayout so it runs on every page.
 */
export default function StoreHydrator() {
  const setHydrated = useAppStore((s) => s.setHydrated);

  useEffect(() => {
    useAppStore.persist.rehydrate();
    setHydrated();
  }, [setHydrated]);

  return null;
}
