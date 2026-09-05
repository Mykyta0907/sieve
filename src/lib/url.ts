const HTTP_PROTOCOLS = new Set([
  "http:",
  "https:",
]);

export function safeHttpUrl(url: string | undefined): string | null {
  if (!url) return null;
  try {
    return HTTP_PROTOCOLS.has(new URL(url).protocol) ? url : null;
  }
  catch {
    return null;
  }
}

export function extractUrls(input: string): string[] {
  return input
  .split(/\s+/)
  .map((token) => token.trim())
  .filter((token) => /^https?:\/\/\S+$/i.test(token) && safeHttpUrl(token) !== null);
}
