import { useState, type FormEvent } from "react";
import type { Payment } from "@/components/staff-state";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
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
import { paymentModes, TODAY_ISO } from "@/data/staff";
import { formatINR } from "@/lib/format";

export interface DueItem {
  studentId: string;
  name: string;
  /** Which instalment is next, starting at 0. */
  index: number;
  label: string;
  amount: number;
}

function PaymentForm({
  dues,
  initialStudentId,
  onSave,
  onClose,
}: {
  dues: DueItem[];
  initialStudentId: string;
  onSave: (payment: Payment) => void;
  onClose: () => void;
}) {
  const [studentId, setStudentId] = useState(initialStudentId);
  const [mode, setMode] = useState(paymentModes[0] ?? "Cash");
  const [reference, setReference] = useState("");
  const [date, setDate] = useState(TODAY_ISO);
  const due = dues.find((item) => item.studentId === studentId);

  const submit = (event: FormEvent) => {
    event.preventDefault();
    if (!due) return;
    onSave({ studentId: due.studentId, index: due.index, mode, reference: reference.trim() });
  };

  return (
    <form onSubmit={submit} className="space-y-4">
      <div className="space-y-1.5">
        <Label htmlFor="pay-student">Student</Label>
        <Select value={studentId} onValueChange={setStudentId}>
          <SelectTrigger id="pay-student" className="rounded-lg">
            <SelectValue placeholder="Choose a student" />
          </SelectTrigger>
          <SelectContent>
            {dues.map((item) => (
              <SelectItem key={item.studentId} value={item.studentId}>
                {item.name} ({item.studentId})
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <div className="rounded-2xl border bg-card p-4">
        <p className="text-xs text-muted-foreground">{due ? due.label : "Instalment"}</p>
        <p className="font-display text-3xl font-semibold">{due ? formatINR(due.amount) : "–"}</p>
        <p className="mt-1 text-xs text-muted-foreground">
          The full instalment is recorded. GST is included in the amount.
        </p>
      </div>

      <div className="grid gap-3 sm:grid-cols-2">
        <div className="space-y-1.5">
          <Label htmlFor="pay-mode">Payment mode</Label>
          <Select value={mode} onValueChange={setMode}>
            <SelectTrigger id="pay-mode" className="rounded-lg">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {paymentModes.map((option) => (
                <SelectItem key={option} value={option}>
                  {option}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="pay-date">Received on</Label>
          <Input
            id="pay-date"
            type="date"
            value={date}
            max={TODAY_ISO}
            onChange={(event) => setDate(event.target.value)}
            className="rounded-lg"
          />
        </div>
        <div className="space-y-1.5 sm:col-span-2">
          <Label htmlFor="pay-ref">Reference number (optional)</Label>
          <Input
            id="pay-ref"
            value={reference}
            onChange={(event) => setReference(event.target.value)}
            placeholder="Cheque, UTR or slip number"
            className="rounded-lg"
          />
        </div>
      </div>

      <div className="flex justify-end gap-2">
        <Button type="button" variant="ghost" onClick={onClose}>
          Cancel
        </Button>
        <Button type="submit" disabled={!due}>
          Save and view receipt
        </Button>
      </div>
    </form>
  );
}

/** Manual entry of a fee payment taken at the desk. `studentId` is "" when none is preselected. */
export function PaymentDialog({
  studentId,
  dues,
  onSave,
  onClose,
}: {
  studentId: string | null;
  dues: DueItem[];
  onSave: (payment: Payment) => void;
  onClose: () => void;
}) {
  return (
    <Dialog open={studentId !== null} onOpenChange={(open) => (open ? undefined : onClose())}>
      <DialogContent className="max-h-[92vh] overflow-y-auto rounded-2xl sm:max-w-md">
        <DialogHeader className="text-left">
          <DialogTitle className="font-display">Record a payment</DialogTitle>
          <DialogDescription>Enter a payment received at the front desk.</DialogDescription>
        </DialogHeader>
        {studentId === null ? null : (
          <PaymentForm
            key={studentId}
            dues={dues}
            initialStudentId={studentId}
            onSave={onSave}
            onClose={onClose}
          />
        )}
      </DialogContent>
    </Dialog>
  );
}
