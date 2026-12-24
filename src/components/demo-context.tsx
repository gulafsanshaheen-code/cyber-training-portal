import { createContext, useContext, useMemo, useState, type ReactNode } from "react";
import type { BranchScope } from "@/data/admin";
import type { BranchId, Role } from "@/data/mock";

interface DemoState {
  role: Role;
  /** The branch every non-admin page works in; for the admin on "All branches", the last one picked. */
  branch: BranchId;
  /** What the branch switcher shows: "all" only for the admin. */
  scope: BranchScope;
  setRole: (role: Role) => void;
  setScope: (scope: BranchScope) => void;
}

const DemoContext = createContext<DemoState | null>(null);

/** Holds the role and branch picked in the top bar. Demo only: there is no sign-in. */
export function DemoProvider({ children }: { children: ReactNode }) {
  const [role, setRole] = useState<Role>("student");
  const [branch, setBranch] = useState<BranchId>("kolkata");
  const [allBranches, setAllBranches] = useState(false);

  const value = useMemo<DemoState>(
    () => ({
      role,
      branch,
      scope: role === "admin" && allBranches ? "all" : branch,
      setRole,
      setScope: (scope) => {
        setAllBranches(scope === "all");
        if (scope !== "all") setBranch(scope);
      },
    }),
    [role, branch, allBranches],
  );
  return <DemoContext.Provider value={value}>{children}</DemoContext.Provider>;
}

export function useDemo() {
  const ctx = useContext(DemoContext);
  if (!ctx) throw new Error("useDemo must be used inside DemoProvider");
  return ctx;
}
