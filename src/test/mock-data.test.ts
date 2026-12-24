import { describe, expect, it } from "vitest";
import { batches, branches, courses, feePlans, labs, leads, students, trainers } from "@/data/mock";

describe("sample data", () => {
  it("has the requested number of records", () => {
    expect(branches.map((b) => b.name)).toEqual(["Kolkata", "Delhi"]);
    expect(courses.map((c) => c.name)).toEqual([
      "Ethical Hacking",
      "SOC Analyst",
      "Web Pentesting",
      "Network Security",
    ]);
    expect(batches).toHaveLength(6);
    expect(students).toHaveLength(40);
    expect(new Set(students.map((s) => s.name)).size).toBe(40);
    expect(trainers).toHaveLength(5);
    expect(leads).toHaveLength(25);
    expect(labs).toHaveLength(10);
  });

  it("only uses the three lead sources", () => {
    expect(new Set(leads.map((l) => l.source))).toEqual(new Set(["Website", "Facebook", "Google"]));
  });

  it("has a fee plan per course whose instalments add up to the total", () => {
    for (const course of courses) {
      const plan = feePlans.find((p) => p.courseId === course.id);
      expect(plan).toBeDefined();
      expect(plan?.instalments.reduce((sum, i) => sum + i.amount, 0)).toBe(plan?.total);
    }
  });

  it("keeps every batch within its capacity", () => {
    for (const batch of batches) {
      const enrolled = students.filter((s) => s.batchId === batch.id).length;
      expect(enrolled).toBeGreaterThan(0);
      expect(enrolled).toBeLessThanOrEqual(batch.capacity);
    }
  });
});
