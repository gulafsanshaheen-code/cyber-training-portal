import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import {
  ADMIN_NAME,
  ADMIN_USER_ID,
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

/** Demo admin state persisted in this browser. Production requires server storage and authorization. */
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
        id: "AL-" + Date.now() + "-" + data.audit.length,
        time: new Date().toLocaleString("en-IN", { dateStyle: "medium", timeStyle: "short" }),
        user: ADMIN_NAME,
        action,
        detail,
        branchId,
      },
      ...data.audit,
    ],
  });

const STORAGE_KEY = "cryptus-admin-demo-v2";
const isAdminData = (value: unknown): value is AdminData =>
  !!value && typeof value === "object" && "addedUsers" in value && "audit" in value;

const AdminStateContext = createContext<{
  data: AdminData;
  setData: (change: Change) => void;
} | null>(null);

export function AdminStateProvider({ children }: { children: ReactNode }) {
  const [data, setData] = useState<AdminData>(emptyData);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed: unknown = JSON.parse(raw);
        if (isAdminData(parsed)) setData({ ...emptyData(), ...parsed });
      }
    } catch {
      // Corrupt or blocked storage must not prevent the demo from opening.
    } finally {
      setHydrated(true);
    }
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    } catch {
      // Storage may be disabled or full; keep the current session usable.
    }
  }, [data, hydrated]);

  const value = useMemo(() => ({ data, setData }), [data]);
  return <AdminStateContext.Provider value={value}>{children}</AdminStateContext.Provider>;
}

function view(data: AdminData) {
  const users = [...data.addedUsers, ...baseUsers].map((user) => ({ ...user, ...data.userChanges[user.id] }));
  const courses = [...baseCourses.filter((course) => !data.addedCourses.some((added) => added.id === course.id)), ...data.addedCourses].map((course) => ({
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
      if (!course.name.trim() || !Number.isInteger(course.durationWeeks) || course.durationWeeks < 1 || !Number.isFinite(course.fee) || course.fee < 0) return;
      setData((prev) => logged("Course added", course.name + " · " + course.durationWeeks + " weeks · ₹" + course.fee.toLocaleString("en-IN"), "all")({
        ...prev,
        addedCourses: [...prev.addedCourses, { ...course, id: "course-" + (prev.addedCourses.length + 1), active: true }],
      }));
    },
    setCourseActive: (courseId: string, active: boolean) => {
      const course = current.courses.find((item) => item.id === courseId);
      setData((prev) => logged("Course status changed", (course?.name ?? courseId) + ": " + (active ? "active" : "paused"), "all")({
        ...prev, courseActive: { ...prev.courseActive, [courseId]: active },
      }));
    },
    updateCourse: (courseId: string, details: { name: string; durationWeeks: number; fee: number }) => {
      const course = current.courses.find((item) => item.id === courseId);
      if (!course || !details.name.trim() || !Number.isInteger(details.durationWeeks) || details.durationWeeks < 1 || details.fee < 0) return;
      setData((prev) => logged("Course details edited", course.name + " → " + details.name + " · " + details.durationWeeks + " weeks · ₹" + details.fee.toLocaleString("en-IN"), "all")({
        ...prev,
        addedCourses: prev.addedCourses.some(item => item.id === courseId)
          ? prev.addedCourses.map(item => item.id === courseId ? { ...item, ...details } : item)
          : [...prev.addedCourses, { ...course, ...details }],
      }));
    },
    addBatch: (batch: Omit<AdminBatch, "id">) => {
      const prefix = batch.branchId === "kolkata" ? "KOL" : "DEL";
      setData((prev) => logged("Batch created", batch.name + " · " + batch.branchId + " · " + batch.courseId, batch.branchId)({
        ...prev,
        addedBatches: [...prev.addedBatches, { ...batch, id: prefix + "-NEW-" + String(prev.addedBatches.length + 1).padStart(2, "0") }],
      }));
    },
    setBatchTrainer: (batchId: string, trainerId: string) => {
      const batch = current.batches.find((item) => item.id === batchId);
      setData((prev) => logged("Batch trainer changed", (batch?.name ?? batchId) + ": " + (batch?.trainerId ?? "unassigned") + " → " + trainerId, batch?.branchId ?? "all")({
        ...prev, batchTrainer: { ...prev.batchTrainer, [batchId]: trainerId },
      }));
    },
    /** Moves a student to another batch, or withdraws them with null. */
    setEnrolment: (studentId: string, batchId: string | null) => {
      const previous = current.enrolments.find((item) => item.student.id === studentId)?.batchId ?? "withdrawn";
      const student = students.find((item) => item.id === studentId);
      if (!student) return;
      setData((prev) => logged("Enrolment changed", student.name + ": " + previous + " → " + (batchId ?? "withdrawn"), student.branchId)({
        ...prev, enrolment: { ...prev.enrolment, [studentId]: batchId },
      }));
    },

    setLabLimit: (labId: string, limit: number) => {
      const safeLimit = Math.min(50, Math.max(1, Math.floor(limit)));
      const previous = current.labs.find((item) => item.lab.id === labId)?.limit ?? 0;
      if (safeLimit === previous) return;
      setData((prev) => logged("Lab concurrency limit changed", labId + ": " + previous + " → " + safeLimit, "all")({
        ...prev, labLimits: { ...prev.labLimits, [labId]: safeLimit },
      }));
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
        if (!next) return prev;
        const request = baseRequests.find((item) => item.id === requestId);
        return logged("Data request status changed", (request?.student.name ?? requestId) + ": " + now + " → " + next, request?.student.branchId ?? "all")({
          ...prev, requestStatus: { ...prev.requestStatus, [requestId]: next },
        });
      });
    },
    completeRequest: (requestId: string, outcome: "data exported" | "deletion simulated") => {
      const request = baseRequests.find((item) => item.id === requestId);
      if (!request) return;
      setData((prev) => logged("Data request completed", request.student.name + ": " + request.type + " · " + outcome, request.student.branchId)({
        ...prev, requestStatus: { ...prev.requestStatus, [requestId]: "Completed" },
      }));
    },

    saveBranch: (details: BranchDetails) => {
      setData((prev) => logged("Branch settings changed", details.name + " contact and statutory details updated", details.id)({
        ...prev, branchDetails: { ...prev.branchDetails, [details.id]: details },
      }));
    },
    saveTemplate: (templateId: string, enabled: boolean, text: string) => {
      const template = current.templates.find((item) => item.id === templateId);
      setData((prev) => logged("Notification template changed", (template?.name ?? templateId) + ": " + (enabled ? "enabled" : "disabled"), "all")({
        ...prev, templates: { ...prev.templates, [templateId]: { enabled, text } },
      }));
    },
    setRetention: (retentionDays: number, autoDelete: boolean) => {
      setData((prev) => logged("Recording retention policy changed", retentionDays + " days · auto-delete " + (autoDelete ? "on" : "off"), "all")({
        ...prev, retentionDays, autoDelete,
      }));
    },
  };
}
