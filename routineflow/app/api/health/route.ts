import { NextResponse } from "next/server";
import { siteConfig } from "@/config/site";

/**
 * GET /api/health
 * Health check endpoint — useful for uptime monitoring and deploy verification.
 */
export async function GET() {
  return NextResponse.json(
    {
      status: "ok",
      app: siteConfig.name,
      timestamp: new Date().toISOString(),
      ...(process.env.NODE_ENV !== "production" && {
        version: process.env.npm_package_version ?? "0.1.0",
        environment: process.env.NODE_ENV,
      }),
    },
    { status: 200 }
  );
}
