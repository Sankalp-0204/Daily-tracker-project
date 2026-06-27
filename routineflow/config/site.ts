// ─── Site Metadata ────────────────────────────────────────────────────────────
export const siteConfig = {
  name: "RoutineFlow",
  tagline: "Build habits. Track progress. Flow daily.",
  description:
    "RoutineFlow is a production-ready daily routine tracker that helps you build consistent habits, visualize progress, and stay accountable to your goals.",
  url: process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000",
  ogImage: "/og-image.png",
  keywords: [
    "daily routine",
    "habit tracker",
    "productivity",
    "goal setting",
    "routine builder",
  ],
  author: {
    name: "RoutineFlow",
    url: "https://routineflow.app",
  },
  social: {
    twitter: "@routineflow",
  },
} as const;

export type SiteConfig = typeof siteConfig;
