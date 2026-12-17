const URL_PATTERN = /https?:\/\/[^\s<>"']+\.[^\s<>"']+/gi;

/** True when the whole text is one web link. */
export function looksLikeUrl(text: string): boolean {
  return /^https?:\/\/\S+\.\S+$/i.test(text.trim());
}

/** Every distinct web link in a piece of text, in order (pasted lists, dropped text). */
export function extractUrls(text: string): string[] {
  const found = text.match(URL_PATTERN) ?? [];
  const cleaned = found.map((url) => url.replace(/[),.;!?]+$/, ""));
  return [...new Set(cleaned)];
}

/** A short form for chips: host and path without the scheme or "www.". */
export function shortUrl(url: string, max = 38): string {
  const bare = url.replace(/^https?:\/\/(www\.)?/i, "").replace(/\/$/, "");
  return bare.length > max ? `${bare.slice(0, max - 1)}…` : bare;
}
