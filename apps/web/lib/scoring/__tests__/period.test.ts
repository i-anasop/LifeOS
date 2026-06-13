import { describe, expect, it } from "vitest";
import { consistencyBonus, periodScore } from "../period";

describe("periodScore", () => {
  it("averages logged daily scores, ignoring null days", () => {
    const result = periodScore(
      "2026-06-01",
      "2026-06-07",
      [80, null, 90, 70, null, 100, 60],
      0,
    );
    expect(result.average).toBe(80);
    expect(result.daysLogged).toBe(5);
    expect(result.periodStart).toBe("2026-06-01");
    expect(result.periodEnd).toBe("2026-06-07");
  });

  it("returns null average when no days are logged", () => {
    const result = periodScore("2026-06-01", "2026-06-07", [null, null], 3);
    expect(result.average).toBeNull();
    expect(result.daysLogged).toBe(0);
  });

  it("rounds the average to the nearest integer", () => {
    const result = periodScore("2026-06-01", "2026-06-03", [70, 71], 0);
    expect(result.average).toBe(71); // 70.5 → 71
  });

  it("reports the consistency bonus separately, not baked into the average", () => {
    const result = periodScore("2026-06-01", "2026-06-07", [50, 50], 4);
    expect(result.average).toBe(50);
    expect(result.consistencyBonus).toBe(8);
  });
});

describe("consistencyBonus", () => {
  it("awards +2 per consecutive prayer-streak day", () => {
    expect(consistencyBonus(0)).toBe(0);
    expect(consistencyBonus(1)).toBe(2);
    expect(consistencyBonus(4)).toBe(8);
  });

  it("caps at +10", () => {
    expect(consistencyBonus(5)).toBe(10);
    expect(consistencyBonus(30)).toBe(10);
  });

  it("clamps negative streaks to 0", () => {
    expect(consistencyBonus(-3)).toBe(0);
  });
});
