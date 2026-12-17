import { describe, expect, it } from "vitest";
import { formatBytes, formatDay, formatDuration, formatEta } from "./format";

describe("format", () => {
  it("bytes", () => {
    expect(formatBytes(null)).toBe("");
    expect(formatBytes(512)).toBe("512 B");
    expect(formatBytes(1536)).toBe("1.5 KB");
    expect(formatBytes(412 * 1024 * 1024)).toBe("412 MB");
  });

  it("time left and duration", () => {
    expect(formatEta(42)).toBe("42s left");
    expect(formatEta(150)).toBe("2 min left");
    expect(formatEta(3900)).toBe("1 h 5 min left");
    expect(formatDuration(724)).toBe("12:04");
    expect(formatDuration(3725)).toBe("1:02:05");
  });

  it("day labels", () => {
    const now = new Date(2026, 11, 18, 15, 0).getTime();
    expect(formatDay(new Date(2026, 11, 18, 9, 0).getTime(), now)).toBe("Today");
    expect(formatDay(new Date(2026, 11, 17, 23, 0).getTime(), now)).toBe("Yesterday");
  });
});
