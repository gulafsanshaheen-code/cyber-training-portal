import { describe, expect, it } from "vitest";
import { students } from "@/data/mock";
import {
  DEMO_FLAG,
  formatCountdown,
  gstBreakup,
  HINT_COST,
  isCorrectFlag,
  LAB_MINUTES,
  pointsAfter,
} from "@/data/rules";
import { batchById } from "@/data/selectors";
import { certificateById, feeRows } from "@/data/student";

describe("signed-in student", () => {
  it("is Ananya Roy in the Ethical Hacking - Jan Evening batch at Kolkata", () => {
    const me = students[0];
    expect(me?.name).toBe("Ananya Roy");
    expect(me?.branchId).toBe("kolkata");
    expect(batchById(me?.batchId ?? "")?.name).toBe("Ethical Hacking - Jan Evening");
  });
});

describe("lab rules", () => {
  it("accepts only CRYPTUS{demo_flag_2026}", () => {
    expect(DEMO_FLAG).toBe("CRYPTUS{demo_flag_2026}");
    expect(isCorrectFlag("CRYPTUS{demo_flag_2026}")).toBe(true);
    expect(isCorrectFlag("  CRYPTUS{demo_flag_2026} ")).toBe(true);
    expect(isCorrectFlag("CRYPTUS{wrong}")).toBe(false);
    expect(isCorrectFlag("cryptus{demo_flag_2026}")).toBe(false);
    expect(isCorrectFlag("")).toBe(false);
  });

  it("charges 10 points for a hint and adds a solved lab's points", () => {
    expect(HINT_COST).toBe(10);
    expect(pointsAfter(510, [], 1)).toBe(500);
    expect(pointsAfter(510, [110], 0)).toBe(620);
    expect(pointsAfter(510, [110, 180], 2)).toBe(780);
  });

  it("runs a 60-minute countdown", () => {
    expect(LAB_MINUTES).toBe(60);
    expect(formatCountdown(LAB_MINUTES * 60)).toBe("60:00");
    expect(formatCountdown(59 * 60 + 9)).toBe("59:09");
    expect(formatCountdown(0)).toBe("00:00");
  });
});

describe("fees", () => {
  it("turns the next instalment Paid once it is paid, and makes the one after payable", () => {
    const me = students[0];
    if (!me) throw new Error("no student");
    const before = feeRows(me, 0);
    expect(before.map((row) => row.status)).toEqual(["Paid", "Due", "Due"]);
    expect(before.map((row) => row.payable)).toEqual([false, true, false]);

    const after = feeRows(me, 1);
    expect(after.map((row) => row.status)).toEqual(["Paid", "Paid", "Due"]);
    expect(after.map((row) => row.payable)).toEqual([false, false, true]);
    expect(after[1]?.paidOn).toBe("24 Dec 2026");
  });

  it("splits an instalment into taxable value and 18% GST that add back up", () => {
    const gst = gstBreakup(18000);
    expect(gst.taxable).toBe(15254.24);
    expect(gst.cgst).toBe(1372.88);
    expect(gst.sgst).toBe(1372.88);
    expect(gst.taxable + gst.cgst + gst.sgst).toBeCloseTo(18000, 2);
  });
});

describe("certificate verification", () => {
  it("finds CC-2026-0142 for Ananya Roy and nothing for an unknown ID", () => {
    expect(certificateById("CC-2026-0142")?.studentName).toBe("Ananya Roy");
    expect(certificateById("CC-0000-0000")).toBeUndefined();
  });
});
