import { createFileRoute } from "@tanstack/react-router";
import { UserPlus } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { AddUserDialog } from "@/components/admin/add-user-dialog";
import { AdminHeader, EmptyRow, TableCard } from "@/components/admin/bits";
import { useAdmin } from "@/components/admin-state";
import { Pill } from "@/components/dashboard/parts";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { branchName } from "@/data/admin";
import { canDeactivate, type UserRole } from "@/data/rules";
import { pageMeta } from "@/lib/meta";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/users")({
  head: () => ({
    meta: pageMeta("Users and Roles", "Everyone who can sign in, their roles, and their two-step login setting."),
  }),
  component: UsersPage,
});

const roleStyle: Record<UserRole, string> = {
  Admin: "border-primary/40 bg-primary/15 text-primary",
  Trainer: "border-chart-3/40 bg-chart-3/15 text-foreground",
  Staff: "border-border bg-secondary text-secondary-foreground",
  Student: "border-border bg-transparent text-muted-foreground",
};

function UsersPage() {
  const { me, scope, users, covers, addUser, setUserActive, setTwoStep } = useAdmin();
  const [adding, setAdding] = useState(false);
  const rows = users.filter((user) => covers(user.branchId));
  const active = rows.filter((user) => user.active).length;

  return (
    <>
      <AdminHeader
        title="Users and Roles"
        subtitle={`${rows.length} users, ${active} active, ${rows.filter((user) => user.twoStep).length} with two-step login.`}
      >
        <Button onClick={() => setAdding(true)}>
          <UserPlus className="size-4" /> Add user
        </Button>
      </AdminHeader>

      <TableCard>
        <Table className="min-w-[52rem]">
          <TableHeader>
            <TableRow>
              <TableHead>User</TableHead>
              <TableHead>Roles</TableHead>
              <TableHead>Branch</TableHead>
              <TableHead>Last login</TableHead>
              <TableHead>Two-step login</TableHead>
              <TableHead>Status</TableHead>
              <TableHead className="text-right">Action</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {rows.length === 0 ? <EmptyRow columns={7}>No users at this branch.</EmptyRow> : null}
            {rows.map((user) => (
              <TableRow key={user.id} data-testid="user-row" className={cn(!user.active && "opacity-60")}>
                <TableCell>
                  <p className="font-medium">
                    {user.name}
                    {user.id === me.id ? <span className="ml-1.5 text-xs text-muted-foreground">(you)</span> : null}
                  </p>
                  <p className="font-mono text-xs text-muted-foreground">{user.email}</p>
                </TableCell>
                <TableCell>
                  <div className="flex flex-wrap gap-1">
                    {user.roles.map((role) => (
                      <span
                        key={role}
                        data-testid="role-badge"
                        className={cn(
                          "inline-flex items-center rounded-full border px-2 py-0.5 text-[11px] font-medium",
                          roleStyle[role],
                        )}
                      >
                        {role}
                      </span>
                    ))}
                  </div>
                </TableCell>
                <TableCell>{branchName(user.branchId)}</TableCell>
                <TableCell className="text-muted-foreground">{user.lastLogin}</TableCell>
                <TableCell>
                  <div className="flex items-center gap-2">
                    <Switch
                      checked={user.twoStep}
                      disabled={!user.active}
                      aria-label={`Two-step login for ${user.name}`}
                      onCheckedChange={(checked) => {
                        setTwoStep(user.id, checked);
                        toast.success(`Two-step login turned ${checked ? "on" : "off"} for ${user.name}`);
                      }}
                    />
                    <span className="text-xs text-muted-foreground">{user.twoStep ? "On" : "Off"}</span>
                  </div>
                </TableCell>
                <TableCell>
                  <Pill tone={user.active ? "primary" : "muted"}>{user.active ? "Active" : "Deactivated"}</Pill>
                </TableCell>
                <TableCell className="text-right">
                  {canDeactivate(user.id, me.id) ? (
                    <Button
                      size="sm"
                      variant={user.active ? "outline" : "secondary"}
                      aria-label={`${user.active ? "Deactivate" : "Reactivate"} ${user.name}`}
                      onClick={() => {
                        setUserActive(user.id, !user.active);
                        toast.success(
                          user.active
                            ? `${user.name} was deactivated and can no longer sign in`
                            : `${user.name} can sign in again`,
                        );
                      }}
                    >
                      {user.active ? "Deactivate" : "Reactivate"}
                    </Button>
                  ) : (
                    <span className="text-xs text-muted-foreground">Your account</span>
                  )}
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </TableCard>
      <p className="mt-3 text-xs text-muted-foreground">
        Adding, deactivating and two-step changes are recorded in the Audit Log.
      </p>

      <AddUserDialog
        open={adding}
        onOpenChange={setAdding}
        existingEmails={users.map((user) => user.email)}
        defaultBranch={scope}
        onAdd={(user) => {
          addUser(user);
          toast.success(`${user.name.trim()} was added`, { description: user.roles.join(", ") });
        }}
      />
    </>
  );
}
