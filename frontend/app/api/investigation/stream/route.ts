import { proxyRequest } from "@/lib/api-proxy";

export const dynamic = "force-dynamic";

export async function GET() {
  const upstream = await proxyRequest("/api/investigation/stream", {
    headers: {
      Accept: "text/event-stream",
    },
  });

  return new Response(upstream.body, {
    status: upstream.status,
    headers: {
      "Content-Type": "text/event-stream; charset=utf-8",
      "Cache-Control": "no-cache, no-store, must-revalidate",
      Connection: "keep-alive",
    },
  });
}
