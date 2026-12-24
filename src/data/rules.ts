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

/* ---------- Staff: leads, imports ---------- */

const lastTenDigits = (phone: string) => phone.replace(/\D/g, "").slice(-10);

/** Leads that share a phone number with another lead: shown as "Possible duplicate". */
export function duplicateLeadIds(leads: { id: string; phone: string }[]): Set<string> {
  const byPhone = new Map<string, string[]>();
  for (const lead of leads) {
    const phone = lastTenDigits(lead.phone);
    byPhone.set(phone, [...(byPhone.get(phone) ?? []), lead.id]);
  }
  return new Set([...byPhone.values()].filter((ids) => ids.length > 1).flat());
}

/** Round-robin: new enquiries go to the counsellors in turn, starting with the first. */
export const roundRobin = (team: string[], assignedSoFar: number) =>
  team.length === 0 ? undefined : team[assignedSoFar % team.length];

export const isValidMobile = (phone: string) => /^[6-9]\d{9}$/.test(lastTenDigits(phone)) &&
  phone.replace(/\D/g, "").length >= 10;

/** Problems that stop a spreadsheet row from being imported as a student. */
export function importRowErrors(
  row: { name: string; phone: string; batchId: string },
  batchIds: string[],
): string[] {
  const errors: string[] = [];
  if (!row.name.trim()) errors.push("Name is missing");
  if (!isValidMobile(row.phone)) errors.push("Phone number must have 10 digits");
  if (!batchIds.includes(row.batchId)) errors.push(`Batch ${row.batchId || "(blank)"} does not exist`);
  return errors;
}
