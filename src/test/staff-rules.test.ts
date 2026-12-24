import { describe, expect, it } from "vitest";
import { batches, counsellors, leads } from "@/data/mock";
import { duplicateLeadIds, importRowErrors, roundRobin } from "@/data/rules";
import { persona } from "@/data/selectors";
import { importRows, leadStages } from "@/data/staff";

describe("staff portal", () => {
  it("signs in counsellor Priya Sharma at the Kolkata branch", () => {
    expect(persona("staff", "kolkata").name).toBe("Priya Sharma");
  });

  it("has the pipeline columns New, Contacted, Demo Booked, Admitted, Lost", () => {
    expect(leadStages).toEqual(["New", "Contacted", "Demo Booked", "Admitted", "Lost"]);
    for (const lead of leads) expect(leadStages).toContain(lead.status);
  });

  it("flags exactly the two Kolkata leads that share a phone number", () => {
    const kolkata = leads.filter((lead) => lead.branchId === "kolkata");
    const flagged = duplicateLeadIds(kolkata);
    expect(flagged.size).toBe(2);
    const phones = kolkata.filter((lead) => flagged.has(lead.id)).map((lead) => lead.phone);
    expect(phones[0]).toBe(phones[1]);
  });

  it("treats differently written copies of one number as duplicates", () => {
    const flagged = duplicateLeadIds([
      { id: "a", phone: "+91 98310 00000" },
      { id: "b", phone: "9831000000" },
      { id: "c", phone: "9831000001" },
    ]);
    expect([...flagged]).toEqual(["a", "b"]);
  });

  it("assigns new enquiries round-robin, starting with Priya Sharma", () => {
    const team = counsellors.kolkata;
    expect(roundRobin(team, 0)).toBe("Priya Sharma");
    expect(roundRobin(team, 1)).toBe(team[1]);
    expect(roundRobin(team, 2)).toBe("Priya Sharma");
  });

  it("finds errors in exactly 2 rows of the sample Excel import", () => {
    const batchIds = batches.map((batch) => batch.id);
    const bad = importRows.filter((row) => importRowErrors(row, batchIds).length > 0);
    expect(bad).toHaveLength(2);
    expect(importRowErrors({ name: "A", phone: "98765432", batchId: "KOL-EH-07" }, batchIds)).toEqual([
      "Phone number must have 10 digits",
    ]);
    expect(importRowErrors({ name: "A", phone: "9811002200", batchId: "NOPE" }, batchIds)).toEqual([
      "Batch NOPE does not exist",
    ]);
  });
});
