import { adminApiGet, adminApiSend } from "@/lib/admin-proxy";

// GET /api/admin/series — every series for the editor's series selector.
export async function GET() {
  return adminApiGet("/api/v1/admin/series");
}

// POST /api/admin/series — creates a new series from the editor's inline
// "+ New series" input.
export async function POST(req: Request) {
  const body = await req.json();
  return adminApiSend("POST", "/api/v1/admin/series", body);
}
