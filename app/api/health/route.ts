import { NextResponse } from "next/server";
import { getServerEnvStatus } from "@/lib/env";
import { siteConfig } from "@/lib/site";

export function GET() {
  return NextResponse.json({
    ok: true,
    app: siteConfig.name,
    env: getServerEnvStatus(),
  });
}
