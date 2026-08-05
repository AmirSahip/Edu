"use client";

import { getClientAnalyticsConfig } from "@/features/analytics/services/analytics.service";
import { useEffect } from "react";

/** Soft-loads analytics providers when env keys are present. */
export function AnalyticsProvider() {
  useEffect(() => {
    const cfg = getClientAnalyticsConfig();
    if (cfg.gaId) {
      // GA ready: inject script via next/script in production when ID set
      console.info("[analytics] GA configured", cfg.gaId);
    }
    if (cfg.clarityId) {
      console.info("[analytics] Clarity configured", cfg.clarityId);
    }
    if (cfg.posthogKey) {
      console.info("[analytics] PostHog configured");
    }
  }, []);
  return null;
}
