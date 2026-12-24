import {
  batches,
  courses,
  feePlans,
  labs,
  leads,
  students,
  trainers,
  type BranchId,
  type CourseId,
  type Role,
  type Student,
} from "./mock";

export const courseName = (id: CourseId) => courses.find((c) => c.id === id)?.name ?? id;
export const batchById = (id: string) => batches.find((b) => b.id === id);
export const trainerById = (id: string) => trainers.find((t) => t.id === id);

export const studentsIn = (branch: BranchId) => students.filter((s) => s.branchId === branch);
export const batchesIn = (branch: BranchId) => batches.filter((b) => b.branchId === branch);
export const trainersIn = (branch: BranchId) => trainers.filter((t) => t.branchId === branch);
export const leadsIn = (branch: BranchId) => leads.filter((l) => l.branchId === branch);

export function feeSummary(student: Student) {
  const plan = feePlans.find((p) => p.courseId === student.courseId);
  const instalments = plan?.instalments ?? [];
  const total = plan?.total ?? 0;
  const paid = instalments
    .slice(0, student.instalmentsPaid)
    .reduce((sum, inst) => sum + inst.amount, 0);
  return {
    total,
    paid,
    outstanding: total - paid,
    instalments,
    next: instalments[student.instalmentsPaid],
  };
}

export const labPoints = (student: Student) =>
  labs.slice(0, student.labsCompleted).reduce((sum, lab) => sum + lab.points, 0);

export const average = (values: number[]) =>
  values.length === 0 ? 0 : Math.round(values.reduce((a, b) => a + b, 0) / values.length);

export const initials = (name: string) =>
  name
    .split(" ")
    .map((part) => part.charAt(0))
    .slice(0, 2)
    .join("")
    .toUpperCase();

const staffNames: Record<BranchId, string> = {
  kolkata: "Ritika Dey",
  delhi: "Mohit Bansal",
};

/** Who the demo pretends is signed in for a role and branch. */
export function persona(role: Role, branch: BranchId): { name: string; title: string } {
  if (role === "student") {
    const me = studentsIn(branch)[0];
    return { name: me?.name ?? "Student", title: me ? courseName(me.courseId) : "Student" };
  }
  if (role === "trainer") {
    const me = trainersIn(branch)[0];
    return { name: me?.name ?? "Trainer", title: me?.speciality ?? "Trainer" };
  }
  if (role === "staff") return { name: staffNames[branch], title: "Admissions counsellor" };
  return { name: "Dr. Kaushik Roy", title: "Institute admin" };
}

/** The student the demo treats as signed in at a branch: the first one on its roll. */
export function demoStudent(branch: BranchId): Student {
  const student = studentsIn(branch)[0];
  if (!student) throw new Error(`No sample student in ${branch}`);
  return student;
}
