import { useState, type FormEvent } from "react";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { branchName, type BranchScope } from "@/data/admin";
import { branches } from "@/data/mock";
import { newUserErrors, userRoles, type UserRole } from "@/data/rules";

const branchChoices: BranchScope[] = ["all", ...branches.map((branch) => branch.id)];

export function AddUserDialog({
  open,
  onOpenChange,
  existingEmails,
  defaultBranch,
  onAdd,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  existingEmails: string[];
  defaultBranch: BranchScope;
  onAdd: (user: { name: string; email: string; roles: UserRole[]; branchId: BranchScope }) => void;
}) {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [roles, setRoles] = useState<UserRole[]>([]);
  const [branchId, setBranchId] = useState<BranchScope>(defaultBranch);
  const [errors, setErrors] = useState<string[]>([]);

  const submit = (event: FormEvent) => {
    event.preventDefault();
    const problems = newUserErrors({ name, email, roles }, existingEmails);
    setErrors(problems);
    if (problems.length > 0) return;
    onAdd({ name, email, roles, branchId });
    setName("");
    setEmail("");
    setRoles([]);
    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="rounded-2xl sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Add user</DialogTitle>
          <DialogDescription>A user can hold more than one role.</DialogDescription>
        </DialogHeader>
        <form onSubmit={submit} className="space-y-4" noValidate>
          <div className="space-y-1.5">
            <Label htmlFor="user-name">Full name</Label>
            <Input id="user-name" value={name} onChange={(event) => setName(event.target.value)} className="rounded-lg" />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="user-email">Email</Label>
            <Input
              id="user-email"
              type="email"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              className="rounded-lg"
            />
          </div>
          <fieldset>
            <legend className="text-sm font-medium">Roles</legend>
            <div className="mt-2 grid grid-cols-2 gap-2">
              {userRoles.map((role) => (
                <label
                  key={role}
                  className="flex cursor-pointer items-center gap-2 rounded-lg border px-3 py-2 text-sm has-[[data-state=checked]]:border-primary/50"
                >
                  <Checkbox
                    checked={roles.includes(role)}
                    onCheckedChange={(checked) =>
                      setRoles((prev) =>
                        checked === true ? [...prev, role] : prev.filter((entry) => entry !== role),
                      )
                    }
                  />
                  {role}
                </label>
              ))}
            </div>
          </fieldset>
          <div className="space-y-1.5">
            <Label htmlFor="user-branch">Branch</Label>
            <Select
              value={branchId}
              onValueChange={(value) => {
                const picked = branchChoices.find((choice) => choice === value);
                if (picked) setBranchId(picked);
              }}
            >
              <SelectTrigger id="user-branch" className="rounded-lg">
                <SelectValue>{branchName(branchId)}</SelectValue>
              </SelectTrigger>
              <SelectContent>
                {branchChoices.map((choice) => (
                  <SelectItem key={choice} value={choice}>
                    {branchName(choice)}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          {errors.length > 0 ? (
            <ul role="alert" className="space-y-1 text-xs text-destructive">
              {errors.map((error) => (
                <li key={error}>{error}</li>
              ))}
            </ul>
          ) : null}
          <DialogFooter>
            <Button type="button" variant="ghost" onClick={() => onOpenChange(false)}>
              Cancel
            </Button>
            <Button type="submit">Add user</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
