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

/* ---------- Trainer: attendance, grading, lab monitor, lab booking ---------- */

export type AttendanceStatus = "Present" | "Absent";

/** A student counts as present in an online class after joining for at least half of it. */
export const attendanceFromZoom = (joinMinutes: number, classMinutes: number): AttendanceStatus =>
  joinMinutes > 0 && joinMinutes >= classMinutes / 2 ? "Present" : "Absent";

/** The classroom attendance QR is replaced by a new one this often. */
export const QR_REFRESH_SECONDS = 30;

/** Which code is showing and how long it has left, from the seconds since the QR was opened. */
export function classQrState(elapsedSeconds: number) {
  const elapsed = Math.max(0, Math.floor(elapsedSeconds));
  return {
    code: Math.floor(elapsed / QR_REFRESH_SECONDS),
    secondsLeft: QR_REFRESH_SECONDS - (elapsed % QR_REFRESH_SECONDS),
  };
}

/** Marks are whole numbers from 0 up to the maximum. */
export const isValidMarks = (marks: number, maxMarks: number) =>
  Number.isInteger(marks) && marks >= 0 && marks <= maxMarks;

/** Students who raised a hand come first; everyone keeps their order otherwise. */
export const pinRaisedHands = <T extends { handRaised: boolean }>(sessions: T[]): T[] => [
  ...sessions.filter((session) => session.handRaised),
  ...sessions.filter((session) => !session.handRaised),
];

/** Seats in the practice lab. */
export const LAB_SEATS = 50;

/** A reservation needs at least one seat and must fit in what is left. */
export const canReserve = (seatsBooked: number, seats: number) =>
  Number.isInteger(seats) && seats > 0 && seatsBooked + seats <= LAB_SEATS;

/* ---------- Admin: dashboard figures, users, enrolments, labs, reports, data requests ---------- */

/** Share of leads that were admitted, as a whole percent. */
export const conversionRate = (admitted: number, total: number) =>
  total === 0 ? 0 : Math.round((admitted / total) * 100);

/** The item with the highest value; the earlier one wins a tie. */
export function topBy<T>(items: T[], value: (item: T) => number): T | undefined {
  let best: T | undefined;
  for (const item of items) {
    if (best === undefined || value(item) > value(best)) best = item;
  }
  return best;
}

/** How far a series moved from its first to its last value; negative means it is falling. */
export const seriesChange = (series: number[]) => (series.at(-1) ?? 0) - (series[0] ?? 0);

/** Dates are YYYY-MM-DD; an empty end of the range is open. */
export const inDateRange = (iso: string, from: string, to: string) =>
  (from === "" || iso >= from) && (to === "" || iso <= to);

export type UserRole = "Admin" | "Trainer" | "Staff" | "Student";
export const userRoles: UserRole[] = ["Admin", "Trainer", "Staff", "Student"];

/** What stops a new user from being added; empty when the form is fine. */
export function newUserErrors(
  user: { name: string; email: string; roles: UserRole[] },
  existingEmails: string[],
): string[] {
  const errors: string[] = [];
  const email = user.email.trim().toLowerCase();
  if (!user.name.trim()) errors.push("Enter the user's name.");
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) errors.push("Enter a valid email address.");
  else if (existingEmails.some((taken) => taken.toLowerCase() === email))
    errors.push("A user with this email already exists.");
  if (user.roles.length === 0) errors.push("Pick at least one role.");
  return errors;
}

/** Admins cannot lock themselves out. */
export const canDeactivate = (userId: string, signedInId: string) => userId !== signedInId;

/** A batch takes students until it is full. */
export const canEnrol = (enrolled: number, capacity: number) => enrolled < capacity;

/** Lab sessions the platform can run at the same time. */
export const MAX_LAB_SESSIONS = 50;

/** A lab's own limit is a whole number from 1 up to the platform's limit. */
export const isValidLabLimit = (limit: number) =>
  Number.isInteger(limit) && limit >= 1 && limit <= MAX_LAB_SESSIONS;

export type RequestStatus = "Pending" | "In progress" | "Completed";

/** A data request moves forward one step at a time and stops at Completed. */
export const nextRequestStatus = (status: RequestStatus): RequestStatus | null =>
  status === "Pending" ? "In progress" : status === "In progress" ? "Completed" : null;
