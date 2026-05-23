import { NextResponse } from "next/server";
import { getServerEnvStatus } from "@/lib/env";
import { siteConfig } from "@/lib/site";

export function GET() {
  const envStatus = getServerEnvStatus();

  return NextResponse.json({
    ok: true,
    app: siteConfig.name,
    supabaseConfigured: envStatus.hasSupabaseUrl,
    reportsConfigured:
      envStatus.hasSupabaseUrl && envStatus.hasSupabaseServiceRoleKey,
  });
}
