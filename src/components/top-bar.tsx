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
import { branches, DEMO_TODAY, type BranchId, type Role } from "@/data/mock";
import { roleLabels } from "@/data/nav";
import { useDemo } from "./demo-context";

const roles = Object.keys(roleLabels) as Role[];

export function TopBar() {
  const { role, branch, setRole, setBranch } = useDemo();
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
              setRole(value as Role);
              // The other pages differ per role, so a role change lands on that role's dashboard.
              void navigate({ to: "/" });
            }}
          >
            <SelectTrigger aria-label="Role" className="h-9 gap-2 rounded-lg bg-card md:w-36">
              <div className="flex min-w-0 items-center gap-2">
                <UserRound className="size-4 shrink-0 text-primary" />
                <SelectValue />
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

          <Select value={branch} onValueChange={(value) => setBranch(value as BranchId)}>
            <SelectTrigger aria-label="Branch" className="h-9 gap-2 rounded-lg bg-card md:w-36">
              <div className="flex min-w-0 items-center gap-2">
                <MapPin className="size-4 shrink-0 text-primary" />
                <SelectValue />
              </div>
            </SelectTrigger>
            <SelectContent>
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
