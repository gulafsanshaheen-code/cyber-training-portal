// Sample content for the Staff portal pages. Nothing here is real.
import { courses, type CourseId, type Lead, type LeadStatus } from "./mock";

export const leadStages: LeadStatus[] = ["New", "Contacted", "Demo Booked", "Admitted", "Lost"];
export const isLeadStatus = (value: string): value is LeadStatus =>
  leadStages.some((stage) => stage === value);

/** The demo's "today". */
export const TODAY_ISO = "2026-12-24";
export const TODAY = "24 Dec 2026";

const monthNames = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

/** "2026-12-26" -> "26 Dec 2026" */
export function formatDay(iso: string) {
  const [year, month, day] = iso.split("-");
  const name = monthNames[Number(month) - 1];
  return year && name && day ? `${day} ${name} ${year}` : iso;
}

export const leadEmail = (name: string) => `${name.toLowerCase().replace(/\s+/g, ".")}@example.com`;

const courseTitle = (id: CourseId) => courses.find((course) => course.id === id)?.name ?? id;

export interface LeadNote {
  when: string;
  by: string;
  text: string;
}

/** The history a sample lead starts with, oldest first. */
export function initialNotes(lead: Lead): LeadNote[] {
  const notes: LeadNote[] = [
    {
      when: `${lead.date} 2026`,
      by: "System",
      text: `Enquiry received from ${lead.source} for ${courseTitle(lead.courseId)}.`,
    },
  ];
  if (lead.status === "New") return notes;
  notes.push({
    when: `${lead.date} 2026`,
    by: lead.counsellor,
    text: "Called and shared the course brochure. Asked about batch timings and fees.",
  });
  if (lead.status === "Demo Booked") {
    notes.push({ when: TODAY, by: lead.counsellor, text: "Demo class booked. Sent the Zoom link on WhatsApp." });
  }
  if (lead.status === "Admitted") {
    notes.push({ when: TODAY, by: lead.counsellor, text: "Admission completed and first instalment received." });
  }
  if (lead.status === "Lost") {
    notes.push({ when: TODAY, by: lead.counsellor, text: "Not interested right now. Asked us to check back after exams." });
  }
  return notes;
}

/** Enquiries the "Simulate new website enquiry" button adds, in order. */
export const enquiryPool: { name: string; phone: string; courseId: CourseId }[] = [
  { name: "Sohini Mitra", phone: "+91 9830456712", courseId: "eh" },
  { name: "Rajat Kapoor", phone: "+91 9811765432", courseId: "soc" },
  { name: "Tiyasa Dutta", phone: "+91 9007654321", courseId: "wp" },
  { name: "Imtiaz Ahmed", phone: "+91 9163345678", courseId: "eh" },
  { name: "Megha Jain", phone: "+91 9831122334", courseId: "soc" },
];

/** Rows of the sample spreadsheet shown by "Import from Excel". Two of them have mistakes. */
export const importFileName = "new-admissions-dec-2026.xlsx";
export const importRows: { name: string; phone: string; batchId: string }[] = [
  { name: "Ritam Chowdhury", phone: "9830012345", batchId: "KOL-EH-07" },
  { name: "Sanjana Iyer", phone: "98765432", batchId: "KOL-SOC-03" },
  { name: "Dipankar Hazra", phone: "9123456780", batchId: "KOL-WP-04" },
  { name: "Farida Begum", phone: "9007112233", batchId: "KOL-WP-04" },
  { name: "Aman Verma", phone: "9811002200", batchId: "DEL-NS-09" },
  { name: "Lopamudra Sen", phone: "9433556677", batchId: "KOL-EH-07" },
];

export const paymentModes = ["Cash", "UPI", "Card", "Bank transfer", "Cheque"];

/** Due dates of a new admission's instalments, one month apart from today. */
export const admissionDueDates = ["24 Dec 2026", "24 Jan 2027", "24 Feb 2027", "24 Mar 2027"];

export const branchGstin = { kolkata: "19AAAAA0000A1Z5", delhi: "07AAAAA0000A1Z5" };
