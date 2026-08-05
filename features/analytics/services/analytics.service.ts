/**
 * Analytics service adapters.
 * Wire keys via env — no runtime calls until configured.
 */

export type AnalyticsEvent = {
  name: string;
  properties?: Record<string, string | number | boolean | null>;
};

export function trackServerEvent(event: AnalyticsEvent) {
  if (process.env.NODE_ENV === "development") {
    console.info("[analytics]", event.name, event.properties ?? {});
  }
  // PostHog / GA4 Measurement Protocol hooks go here.
}

export function getClientAnalyticsConfig() {
  return {
    gaId: process.env.NEXT_PUBLIC_GA_ID || "",
    clarityId: process.env.NEXT_PUBLIC_CLARITY_ID || "",
    posthogKey: process.env.NEXT_PUBLIC_POSTHOG_KEY || "",
    posthogHost: process.env.NEXT_PUBLIC_POSTHOG_HOST || "https://app.posthog.com",
  };
}
