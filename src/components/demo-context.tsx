import { createContext, useContext, useMemo, useState, type ReactNode } from "react";
import type { BranchId, Role } from "@/data/mock";

interface DemoState {
  role: Role;
  branch: BranchId;
  setRole: (role: Role) => void;
  setBranch: (branch: BranchId) => void;
}

const DemoContext = createContext<DemoState | null>(null);

/** Holds the role and branch picked in the top bar. Demo only: there is no sign-in. */
export function DemoProvider({ children }: { children: ReactNode }) {
  const [role, setRole] = useState<Role>("student");
  const [branch, setBranch] = useState<BranchId>("kolkata");
  const value = useMemo(() => ({ role, branch, setRole, setBranch }), [role, branch]);
  return <DemoContext.Provider value={value}>{children}</DemoContext.Provider>;
}

export function useDemo() {
  const ctx = useContext(DemoContext);
  if (!ctx) throw new Error("useDemo must be used inside DemoProvider");
  return ctx;
}
