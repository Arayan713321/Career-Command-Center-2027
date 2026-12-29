import { NextResponse } from "next/server";
import { isSupabaseConfigured } from "@/lib/supabase/client";

export async function GET() {
  return NextResponse.json({
    ok: true,
    app: "Career Command Center 2027",
    mode: isSupabaseConfigured() ? "supabase-configured" : "local-fallback",
    timestamp: new Date().toISOString(),
  });
}
