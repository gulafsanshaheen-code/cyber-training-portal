import { createContext, useContext, useMemo, useState, type ReactNode } from "react";
import {
  ADMIN_NAME,
  ADMIN_USER_ID,
  auditTimeNow,
  baseAudit,
  baseBatches,
  baseBranchDetails,
  baseCourses,
  baseRequests,
  baseTemplates,
  baseUsers,
  DEFAULT_RETENTION_DAYS,
  inScope,
  labTemplates,
  userEmail,
  type AdminBatch,
  type AdminCourse,
  type AuditEntry,
  type BranchDetails,
  type BranchScope,
  type PortalUser,
} from "@/data/admin";
import { students, type BranchId } from "@/data/mock";
import { nextRequestStatus, type RequestStatus, type UserRole } from "@/data/rules";
import { useDemo } from "./demo-context";

/** Everything the admin changed during this visit. Kept in memory; resets on reload. */
interface AdminData {
  addedUsers: PortalUser[];
  userChanges: Record<string, { active?: boolean; twoStep?: boolean }>;
  addedCourses: AdminCourse[];
  courseActive: Record<string, boolean>;
  addedBatches: AdminBatch[];
  batchTrainer: Record<string, string>;
  /** Student ID to the batch they were moved to, or null once withdrawn. */
  enrolment: Record<string, string | null>;
  labLimits: Record<string, number>;
  labsStopped: boolean;
  audit: AuditEntry[];
  requestStatus: Record<string, RequestStatus>;
  branchDetails: Partial<Record<BranchId, BranchDetails>>;
  templates: Record<string, { enabled: boolean; text: string }>;
  retentionDays: number;
  autoDelete: boolean;
}

const emptyData = (): AdminData => ({
  addedUsers: [],
  userChanges: {},
  addedCourses: [],
  courseActive: {},
  addedBatches: [],
  batchTrainer: {},
  enrolment: {},
  labLimits: {},
  labsStopped: false,
  audit: [],
  requestStatus: {},
  branchDetails: {},
  templates: {},
  retentionDays: DEFAULT_RETENTION_DAYS,
  autoDelete: true,
});

type Change = (data: AdminData) => AdminData;

/** Records a sensitive change at the top of the audit log. */
const logged =
  (action: string, detail: string, branchId: BranchScope): Change =>
  (data) => ({
    ...data,
    audit: [
      {
        id: `AL-${2049 + data.audit.length}`,
        time: auditTimeNow,
        user: ADMIN_NAME,
        action,
        detail,
        branchId,
      },
      ...data.audit,
    ],
  });

const AdminStateContext = createContext<{
  data: AdminData;
  setData: (change: Change) => void;
} | null>(null);

export function AdminStateProvider({ children }: { children: ReactNode }) {
  const [data, setData] = useState<AdminData>(emptyData);
  const value = useMemo(() => ({ data, setData }), [data]);
  return <AdminStateContext.Provider value={value}>{children}</AdminStateContext.Provider>;
}

function view(data: AdminData) {
  const users = [...data.addedUsers, ...baseUsers].map((user) => ({ ...user, ...data.userChanges[user.id] }));
  const courses = [...baseCourses, ...data.addedCourses].map((course) => ({
    ...course,
    active: data.courseActive[course.id] ?? course.active,
  }));
  const batches = [...baseBatches, ...data.addedBatches].map((batch) => ({
    ...batch,
    trainerId: data.batchTrainer[batch.id] ?? batch.trainerId,
  }));
  const enrolments = students.flatMap((student) => {
    const batchId = student.id in data.enrolment ? data.enrolment[student.id] : student.batchId;
    return batchId ? [{ student, batchId }] : [];
  });
  return {
    users,
    courses,
    batches,
    enrolments,
    withdrawn: students.length - enrolments.length,
    labs: labTemplates.map((template) => ({
      ...template,
      sessions: data.labsStopped ? 0 : template.sessions,
      limit: data.labLimits[template.lab.id] ?? template.limit,
    })),
    labsStopped: data.labsStopped,
    audit: [...data.audit, ...baseAudit],
    requests: baseRequests.map((request) => ({
      ...request,
      status: data.requestStatus[request.id] ?? request.status,
    })),
    branchDetails: baseBranchDetails.map((branch) => data.branchDetails[branch.id] ?? branch),
    templates: baseTemplates.map((template) => ({ ...template, ...data.templates[template.id] })),
    retentionDays: data.retentionDays,
    autoDelete: data.autoDelete,
  };
}

/** The signed-in admin of the demo, the branches they are looking at, and what they changed this visit. */
export function useAdmin() {
  const { scope } = useDemo();
  const store = useContext(AdminStateContext);
  if (!store) throw new Error("useAdmin must be used inside AdminStateProvider");
  const { data, setData } = store;
  const current = view(data);
  const find = (userId: string) => current.users.find((user) => user.id === userId);

  return {
    ...current,
    me: { id: ADMIN_USER_ID, name: ADMIN_NAME },
    scope,
    /** True when the branch switcher covers this branch. */
    covers: (branchId: BranchScope) => inScope(scope, branchId),

    addUser: (input: { name: string; email: string; roles: UserRole[]; branchId: BranchScope }) => {
      const name = input.name.trim();
      setData((prev) =>
        logged("User added", `${name}: ${input.roles.join(", ")}`, input.branchId)({
          ...prev,
          addedUsers: [
            {
              id: `U-${String(baseUsers.length + prev.addedUsers.length + 1).padStart(3, "0")}`,
              name,
              email: input.email.trim().toLowerCase() || userEmail(name),
              roles: input.roles,
              branchId: input.branchId,
              active: true,
              twoStep: false,
              lastLogin: "Never",
            },
            ...prev.addedUsers,
          ],
        }),
      );
    },
    setUserActive: (userId: string, active: boolean) => {
      const user = find(userId);
      if (!user) return;
      setData((prev) =>
        logged(active ? "User reactivated" : "User deactivated", `${user.name} (${user.roles.join(", ")})`, user.branchId)({
          ...prev,
          userChanges: { ...prev.userChanges, [userId]: { ...prev.userChanges[userId], active } },
        }),
      );
    },
    setTwoStep: (userId: string, twoStep: boolean) => {
      const user = find(userId);
      if (!user) return;
      setData((prev) =>
        logged("Two-step login changed", `${user.name}: ${twoStep ? "off → on" : "on → off"}`, user.branchId)({
          ...prev,
          userChanges: { ...prev.userChanges, [userId]: { ...prev.userChanges[userId], twoStep } },
        }),
      );
    },

    addCourse: (course: { name: string; durationWeeks: number; fee: number }) => {
      setData((prev) => ({
        ...prev,
        addedCourses: [...prev.addedCourses, { ...course, id: `course-${prev.addedCourses.length + 1}`, active: true }],
      }));
    },
    setCourseActive: (courseId: string, active: boolean) => {
      setData((prev) => ({ ...prev, courseActive: { ...prev.courseActive, [courseId]: active } }));
    },
    addBatch: (batch: Omit<AdminBatch, "id">) => {
      const prefix = batch.branchId === "kolkata" ? "KOL" : "DEL";
      setData((prev) => ({
        ...prev,
        addedBatches: [...prev.addedBatches, { ...batch, id: `${prefix}-NEW-${String(prev.addedBatches.length + 1).padStart(2, "0")}` }],
      }));
    },
    setBatchTrainer: (batchId: string, trainerId: string) => {
      setData((prev) => ({ ...prev, batchTrainer: { ...prev.batchTrainer, [batchId]: trainerId } }));
    },
    /** Moves a student to another batch, or withdraws them with null. */
    setEnrolment: (studentId: string, batchId: string | null) => {
      setData((prev) => ({ ...prev, enrolment: { ...prev.enrolment, [studentId]: batchId } }));
    },

    setLabLimit: (labId: string, limit: number) => {
      setData((prev) => ({ ...prev, labLimits: { ...prev.labLimits, [labId]: limit } }));
    },
    setLabsStopped: (stopped: boolean, sessionsRunning: number) => {
      setData((prev) =>
        logged(
          stopped ? "Emergency shutdown" : "Labs resumed",
          stopped ? `All labs stopped; ${sessionsRunning} sessions ended` : "Students can start lab sessions again",
          "all",
        )({ ...prev, labsStopped: stopped }),
      );
    },

    advanceRequest: (requestId: string) => {
      setData((prev) => {
        const now = prev.requestStatus[requestId] ?? baseRequests.find((request) => request.id === requestId)?.status;
        const next = now ? nextRequestStatus(now) : null;
        return next ? { ...prev, requestStatus: { ...prev.requestStatus, [requestId]: next } } : prev;
      });
    },

    saveBranch: (details: BranchDetails) => {
      setData((prev) => ({ ...prev, branchDetails: { ...prev.branchDetails, [details.id]: details } }));
    },
    saveTemplate: (templateId: string, enabled: boolean, text: string) => {
      setData((prev) => ({ ...prev, templates: { ...prev.templates, [templateId]: { enabled, text } } }));
    },
    setRetention: (retentionDays: number, autoDelete: boolean) => {
      setData((prev) => ({ ...prev, retentionDays, autoDelete }));
    },
  };
}
