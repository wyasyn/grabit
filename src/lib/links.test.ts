import { describe, expect, it } from "vitest";
import { extractUrls, looksLikeUrl, shortUrl } from "./links";
import { siteFor } from "./sites";

describe("links", () => {
  it("accepts a single link", () => {
    expect(looksLikeUrl(" https://youtu.be/abc ")).toBe(true);
    expect(looksLikeUrl("youtu.be/abc")).toBe(false);
    expect(looksLikeUrl("https://a.com/x https://b.com/y")).toBe(false);
  });

  it("finds every link in pasted text, once each", () => {
    const text = "watch https://youtu.be/a, then\nhttps://x.com/u/status/1. https://youtu.be/a";
    expect(extractUrls(text)).toEqual(["https://youtu.be/a", "https://x.com/u/status/1"]);
  });

  it("shortens for chips", () => {
    expect(shortUrl("https://www.tiktok.com/@chef/video/1")).toBe("tiktok.com/@chef/video/1");
    expect(shortUrl("https://example.com/" + "a".repeat(50), 20)).toHaveLength(20);
  });
});

describe("siteFor", () => {
  it("knows sites and their subdomains", () => {
    expect(siteFor("https://m.youtube.com/watch?v=1")?.name).toBe("YouTube");
    expect(siteFor("https://twitter.com/a/status/1")?.name).toBe("X");
    expect(siteFor("https://vm.tiktok.com/x")?.name).toBe("TikTok");
  });

  it("does not match look-alikes or bad input", () => {
    expect(siteFor("https://notyoutube.com/x")).toBeNull();
    expect(siteFor("not a link")).toBeNull();
  });
});
