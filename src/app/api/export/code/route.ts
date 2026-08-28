import { NextRequest, NextResponse } from "next/server";
import { execFile } from "node:child_process";
import { readFile } from "node:fs/promises";
import path from "node:path";
import os from "node:os";
import { requireAuth } from "@/lib/auth";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const maxDuration = 60;

/** Full project code as a git bundle — total code ownership, zero accounts.
 *  Download it, then: git clone site.bundle medooo && cd medooo && git push */
export async function GET(_req: NextRequest) {
  try {
    await requireAuth();
    const repoDir = process.cwd();
    const out = path.join(os.tmpdir(), `pt-medical-code-${Date.now()}.bundle`);
    await new Promise<void>((resolve, reject) => {
      execFile("git", ["bundle", "create", out, "--all"], { cwd: repoDir, timeout: 45000 }, (err) => (err ? reject(err) : resolve()));
    });
    const buf = await readFile(out);
    return new NextResponse(new Uint8Array(buf), {
      headers: {
        "Content-Type": "application/octet-stream",
        "Content-Disposition": "attachment; filename=pt-medical-code.bundle",
        "Cache-Control": "no-store",
      },
    });
  } catch (e) {
    return NextResponse.json(
      { error: e instanceof Error ? e.message : "bundle failed" },
      { status: 500 },
    );
  }
}
