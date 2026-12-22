const USER_AGENT = "OpenClaw-Medical-Research-Agent/1.0 (research; grok)";

export async function fetchJson(
  url: string,
  init: RequestInit = {},
): Promise<unknown> {
  const headers = new Headers(init.headers);
  if (!headers.has("Accept")) {
    headers.set("Accept", "application/json");
  }
  if (!headers.has("User-Agent")) {
    headers.set("User-Agent", USER_AGENT);
  }

  const response = await fetch(url, {
    ...init,
    headers,
    signal: init.signal ?? AbortSignal.timeout(20_000),
  });

  if (!response.ok) {
    const body = await response.text();
    throw new Error(`HTTP ${response.status} for ${url}: ${body.slice(0, 400)}`);
  }

  return response.json();
}

export function withNcbiKey(url: URL): URL {
  const apiKey = process.env.NCBI_API_KEY;
  if (apiKey) {
    url.searchParams.set("api_key", apiKey);
  }
  const email = process.env.NCBI_EMAIL ?? "medical-research-agent@local";
  url.searchParams.set("email", email);
  url.searchParams.set("tool", "grok-medical-research-agent");
  return url;
}

export function withFdaKey(url: URL): URL {
  const apiKey = process.env.FDA_API_KEY;
  if (apiKey) {
    url.searchParams.set("api_key", apiKey);
  }
  return url;
}
