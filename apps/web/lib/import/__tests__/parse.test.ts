import { describe, expect, it } from "vitest";
import { parseCsvText, parseImport } from "../parse";

describe("parseCsvText", () => {
  it("parses a simple table and drops empty rows", () => {
    expect(parseCsvText("a,b\n1,2\n\n3,4\n")).toEqual([
      ["a", "b"],
      ["1", "2"],
      ["3", "4"],
    ]);
  });

  it("handles quoted fields, commas, and escaped quotes", () => {
    expect(parseCsvText('a,b\n"x,y","he said ""hi"""')).toEqual([
      ["a", "b"],
      ["x,y", 'he said "hi"'],
    ]);
  });
});

describe("parseImport — CSV", () => {
  it("imports a valid day and skips blank cells", () => {
    const csv = [
      "date,calories,protein,mood,fajr,dhuhr,asr,maghrib,isha,gym,gymCategory,focus,goalsCompleted,goalsTotal",
      "2026-01-15,2400,130,good,on_time,on_time,qaza,on_time,on_time,completed,chest,8,3,4",
    ].join("\n");
    const { entries, errors, total } = parseImport(csv);
    expect(total).toBe(1);
    expect(errors).toHaveLength(0);
    const e = entries[0];
    expect(e.entryDate).toBe("2026-01-15");
    expect(e.calories).toBe(2400);
    expect(e.proteinG).toBe(130);
    expect(e.mood).toBe("good");
    expect(e.prayers).toHaveLength(5);
    expect(e.gym).toMatchObject({ status: "completed", category: "chest" });
    expect(e.focusScore).toBe(8);
  });

  it("reports row-level errors without dropping good rows", () => {
    const csv = [
      "date,mood",
      "2026-01-15,good",
      "not-a-date,good",
      "2026-01-17,ecstatic",
    ].join("\n");
    const { entries, errors, total } = parseImport(csv);
    expect(total).toBe(3);
    expect(entries).toHaveLength(1);
    expect(errors).toHaveLength(2);
    expect(errors[0].row).toBe(2); // bad date
    expect(errors[1].row).toBe(3); // bad mood enum
  });
});

describe("parseImport — JSON", () => {
  it("accepts a flat array of days", () => {
    const json = JSON.stringify([
      { date: "2026-02-01", protein: 140, fajr: "on_time" },
    ]);
    const { entries, errors } = parseImport(json);
    expect(errors).toHaveLength(0);
    expect(entries[0].proteinG).toBe(140);
    expect(entries[0].prayers).toEqual([
      { prayerName: "fajr", status: "on_time" },
    ]);
  });

  it("accepts a LifeOS export shape ({entries:[...]}, nested prayers/gym)", () => {
    const json = JSON.stringify({
      entries: [
        {
          entryDate: "2026-02-02",
          proteinG: 120,
          prayers: [{ prayerName: "isha", status: "qaza" }],
          gym: { status: "rest_day" },
        },
      ],
    });
    const { entries, errors } = parseImport(json);
    expect(errors).toHaveLength(0);
    expect(entries[0].entryDate).toBe("2026-02-02");
    expect(entries[0].gym).toMatchObject({ status: "rest_day" });
    expect(entries[0].prayers[0]).toEqual({ prayerName: "isha", status: "qaza" });
  });

  it("flags malformed JSON as a single error", () => {
    const { entries, errors, total } = parseImport("{ not json");
    expect(entries).toHaveLength(0);
    expect(total).toBe(0);
    expect(errors).toHaveLength(1);
  });

  it("never imports notes (E2EE invariant)", () => {
    const json = JSON.stringify([{ date: "2026-02-03", notes: "secret" }]);
    const { entries } = parseImport(json);
    expect(entries[0].notesEncrypted).toBeNull();
  });
});
