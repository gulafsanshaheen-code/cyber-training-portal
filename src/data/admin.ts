// Sample content for the Admin portal. Nothing here is real.
import {
  batches,
  branches,
  counsellors,
  courses,
  feePlans,
  labs,
  leads,
  students,
  trainers,
  trends,
  weeks,
  type Batch,
  type BranchId,
  type Lab,
  type LeadSource,
  type Student,
} from "./mock";
import {
  conversionRate,
  seriesChange,
  topBy,
  type RequestStatus,
  type UserRole,
} from "./rules";
import { feeSummary, trainerById } from "./selectors";
import { branchGstin, formatDay, TODAY } from "./staff";
import { averageMarks, rollOf } from "./trainer";

/** What the branch switcher shows the admin: one branch or all of them. */
export type BranchScope = BranchId | "all";

export const ADMIN_NAME = "Bobby";
export const ADMIN_USER_ID = "U-001";

export const inScope = (scope: BranchScope, branchId: BranchScope) =>
  scope === "all" || branchId === "all" || scope === branchId;
export const branchName = (id: BranchScope) =>
  id === "all" ? "All branches" : (branches.find((branch) => branch.id === id)?.name ?? id);

const scopedBranches = (scope: BranchScope) => branches.filter((branch) => inScope(scope, branch.id));

/* ---------- Dashboard ---------- */

export const leadSources: LeadSource[] = ["Website", "Facebook", "Google"];

/** Lab sessions started today, per branch. */
export const labsRunToday: Record<BranchId, number> = { kolkata: 23, delhi: 19 };

/** Weekly attendance in percent for each batch, over the six weeks in `weeks`. */
export const batchAttendanceTrend: Record<string, number[]> = {
  "KOL-EH-07": [84, 86, 85, 88, 87, 86],
  "KOL-SOC-03": [88, 86, 83, 79, 74, 70],
  "KOL-WP-04": [80, 82, 81, 84, 83, 85],
  "DEL-EH-05": [82, 81, 84, 83, 85, 84],
  "DEL-NS-02": [90, 88, 86, 84, 81, 79],
  "DEL-SOC-02": [78, 80, 83, 82, 86, 85],
};

const attendanceSeries = (batchId: string) => batchAttendanceTrend[batchId] ?? [];

/** What an overdue student owes right now: their next instalment. */
export const overdueAmount = (student: Student) =>
  student.overdue ? (feeSummary(student).next?.amount ?? 0) : 0;

export function dashboardStats(scope: BranchScope) {
  const roll = students.filter((student) => inScope(scope, student.branchId));
  const scopedLeads = leads.filter((lead) => inScope(scope, lead.branchId));
  const admitted = scopedLeads.filter((lead) => lead.status === "Admitted").length;
  const overdue = roll.filter((student) => student.overdue);
  return {
    activeStudents: roll.length,
    newLeads: scopedLeads.length,
    admitted,
    conversion: conversionRate(admitted, scopedLeads.length),
    collected: roll.reduce((sum, student) => sum + feeSummary(student).paid, 0),
    overdue: overdue.reduce((sum, student) => sum + overdueAmount(student), 0),
    overdueStudents: overdue.length,
    labsToday: scopedBranches(scope).reduce((sum, branch) => sum + labsRunToday[branch.id], 0),
  };
}

export const monthlyCollections = (scope: BranchScope) =>
  (trends.kolkata.monthlyCollections).map((_, i) =>
    scopedBranches(scope).reduce((sum, branch) => sum + (trends[branch.id].monthlyCollections[i] ?? 0), 0),
  );

export function sourceStats(scope: BranchScope) {
  const scopedLeads = leads.filter((lead) => inScope(scope, lead.branchId));
  return leadSources.map((source) => {
    const fromSource = scopedLeads.filter((lead) => lead.source === source);
    const admitted = fromSource.filter((lead) => lead.status === "Admitted").length;
    return { source, leads: fromSource.length, admitted, rate: conversionRate(admitted, fromSource.length) };
  });
}

/** This week's attendance for every batch the scope covers. */
export const attendanceByBatch = (scope: BranchScope) =>
  batches
    .filter((batch) => inScope(scope, batch.branchId))
    .map((batch) => ({ batch: batch.id, name: batch.name, attendance: attendanceSeries(batch.id).at(-1) ?? 0 }));

/* ---------- Ask your data ---------- */

export const askQuestions = [
  { id: "overdue", text: "Which branch has the most overdue fees?" },
  { id: "attendance", text: "Which batch has falling attendance?" },
  { id: "source", text: "Which lead source converts best?" },
] as const;

export type AskId = (typeof askQuestions)[number]["id"];

export interface Insight {
  answer: string;
  chartTitle: string;
  chartKind: "bar" | "line";
  unit: "inr" | "percent";
  points: { label: string; value: number }[];
  /** Label of the bar the answer is about. */
  highlight: string;
}

const rupees = (amount: number) => `₹${amount.toLocaleString("en-IN")}`;

/** Which suggested question a typed one is closest to. */
export function matchQuestion(text: string): AskId | null {
  const typed = text.toLowerCase();
  if (/overdue|fee|due/.test(typed)) return "overdue";
  if (/attendance|absent/.test(typed)) return "attendance";
  if (/source|convert|lead/.test(typed)) return "source";
  return null;
}

export function askData(id: AskId, scope: BranchScope): Insight {
  if (id === "overdue") {
    // A question about branches always compares all of them.
    const rows = branches.map((branch) => {
      const stats = dashboardStats(branch.id);
      return { name: branch.name, amount: stats.overdue, count: stats.overdueStudents };
    });
    const top = topBy(rows, (row) => row.amount);
    const rest = rows.filter((row) => row !== top);
    return {
      answer: top
        ? `${top.name} has the most overdue fees: ${rupees(top.amount)} from ${top.count} students. ` +
          rest.map((row) => `${row.name} has ${rupees(row.amount)} from ${row.count} students.`).join(" ") +
          " This compares every branch, whichever one is selected above."
        : "There are no overdue fees.",
      chartTitle: "Overdue fees by branch",
      chartKind: "bar",
      unit: "inr",
      points: rows.map((row) => ({ label: row.name, value: row.amount })),
      highlight: top?.name ?? "",
    };
  }

  if (id === "attendance") {
    const scoped = batches.filter((batch) => inScope(scope, batch.branchId));
    const worst = topBy(scoped, (batch) => -seriesChange(attendanceSeries(batch.id)));
    const series = worst ? attendanceSeries(worst.id) : [];
    const drop = -seriesChange(series);
    return {
      answer:
        worst && drop > 0
          ? `${worst.name} (${worst.id}) is falling the fastest: attendance went from ${series[0] ?? 0}% to ${series.at(-1) ?? 0}% over the last 6 weeks, a drop of ${drop} points. ` +
            `Its trainer is ${trainerById(worst.trainerId)?.name ?? "not assigned"}. Looked at: ${branchName(scope)}.`
          : `No batch in ${branchName(scope)} has falling attendance.`,
      chartTitle: worst ? `${worst.id} · weekly attendance` : "Weekly attendance",
      chartKind: "line",
      unit: "percent",
      points: series.map((value, i) => ({ label: weeks[i] ?? "", value })),
      highlight: "",
    };
  }

  const stats = sourceStats(scope);
  const best = topBy(stats, (row) => row.rate);
  const leaders = stats.filter((row) => row.rate === best?.rate);
  const describe = (row: (typeof stats)[number]) => `${row.source} is at ${row.rate}% (${row.admitted} of ${row.leads}).`;
  const lead =
    leaders.length > 1
      ? `${leaders.map((row) => row.source).join(" and ")} convert best, level at ${best?.rate ?? 0}%: ` +
        leaders.map((row) => `${row.source} had ${row.admitted} of ${row.leads} leads admitted`).join(", ") +
        ". "
      : best
        ? `${best.source} converts best: ${best.admitted} of ${best.leads} leads were admitted (${best.rate}%). `
        : "";
  return {
    answer:
      best && best.leads > 0
        ? lead +
          stats
            .filter((row) => !leaders.includes(row))
            .map(describe)
            .join(" ") +
          ` Looked at: ${branchName(scope)}, this month.`
        : "There are no leads yet.",
    chartTitle: "Leads admitted, by source",
    chartKind: "bar",
    unit: "percent",
    points: stats.map((row) => ({ label: row.source, value: row.rate })),
    highlight: leaders.length === 1 ? (best?.source ?? "") : "",
  };
}

/* ---------- Users and roles ---------- */

export interface PortalUser {
  id: string;
  name: string;
  email: string;
  roles: UserRole[];
  /** "all" for people who work across branches. */
  branchId: BranchScope;
  active: boolean;
  twoStep: boolean;
  lastLogin: string;
}

export const userEmail = (name: string) => `${name.toLowerCase().replace(/[^a-z]+/g, ".")}@cryptus.example`;

const people: { name: string; roles: UserRole[]; branchId: BranchScope; active?: boolean }[] = [
  { name: ADMIN_NAME, roles: ["Admin"], branchId: "all" },
  ...trainers.map((trainer) => ({
    name: trainer.name,
    // Anirban also handles admissions enquiries, so he holds two roles.
    roles: (trainer.id === "t3" ? ["Trainer", "Staff"] : ["Trainer"]) satisfies UserRole[],
    branchId: trainer.branchId,
  })),
  ...branches.flatMap((branch) =>
    counsellors[branch.id].map((name) => ({
      name,
      roles: ["Staff"] satisfies UserRole[],
      branchId: branch.id,
    })),
  ),
  { name: "Suman Ghosh", roles: ["Staff"], branchId: "kolkata", active: false },
  ...[0, 4, 21, 22].flatMap((i) => {
    const student = students[i];
    return student
      ? [{ name: student.name, roles: ["Student"] satisfies UserRole[], branchId: student.branchId }]
      : [];
  }),
];

const lastLogins = ["Today, 09:12", "Today, 08:40", "Yesterday, 18:05", "22 Dec 2026", "21 Dec 2026"];

export const baseUsers: PortalUser[] = people.map((person, i) => ({
  id: `U-${String(i + 1).padStart(3, "0")}`,
  name: person.name,
  email: userEmail(person.name),
  roles: person.roles,
  branchId: person.branchId,
  active: person.active ?? true,
  twoStep: person.roles.includes("Admin") || i % 3 === 1,
  lastLogin: person.active === false ? "02 Nov 2026" : (lastLogins[i % lastLogins.length] ?? ""),
}));

/* ---------- Courses, batches and enrolments ---------- */

export interface AdminCourse {
  id: string;
  name: string;
  durationWeeks: number;
  /** Total fee in rupees. */
  fee: number;
  active: boolean;
}

export const baseCourses: AdminCourse[] = courses.map((course) => ({
  id: course.id,
  name: course.name,
  durationWeeks: course.durationWeeks,
  fee: feePlans.find((plan) => plan.courseId === course.id)?.total ?? 0,
  active: true,
}));

/** A batch as the admin manages it: its course may be one added during this visit. */
export interface AdminBatch extends Omit<Batch, "courseId" | "room" | "startDate"> {
  courseId: string;
}

export const baseBatches: AdminBatch[] = batches.map((batch) => ({
  id: batch.id,
  name: batch.name,
  courseId: batch.courseId,
  branchId: batch.branchId,
  trainerId: batch.trainerId,
  timing: batch.timing,
  capacity: batch.capacity,
}));

/* ---------- Labs admin ---------- */

export const NIGHTLY_RUN = "24 Dec 2026, 02:00";

export interface LabTemplate {
  lab: Lab;
  image: string;
  nightly: "Passed" | "Failed";
  nightlyNote: string;
  /** Sessions running right now. */
  sessions: number;
  /** Most sessions this lab may run at once. */
  limit: number;
}

const liveSessions = [3, 2, 1, 2, 3, 2, 0, 1, 2, 2];
const defaultLimits = [10, 10, 8, 8, 8, 6, 6, 5, 5, 4];
const FAILED_LAB = "lab-07";

export const labTemplates: LabTemplate[] = labs.map((lab, i) => ({
  lab,
  image: `cryptus/${lab.id}:v${1 + (i % 3)}.${i % 4}`,
  nightly: lab.id === FAILED_LAB ? "Failed" : "Passed",
  nightlyNote:
    lab.id === FAILED_LAB ? "Wordlist download timed out after 120s" : `Flag reachable in ${38 + i * 7}s`,
  sessions: liveSessions[i] ?? 0,
  limit: defaultLimits[i] ?? 5,
}));

/* ---------- Reports ---------- */

export const reportIds = ["attendance", "results", "fees", "admissions", "labs"] as const;
export type ReportId = (typeof reportIds)[number];
export const isReportId = (value: string): value is ReportId => reportIds.some((id) => id === value);

export const REPORT_FROM = "2026-11-01";
export const REPORT_TO = "2026-12-24";

export interface ReportColumn {
  label: string;
  format?: "inr" | "percent" | "number";
}

export interface ReportRow {
  /** YYYY-MM-DD */
  date: string;
  branchId: BranchId;
  cells: (string | number)[];
}

export interface Report {
  id: ReportId;
  title: string;
  description: string;
  dateLabel: string;
  columns: ReportColumn[];
  rows: ReportRow[];
}

const weekStarts = ["2026-11-16", "2026-11-23", "2026-11-30", "2026-12-07", "2026-12-14", "2026-12-21"];
const classesPerWeek = (batch: Batch) =>
  batch.timing.startsWith("Mon–Fri") ? 5 : batch.timing.startsWith("Sat") ? 2 : 3;

/** "21 Dec" -> "2026-12-21" */
const leadDate = (day: string) => `2026-12-${day.split(" ")[0]?.padStart(2, "0") ?? "01"}`;
const courseTitle = (id: string) => courses.find((course) => course.id === id)?.name ?? id;

const paymentModesUsed = ["UPI", "Bank transfer", "Card", "Cash"];
/** Day 0 is 16 Nov 2026; the range runs to 24 Dec. */
const paymentDate = (offset: number) =>
  offset < 15 ? `2026-11-${16 + offset}` : `2026-12-${String(offset - 14).padStart(2, "0")}`;

// Students of the two batches that started in November were admitted shortly before.
const novemberAdmissions: ReportRow[] = ["KOL-WP-04", "DEL-NS-02"].flatMap((batchId, b) =>
  rollOf(batchId).map((student, i) => ({
    date: `2026-11-${String(4 + b * 3 + i * 2).padStart(2, "0")}`,
    branchId: student.branchId,
    cells: [
      student.name,
      courseTitle(student.courseId),
      leadSources[(i + b) % leadSources.length] ?? "Website",
      counsellors[student.branchId][i % 2] ?? "",
    ],
  })),
);

export const reports: Report[] = [
  {
    id: "attendance",
    title: "Attendance",
    description: "Classes held and average attendance of each batch, week by week.",
    dateLabel: "Week of",
    columns: [{ label: "Batch" }, { label: "Classes held", format: "number" }, { label: "Attendance", format: "percent" }],
    rows: weekStarts.flatMap((date, week) =>
      batches.map((batch) => ({
        date,
        branchId: batch.branchId,
        cells: [batch.name, classesPerWeek(batch), attendanceSeries(batch.id)[week] ?? 0],
      })),
    ),
  },
  {
    id: "results",
    title: "Results",
    description: "Average marks and pass rate of each quiz and practical.",
    dateLabel: "Held on",
    columns: [
      { label: "Assessment" },
      { label: "Batch" },
      { label: "Appeared", format: "number" },
      { label: "Average marks", format: "percent" },
      { label: "Passed", format: "percent" },
    ],
    rows: batches.flatMap((batch, b) => {
      const marks = rollOf(batch.id).map((student) => averageMarks(student));
      const mean = marks.length === 0 ? 0 : Math.round(marks.reduce((sum, m) => sum + m, 0) / marks.length);
      const passed = conversionRate(marks.filter((m) => m >= 60).length, marks.length);
      return [
        { name: "Module 1 quiz", date: `2026-11-${20 + b}`, shift: -3, absent: b % 2 },
        { name: "Module 2 practical", date: `2026-12-${12 + b}`, shift: 2, absent: 0 },
      ].map((test) => ({
        date: test.date,
        branchId: batch.branchId,
        cells: [test.name, batch.id, marks.length - test.absent, mean + test.shift, passed],
      }));
    }),
  },
  {
    id: "fees",
    title: "Fees",
    description: "Each student's latest fee payment with its receipt.",
    dateLabel: "Paid on",
    columns: [
      { label: "Receipt" },
      { label: "Student" },
      { label: "Batch" },
      { label: "Instalment" },
      { label: "Mode" },
      { label: "Amount", format: "inr" },
    ],
    rows: students.map((student, i) => {
      const paid = feeSummary(student).instalments[student.instalmentsPaid - 1];
      return {
        date: paymentDate((i * 7) % 39),
        branchId: student.branchId,
        cells: [
          `RC-2026-${1101 + i}`,
          student.name,
          student.batchId,
          paid?.label ?? "Admission",
          paymentModesUsed[i % paymentModesUsed.length] ?? "UPI",
          paid?.amount ?? 0,
        ],
      };
    }),
  },
  {
    id: "admissions",
    title: "Admissions",
    description: "New admissions with the course, lead source and counsellor.",
    dateLabel: "Admitted on",
    columns: [{ label: "Student" }, { label: "Course" }, { label: "Source" }, { label: "Counsellor" }],
    rows: [
      ...novemberAdmissions,
      ...leads
        .filter((lead) => lead.status === "Admitted")
        .map((lead) => ({
          date: leadDate(lead.date),
          branchId: lead.branchId,
          cells: [lead.name, courseTitle(lead.courseId), lead.source, lead.counsellor],
        })),
    ],
  },
  {
    id: "labs",
    title: "Lab participation",
    description: "Lab sessions run, flags solved and hints used at each branch, week by week.",
    dateLabel: "Week of",
    columns: [
      { label: "Branch" },
      { label: "Sessions", format: "number" },
      { label: "Flags solved", format: "number" },
      { label: "Hints used", format: "number" },
      { label: "Solve rate", format: "percent" },
    ],
    rows: weekStarts.flatMap((date, week) =>
      branches.map((branch) => {
        const solved = trends[branch.id].weeklyLabSubmissions[week] ?? 0;
        const sessions = Math.round(solved * 1.4) + 2;
        return {
          date,
          branchId: branch.id,
          cells: [branch.name, sessions, solved, Math.round(solved * 0.6), conversionRate(solved, sessions)],
        };
      }),
    ),
  },
];

/** A cell as the table shows it. */
export function formatCell(value: string | number, format: ReportColumn["format"]) {
  if (typeof value === "string") return value;
  if (format === "inr") return rupees(value);
  if (format === "percent") return `${value}%`;
  return String(value);
}

/* ---------- Audit log ---------- */

export interface AuditEntry {
  id: string;
  time: string;
  user: string;
  action: string;
  detail: string;
  branchId: BranchScope;
}

export const auditActions = ["Role changed", "Marks edited", "Fee waived"];

const auditRows: [string, string, string, string, BranchScope][] = [
  ["24 Dec 2026, 10:42", ADMIN_NAME, "Role changed", "Anirban Lahiri: Trainer → Trainer, Staff", "kolkata"],
  ["24 Dec 2026, 09:58", "Rahul Verma", "Marks edited", "Karan Mehta · Recon report: 62 → 71 of 100", "kolkata"],
  ["23 Dec 2026, 17:31", ADMIN_NAME, "Fee waived", "Sneha Roy · 3rd instalment: ₹18,000 → ₹13,000 (merit waiver)", "kolkata"],
  ["23 Dec 2026, 15:06", "Sandeep Rathore", "Marks edited", "Neha Gupta · Module 2 practical: 48 → 55 of 100", "delhi"],
  ["22 Dec 2026, 12:19", ADMIN_NAME, "Role changed", "Neha Arora: Staff → Staff (fee collection allowed)", "delhi"],
  ["21 Dec 2026, 18:44", ADMIN_NAME, "Fee waived", "Vikram Singh · late fee of ₹500 removed", "delhi"],
  ["19 Dec 2026, 11:02", "Madhurima Basu", "Marks edited", "Moumita Paul · Alert triage quiz: 14 → 16 of 20", "kolkata"],
  ["18 Dec 2026, 16:27", ADMIN_NAME, "Role changed", "Suman Ghosh: Staff → no access (left the institute)", "kolkata"],
  ["16 Dec 2026, 10:15", ADMIN_NAME, "Fee waived", "Kavya Nair · 2nd instalment: ₹20,000 → ₹17,000 (sibling discount)", "delhi"],
  ["14 Dec 2026, 13:48", "Pallavi Menon", "Marks edited", "Yash Bhatia · Firewall lab viva: 7 → 8 of 10", "delhi"],
];

export const baseAudit: AuditEntry[] = auditRows.map(([time, user, action, detail, branchId], i) => ({
  id: `AL-${String(2048 - i)}`,
  time,
  user,
  action,
  detail,
  branchId,
}));

export const auditTimeNow = `${TODAY}, just now`;

/* ---------- Data requests and consent ---------- */

export type RequestType = "Download my data" | "Delete my data";

export interface DataRequest {
  id: string;
  student: Student;
  type: RequestType;
  requested: string;
  /** Requests are answered within 30 days. */
  due: string;
  status: RequestStatus;
}

const requestRows: [number, RequestType, string, string, RequestStatus][] = [
  [4, "Download my data", "2026-12-22", "2027-01-21", "Pending"],
  [27, "Delete my data", "2026-12-20", "2027-01-19", "Pending"],
  [11, "Download my data", "2026-12-17", "2027-01-16", "In progress"],
  [33, "Delete my data", "2026-12-12", "2027-01-11", "In progress"],
  [8, "Download my data", "2026-12-03", "2027-01-02", "Completed"],
  [24, "Download my data", "2026-11-26", "2026-12-26", "Completed"],
];

export const baseRequests: DataRequest[] = requestRows.flatMap(([index, type, requested, due, status], i) => {
  const student = students[index];
  return student ? [{ id: `DR-${String(31 - i).padStart(3, "0")}`, student, type, requested, due, status }] : [];
});

export interface ConsentRecord {
  id: string;
  student: Student;
  purpose: string;
  state: "Given" | "Withdrawn";
  date: string;
  source: string;
}

const consentPurposes = ["WhatsApp updates", "Class recordings", "Marketing messages", "Photos on social media"];

export const consentRecords: ConsentRecord[] = [0, 4, 8, 11, 15, 21, 24, 27, 30, 33, 36, 39].flatMap((index, i) => {
  const student = students[index];
  if (!student) return [];
  const withdrawn = i % 4 === 3;
  return [
    {
      id: `CN-${String(510 + i)}`,
      student,
      purpose: consentPurposes[i % consentPurposes.length] ?? "",
      state: withdrawn ? ("Withdrawn" as const) : ("Given" as const),
      date: formatDay(withdrawn ? `2026-12-${String(8 + i).padStart(2, "0")}` : `2026-11-${String(2 + i * 2).padStart(2, "0")}`),
      source: withdrawn ? "Student portal" : "Admission form",
    },
  ];
});

/* ---------- Settings ---------- */

export interface BranchDetails {
  id: BranchId;
  name: string;
  address: string;
  phone: string;
  email: string;
  gstin: string;
}

export const baseBranchDetails: BranchDetails[] = [
  {
    id: "kolkata",
    name: "Kolkata",
    address: "4th Floor, Plot 12, Salt Lake Sector V, Kolkata 700091",
    phone: "+91 33 4000 0142",
    email: "kolkata@cryptus.example",
    gstin: branchGstin.kolkata,
  },
  {
    id: "delhi",
    name: "Delhi",
    address: "2nd Floor, Block M, Connaught Place, New Delhi 110001",
    phone: "+91 11 4000 0268",
    email: "delhi@cryptus.example",
    gstin: branchGstin.delhi,
  },
];

export interface NotificationTemplate {
  id: string;
  name: string;
  channel: "WhatsApp" | "SMS" | "Email";
  enabled: boolean;
  text: string;
}

export const baseTemplates: NotificationTemplate[] = [
  {
    id: "fee-reminder",
    name: "Fee reminder",
    channel: "WhatsApp",
    enabled: true,
    text: "Hi {{student_name}}, your {{instalment}} of {{amount}} for {{course}} is due on {{due_date}}. Pay here: {{payment_link}}",
  },
  {
    id: "class-reminder",
    name: "Class reminder",
    channel: "SMS",
    enabled: true,
    text: "Cryptus: {{batch}} class starts at {{time}} today. Join link is in your portal.",
  },
  {
    id: "welcome",
    name: "Admission welcome",
    channel: "Email",
    enabled: true,
    text: "Welcome to Cryptus, {{student_name}}! You are enrolled in {{course}} ({{batch}}). Your student ID is {{student_id}}.",
  },
  {
    id: "certificate",
    name: "Certificate issued",
    channel: "Email",
    enabled: false,
    text: "Congratulations {{student_name}}! Your {{course}} certificate {{certificate_id}} is ready to download.",
  },
];

/** Sample values that fill a template's {{placeholders}} in its preview. */
const sampleValues: Record<string, string> = {
  student_name: "Ananya Roy",
  student_id: "CCP-1001",
  instalment: "2nd instalment",
  amount: "₹18,000",
  course: "Ethical Hacking",
  batch: "Ethical Hacking - Jan Evening",
  due_date: "05 Jan 2027",
  time: "19:00",
  payment_link: "pay.cryptus.example/CCP-1001",
  certificate_id: "CC-2026-0142",
};

export const fillTemplate = (text: string) =>
  text.replace(/\{\{(\w+)\}\}/g, (whole, key: string) => sampleValues[key] ?? whole);

export const retentionOptions = [30, 60, 90, 180, 365];
export const DEFAULT_RETENTION_DAYS = 90;
