import { proxyRequest } from "@/lib/api-proxy";

export const dynamic = "force-dynamic";

export async function GET() {
  const upstream = await proxyRequest("/api/investigation/state");
  return new Response(upstream.body, {
    status: upstream.status,
    headers: {
      "Content-Type": upstream.headers.get("content-type") || "application/json; charset=utf-8",
      "Cache-Control": "no-store",
    },
  });
}
