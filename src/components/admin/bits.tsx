import type { ReactNode } from "react";
import { DashboardHeader } from "@/components/dashboard/parts";
import { useAdmin } from "@/components/admin-state";
import { branchName } from "@/data/admin";
import { cn } from "@/lib/utils";

/** Page heading of an admin page: names the admin and the branches the switcher covers. */
export function AdminHeader({
  title,
  subtitle,
  children,
}: {
  title: string;
  subtitle: string;
  children?: ReactNode;
}) {
  const { me, scope } = useAdmin();
  return (
    <div className="grid grid-cols-1 gap-x-4 sm:grid-cols-[minmax(0,1fr)_auto] sm:items-start">
      <DashboardHeader eyebrow={`Admin · ${me.name} · ${branchName(scope)}`} title={title} subtitle={subtitle} />
      {children ? <div className="mb-6 flex flex-wrap gap-2 sm:justify-end">{children}</div> : null}
    </div>
  );
}

/** A table inside a rounded card that scrolls sideways on narrow screens. */
export function TableCard({ className, children }: { className?: string; children: ReactNode }) {
  return <div className={cn("overflow-x-auto rounded-2xl border bg-card", className)}>{children}</div>;
}

export function EmptyRow({ columns, children }: { columns: number; children: ReactNode }) {
  return (
    <tr>
      <td colSpan={columns} className="px-4 py-8 text-center text-sm text-muted-foreground">
        {children}
      </td>
    </tr>
  );
}
