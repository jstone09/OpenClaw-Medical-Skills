const USER_AGENT = "OpenClaw-Medical-Research-Agent/1.0 (research; grok)";
const SENSITIVE_QUERY_KEYS = new Set(["api_key", "email"]);

export function redactUrl(url: string): string {
  try {
    const parsed = new URL(url);
    for (const key of [...parsed.searchParams.keys()]) {
      if (SENSITIVE_QUERY_KEYS.has(key.toLowerCase())) {
        parsed.searchParams.set(key, "REDACTED");
      }
    }
    return parsed.toString();
  } catch {
    return "[invalid url]";
  }
}

function redactSecrets(text: string): string {
  let redacted = text;
  for (const value of [
    process.env.NCBI_API_KEY,
    process.env.NCBI_EMAIL,
    process.env.FDA_API_KEY,
  ]) {
    if (value) {
      redacted = redacted.split(value).join("REDACTED");
    }
  }
  return redacted;
}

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
    throw new Error(
      `HTTP ${response.status} for ${redactUrl(url)}: ${redactSecrets(body).slice(0, 400)}`,
    );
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
