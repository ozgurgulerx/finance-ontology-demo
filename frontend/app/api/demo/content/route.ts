import { proxyRequest } from "@/lib/api-proxy";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const url = new URL(request.url);
  const scenarioId = url.searchParams.get("scenario_id");
  const upstream = await proxyRequest(
    `/api/demo/content${scenarioId ? `?scenario_id=${encodeURIComponent(scenarioId)}` : ""}`,
  );
  return new Response(upstream.body, {
    status: upstream.status,
    headers: {
      "Content-Type": upstream.headers.get("content-type") || "application/json; charset=utf-8",
      "Cache-Control": "no-store",
    },
  });
}
