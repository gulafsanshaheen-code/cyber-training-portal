import { useNavigate } from "@tanstack/react-router";
import { MapPin, UserRound } from "lucide-react";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { SidebarTrigger } from "@/components/ui/sidebar";
import { branchName } from "@/data/admin";
import { branches, DEMO_TODAY, type Role } from "@/data/mock";
import { roleLabels } from "@/data/nav";
import { useDemo } from "./demo-context";

const roles: Role[] = ["student", "trainer", "staff", "admin"];

export function TopBar() {
  const { role, scope, setRole, setScope } = useDemo();
  const navigate = useNavigate();

  return (
    <header className="sticky top-0 z-20 border-b bg-background/80 backdrop-blur-md">
      <div className="flex flex-wrap items-center gap-x-3 gap-y-2 px-3 py-2.5 md:px-6">
        <SidebarTrigger className="shrink-0" />
        <p className="min-w-0 flex-1 truncate text-sm text-muted-foreground">{DEMO_TODAY}</p>

        <span className="inline-flex shrink-0 items-center gap-1.5 rounded-full border border-primary/30 bg-primary/10 px-2.5 py-1 font-mono text-[11px] font-medium text-primary md:order-last">
          <span className="size-1.5 rounded-full bg-primary" aria-hidden="true" />
          Demo - sample data
        </span>

        <div className="grid w-full grid-cols-2 gap-2 md:flex md:w-auto">
          <Select
            value={role}
            onValueChange={(value) => {
              const picked = roles.find((id) => id === value);
              if (!picked) return;
              setRole(picked);
              // The other pages differ per role, so a role change lands on that role's dashboard.
              void navigate({ to: "/" });
            }}
          >
            <SelectTrigger aria-label="Role" className="h-9 gap-2 rounded-lg bg-card md:w-36">
              <div className="flex min-w-0 items-center gap-2">
                <UserRound className="size-4 shrink-0 text-primary" />
                <SelectValue>{roleLabels[role]}</SelectValue>
              </div>
            </SelectTrigger>
            <SelectContent>
              {roles.map((id) => (
                <SelectItem key={id} value={id}>
                  {roleLabels[id]}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>

          <Select
            value={scope}
            onValueChange={(value) => {
              if (value === "all") return setScope("all");
              const picked = branches.find((item) => item.id === value);
              if (picked) setScope(picked.id);
            }}
          >
            <SelectTrigger aria-label="Branch" className="h-9 gap-2 rounded-lg bg-card md:w-40">
              <div className="flex min-w-0 items-center gap-2">
                <MapPin className="size-4 shrink-0 text-primary" />
                <SelectValue>{branchName(scope)}</SelectValue>
              </div>
            </SelectTrigger>
            <SelectContent>
              {/* Only the admin works across branches. */}
              {role === "admin" ? <SelectItem value="all">All branches</SelectItem> : null}
              {branches.map((item) => (
                <SelectItem key={item.id} value={item.id}>
                  {item.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>
    </header>
  );
}
