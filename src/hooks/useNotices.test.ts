import { describe, expect, it } from "vitest";
import { formatNoticeDate } from "./useNotices";

describe("formatNoticeDate", () => {
  it("formats a published date without marking it as demo content", () => {
    expect(formatNoticeDate("2027-01-12")).toBe("Jan 12, 2027");
  });

  it("clearly labels sample notices as demo content", () => {
    expect(formatNoticeDate("2027-01-12", true)).toBe("Jan 12, 2027 · Demo");
  });

  it("preserves an unparseable date rather than hiding it", () => {
    expect(formatNoticeDate("date pending")).toBe("date pending");
  });
});
