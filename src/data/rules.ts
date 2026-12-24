// The rules of the student portal demo, kept free of UI so they can be tested.

/** The one flag every lab accepts in the demo. */
export const DEMO_FLAG = "CRYPTUS{demo_flag_2026}";
/** Points a hint costs. */
export const HINT_COST = 10;
/** Length of a lab session. */
export const LAB_MINUTES = 60;

export const isCorrectFlag = (input: string) => input.trim() === DEMO_FLAG;

/** Lab points: what the student had, plus labs solved now, minus the hints taken. */
export const pointsAfter = (basePoints: number, solvedLabPoints: number[], hintsTaken: number) =>
  basePoints + solvedLabPoints.reduce((sum, points) => sum + points, 0) - hintsTaken * HINT_COST;

/** 3600 -> "60:00" */
export function formatCountdown(seconds: number) {
  const mins = Math.floor(seconds / 60);
  const secs = seconds % 60;
  return `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
}

const round2 = (value: number) => Math.round(value * 100) / 100;

/** Fees include 18% GST, split equally into CGST and SGST. */
export function gstBreakup(total: number) {
  const taxable = round2(total / 1.18);
  const gst = round2(total - taxable);
  const cgst = round2(gst / 2);
  return { taxable, cgst, sgst: round2(gst - cgst), total };
}
