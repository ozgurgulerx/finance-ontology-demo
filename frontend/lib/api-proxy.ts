const BACKEND_BASE_URL =
  process.env.DEMO_SERVER_URL || process.env.NEXT_PUBLIC_DEMO_SERVER_URL || "http://127.0.0.1:8123";

export function backendUrl(pathname: string) {
  return `${BACKEND_BASE_URL}${pathname}`;
}

export async function proxyRequest(
  pathname: string,
  init?: RequestInit,
): Promise<Response> {
  const response = await fetch(backendUrl(pathname), {
    ...init,
    cache: "no-store",
  });

  return response;
}
