import { createContext, useContext, useMemo, useState, type ReactNode } from "react";
import {
  batches,
  counsellors,
  leads as sampleLeads,
  students as sampleStudents,
  type BranchId,
  type CourseId,
  type Lead,
  type LeadStatus,
  type Student,
} from "@/data/mock";
import { roundRobin } from "@/data/rules";
import { enquiryPool, formatDay, initialNotes, TODAY, TODAY_ISO, type LeadNote } from "@/data/staff";
import { persona } from "@/data/selectors";
import { useDemo } from "./demo-context";

export interface Payment {
  studentId: string;
  /** Which instalment it paid, starting at 0. */
  index: number;
  mode: string;
  reference: string;
}

/** Everything the staff member changed during this visit. Kept in memory; resets on reload. */
interface StaffData {
  leads: Lead[];
  addedNotes: Record<string, LeadNote[]>;
  newStudents: Student[];
  payments: Payment[];
  enquiries: number;
}

const StaffStateContext = createContext<{
  data: StaffData;
  setData: (change: (data: StaffData) => StaffData) => void;
} | null>(null);

export function StaffStateProvider({ children }: { children: ReactNode }) {
  const [data, setData] = useState<StaffData>(() => ({
    leads: sampleLeads,
    addedNotes: {},
    newStudents: [],
    payments: [],
    enquiries: 0,
  }));
  const value = useMemo(() => ({ data, setData }), [data]);
  return <StaffStateContext.Provider value={value}>{children}</StaffStateContext.Provider>;
}

export interface AdmissionForm {
  name: string;
  phone: string;
  courseId: CourseId;
  batchId: string;
}

const firstStudentNumber = 1001 + sampleStudents.length;

const patchLead = (leadId: string, patch: Partial<Lead>) => (prev: StaffData): StaffData => ({
  ...prev,
  leads: prev.leads.map((lead) => (lead.id === leadId ? { ...lead, ...patch } : lead)),
});

const newStudent = (form: AdmissionForm, branchId: BranchId, number: number): Student => ({
  id: `CCP-${number}`,
  name: form.name.trim(),
  batchId: form.batchId,
  branchId,
  courseId: form.courseId,
  phone: form.phone.trim(),
  attendance: 0,
  labsCompleted: 0,
  instalmentsPaid: 0,
  overdue: false,
  nextDueDate: TODAY,
});

export function useStaff() {
  const { branch } = useDemo();
  const store = useContext(StaffStateContext);
  if (!store) throw new Error("useStaff must be used inside StaffStateProvider");
  const { data, setData } = store;
  const me = persona("staff", branch);

  const paidNow = (studentId: string) =>
    data.payments.filter((payment) => payment.studentId === studentId).length;
  /** Sample and newly admitted students as first recorded, before this visit's payments. */
  const baseStudents = [...sampleStudents, ...data.newStudents];
  const students = baseStudents.map((student) => {
    const extra = paidNow(student.id);
    return extra === 0
      ? student
      : { ...student, instalmentsPaid: student.instalmentsPaid + extra, overdue: false };
  });

  const note = (leadId: string, text: string, by = me.name) => (prev: StaffData): StaffData => ({
    ...prev,
    addedNotes: {
      ...prev.addedNotes,
      [leadId]: [...(prev.addedNotes[leadId] ?? []), { when: TODAY, by, text }],
    },
  });
  return {
    me,
    branch,
    leads: data.leads.filter((lead) => lead.branchId === branch),
    students,
    baseStudents,
    payments: data.payments,
    paidNow,
    notesFor: (lead: Lead) => [...initialNotes(lead), ...(data.addedNotes[lead.id] ?? [])],

    moveLead: (leadId: string, status: LeadStatus) => {
      setData((prev) =>
        note(
          leadId,
          `Moved to ${status}.`,
        )(
          patchLead(leadId, {
            status,
            ...(status === "Admitted" || status === "Lost" ? { followUp: null } : {}),
          })(prev),
        ),
      );
    },
    addNote: (leadId: string, text: string) => {
      setData(note(leadId, text));
    },
    scheduleFollowUp: (leadId: string, iso: string) => {
      setData((prev) =>
        note(leadId, `Follow-up scheduled for ${formatDay(iso)}.`)(
          patchLead(leadId, { followUp: iso })(prev),
        ),
      );
    },

    /** Adds a website enquiry to New and returns the counsellor it was assigned to. */
    simulateEnquiry: () => {
      const sample = enquiryPool[data.enquiries % enquiryPool.length];
      const counsellor = roundRobin(counsellors[branch], data.enquiries) ?? me.name;
      if (!sample) return counsellor;
      const id = `LD-${String(sampleLeads.length + data.enquiries + 1).padStart(3, "0")}`;
      setData((prev) =>
        note(
          id,
          `Auto-assigned to ${counsellor} (round-robin).`,
          "System",
        )({
          ...prev,
          enquiries: prev.enquiries + 1,
          leads: [
            {
              id,
              name: sample.name,
              phone: sample.phone,
              source: "Website",
              status: "New",
              courseId: sample.courseId,
              branchId: branch,
              date: "24 Dec",
              counsellor,
              followUp: TODAY_ISO,
            },
            ...prev.leads,
          ],
        }),
      );
      return counsellor;
    },

    /** Turns a lead into a student record and returns it. */
    admit: (leadId: string, form: AdmissionForm) => {
      const student = newStudent(form, branch, firstStudentNumber + data.newStudents.length);
      setData((prev) =>
        note(
          leadId,
          `Converted to admission. Student ID ${student.id}.`,
        )(
          patchLead(leadId, { status: "Admitted", followUp: null })({
            ...prev,
            newStudents: [...prev.newStudents, student],
          }),
        ),
      );
      return student;
    },

    importStudents: (rows: { name: string; phone: string; batchId: string }[]) => {
      const added = rows.flatMap((row, i) => {
        const batch = batches.find((entry) => entry.id === row.batchId);
        return batch
          ? [
              newStudent(
                { name: row.name, phone: `+91 ${row.phone}`, courseId: batch.courseId, batchId: batch.id },
                batch.branchId,
                firstStudentNumber + data.newStudents.length + i,
              ),
            ]
          : [];
      });
      setData((prev) => ({ ...prev, newStudents: [...prev.newStudents, ...added] }));
      return added.length;
    },

    recordPayment: (payment: Payment) => {
      setData((prev) => ({ ...prev, payments: [...prev.payments, payment] }));
    },
  };
}
