import { Check, CheckCheck, MessageCircle } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { useStaff } from "@/components/staff-state";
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
import { batches, branches, courses, feePlans, type Lead, type Student } from "@/data/mock";
import { isValidMobile } from "@/data/rules";
import { batchById, courseName, trainerById } from "@/data/selectors";
import { admissionDueDates, leadEmail } from "@/data/staff";
import { isCourseId } from "@/data/student";
import { formatINR } from "@/lib/format";
import { cn } from "@/lib/utils";

const steps = ["Student details", "Course and batch", "Fee plan"];

function Stepper({ step }: { step: number }) {
  return (
    <ol className="grid grid-cols-3 gap-2" aria-label="Steps">
      {steps.map((label, i) => (
        <li
          key={label}
          aria-current={i === step ? "step" : undefined}
          className={cn(
            "rounded-xl border p-2 text-xs",
            i === step && "border-primary bg-primary/10 text-primary",
            i < step && "border-primary/30 text-muted-foreground",
            i > step && "text-muted-foreground",
          )}
        >
          <span className="flex items-center gap-1.5 font-mono">
            {i < step ? <Check className="size-3.5 text-primary" /> : null} Step {i + 1}
          </span>
          <span className="mt-0.5 block font-medium">{label}</span>
        </li>
      ))}
    </ol>
  );
}

function AdmissionFlow({ lead, onClose }: { lead: Lead; onClose: () => void }) {
  const { me, branch, students, admit } = useStaff();
  const [step, setStep] = useState(0);
  const [name, setName] = useState(lead.name);
  const [phone, setPhone] = useState(lead.phone);
  const [email, setEmail] = useState(leadEmail(lead.name));
  const [city, setCity] = useState(branches.find((entry) => entry.id === branch)?.name ?? "");
  const [courseId, setCourseId] = useState(lead.courseId);
  const [batchId, setBatchId] = useState("");
  const [payInFull, setPayInFull] = useState(false);
  const [student, setStudent] = useState<Student | null>(null);
  const [showMessage, setShowMessage] = useState(false);

  const options = batches
    .filter((batch) => batch.branchId === branch && batch.courseId === courseId)
    .map((batch) => ({
      batch,
      seatsLeft: batch.capacity - students.filter((s) => s.batchId === batch.id).length,
    }));
  const plan = feePlans.find((entry) => entry.courseId === courseId);
  const instalments = payInFull
    ? [{ label: "Full course fee", amount: plan?.total ?? 0 }]
    : (plan?.instalments ?? []);
  const first = instalments[0];
  const detailsOk = name.trim().length > 1 && isValidMobile(phone);
  const canGoOn = step === 0 ? detailsOk : step === 1 ? batchId !== "" : true;

  const finish = () => {
    setStudent(admit(lead.id, { name, phone, courseId, batchId }));
  };

  if (student) {
    const batch = batchById(student.batchId);
    const firstName = student.name.split(" ")[0] ?? student.name;
    const link = `https://pay.cryptus.example/${student.id}`;
    return (
      <>
        <DialogHeader className="text-left">
          <DialogTitle className="font-display">
            {showMessage ? "WhatsApp message preview" : "Admission complete"}
          </DialogTitle>
          <DialogDescription>
            {showMessage
              ? `To ${student.name} · ${student.phone}`
              : `${student.name} is now a student. The lead moved to Admitted.`}
          </DialogDescription>
        </DialogHeader>

        {showMessage ? (
          <div className="space-y-4">
            <div className="rounded-2xl border bg-background p-3">
              <div
                data-testid="whatsapp-message"
                className="ml-auto max-w-[90%] rounded-2xl rounded-tr-sm bg-primary/20 p-3 text-sm"
              >
                <p>Hi {firstName}, welcome to Cryptus Cyber Institute!</p>
                <p className="mt-2">
                  Your admission to {courseName(student.courseId)} ({batch?.name ?? student.batchId})
                  is confirmed. Student ID: {student.id}.
                </p>
                <p className="mt-2">
                  Please pay {formatINR(first?.amount ?? 0)} ({first?.label ?? "course fee"}) using
                  this secure link:
                </p>
                <p className="mt-1 break-all text-primary underline">{link}</p>
                <p className="mt-2">- {me.name}, Admissions</p>
                <p className="mt-1 flex items-center justify-end gap-1 text-[11px] text-muted-foreground">
                  19:52 <CheckCheck className="size-3.5 text-primary" />
                </p>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-2">
              <Button variant="outline" onClick={() => setShowMessage(false)}>
                Back
              </Button>
              <Button
                onClick={() => {
                  toast.success("Marked as sent", {
                    description: "WhatsApp is not connected in this demo, so nothing was sent.",
                  });
                  onClose();
                }}
              >
                Send message
              </Button>
            </div>
          </div>
        ) : (
          <div className="space-y-4">
            <dl
              data-testid="student-record"
              className="grid grid-cols-[auto_minmax(0,1fr)] gap-x-4 gap-y-2 rounded-2xl border border-primary/30 bg-card p-4 text-sm shadow-glow"
            >
              <dt className="text-muted-foreground">Student ID</dt>
              <dd className="text-right font-mono text-primary">{student.id}</dd>
              <dt className="text-muted-foreground">Name</dt>
              <dd className="text-right">{student.name}</dd>
              <dt className="text-muted-foreground">Mobile</dt>
              <dd className="text-right">{student.phone}</dd>
              <dt className="text-muted-foreground">Course</dt>
              <dd className="text-right">{courseName(student.courseId)}</dd>
              <dt className="text-muted-foreground">Batch</dt>
              <dd className="text-right">{batch?.name ?? student.batchId}</dd>
              <dt className="text-muted-foreground">Fee plan</dt>
              <dd className="text-right">
                {formatINR(plan?.total ?? 0)} ·{" "}
                {payInFull ? "full payment" : `${instalments.length} instalments`}
              </dd>
              <dt className="text-muted-foreground">Due now</dt>
              <dd className="text-right">{formatINR(first?.amount ?? 0)}</dd>
            </dl>
            <Button className="h-11 w-full" onClick={() => setShowMessage(true)}>
              <MessageCircle className="size-4" /> Send fee payment link on WhatsApp
            </Button>
            <Button variant="ghost" className="w-full" onClick={onClose}>
              Close
            </Button>
          </div>
        )}
      </>
    );
  }

  return (
    <>
      <DialogHeader className="text-left">
        <DialogTitle className="font-display">Convert to admission</DialogTitle>
        <DialogDescription>
          {lead.name} · {lead.id}
        </DialogDescription>
      </DialogHeader>
      <Stepper step={step} />

      {step === 0 ? (
        <div className="grid gap-3 sm:grid-cols-2">
          <div className="space-y-1.5 sm:col-span-2">
            <Label htmlFor="adm-name">Full name</Label>
            <Input id="adm-name" value={name} onChange={(e) => setName(e.target.value)} />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="adm-phone">Mobile number</Label>
            <Input
              id="adm-phone"
              value={phone}
              inputMode="tel"
              aria-invalid={!isValidMobile(phone)}
              onChange={(e) => setPhone(e.target.value)}
            />
            {isValidMobile(phone) ? null : (
              <p className="text-xs text-destructive">Enter a 10-digit mobile number</p>
            )}
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="adm-city">City</Label>
            <Input id="adm-city" value={city} onChange={(e) => setCity(e.target.value)} />
          </div>
          <div className="space-y-1.5 sm:col-span-2">
            <Label htmlFor="adm-email">Email</Label>
            <Input
              id="adm-email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          </div>
        </div>
      ) : null}

      {step === 1 ? (
        <div className="space-y-3">
          <div className="space-y-1.5">
            <Label htmlFor="adm-course">Course</Label>
            <Select
              value={courseId}
              onValueChange={(value) => {
                if (!isCourseId(value)) return;
                setCourseId(value);
                setBatchId("");
              }}
            >
              <SelectTrigger id="adm-course" className="rounded-lg">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {courses.map((course) => (
                  <SelectItem key={course.id} value={course.id}>
                    {course.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-2" role="radiogroup" aria-label="Batch">
            <p className="text-sm font-medium">Batch</p>
            {options.length === 0 ? (
              <p className="rounded-xl border border-dashed p-4 text-sm text-muted-foreground">
                There is no {courseName(courseId)} batch at this branch yet. Choose another course.
              </p>
            ) : null}
            {options.map(({ batch, seatsLeft }) => (
              <button
                key={batch.id}
                type="button"
                role="radio"
                aria-checked={batchId === batch.id}
                disabled={seatsLeft <= 0}
                onClick={() => setBatchId(batch.id)}
                className={cn(
                  "block w-full rounded-xl border p-3 text-left transition-colors disabled:cursor-not-allowed disabled:opacity-50",
                  batchId === batch.id ? "border-primary bg-primary/10" : "hover:border-primary/40",
                )}
              >
                <span className="flex items-center justify-between gap-2 text-sm font-medium">
                  <span className="min-w-0 truncate">{batch.name}</span>
                  <span className="shrink-0 font-mono text-xs text-primary">
                    {seatsLeft > 0 ? `${seatsLeft} seats left` : "Full"}
                  </span>
                </span>
                <span className="mt-0.5 block text-xs text-muted-foreground">
                  {batch.id} · {batch.timing} · {trainerById(batch.trainerId)?.name ?? ""}
                </span>
              </button>
            ))}
          </div>
        </div>
      ) : null}

      {step === 2 ? (
        <div className="space-y-3">
          <div className="grid grid-cols-2 gap-2" role="radiogroup" aria-label="Fee plan">
            {[
              { full: false, label: "Instalments", hint: `${plan?.instalments.length ?? 0} payments` },
              { full: true, label: "Full payment", hint: "One payment today" },
            ].map((option) => (
              <button
                key={option.label}
                type="button"
                role="radio"
                aria-checked={payInFull === option.full}
                onClick={() => setPayInFull(option.full)}
                className={cn(
                  "rounded-xl border p-3 text-left text-sm transition-colors",
                  payInFull === option.full ? "border-primary bg-primary/10" : "hover:border-primary/40",
                )}
              >
                <span className="block font-medium">{option.label}</span>
                <span className="block text-xs text-muted-foreground">{option.hint}</span>
              </button>
            ))}
          </div>
          <ul className="divide-y divide-border rounded-2xl border bg-card px-4">
            {instalments.map((instalment, i) => (
              <li key={instalment.label} className="flex items-center justify-between gap-3 py-2.5 text-sm">
                <span className="min-w-0">
                  <span className="block font-medium">{instalment.label}</span>
                  <span className="block text-xs text-muted-foreground">
                    Due {admissionDueDates[i] ?? ""}
                  </span>
                </span>
                <span className="shrink-0 font-mono">{formatINR(instalment.amount)}</span>
              </li>
            ))}
            <li className="flex items-center justify-between gap-3 py-2.5 text-sm font-medium">
              <span>Total, GST included</span>
              <span className="font-mono text-primary">{formatINR(plan?.total ?? 0)}</span>
            </li>
          </ul>
        </div>
      ) : null}

      <div className="flex items-center justify-between gap-2">
        <Button variant="ghost" onClick={step === 0 ? onClose : () => setStep(step - 1)}>
          {step === 0 ? "Cancel" : "Back"}
        </Button>
        {step < 2 ? (
          <Button disabled={!canGoOn} onClick={() => setStep(step + 1)}>
            Next
          </Button>
        ) : (
          <Button onClick={finish}>Finish admission</Button>
        )}
      </div>
    </>
  );
}

export function AdmissionDialog({ lead, onClose }: { lead: Lead | null; onClose: () => void }) {
  return (
    <Dialog open={lead !== null} onOpenChange={(open) => (open ? undefined : onClose())}>
      <DialogContent className="max-h-[92vh] gap-5 overflow-y-auto rounded-2xl sm:max-w-lg">
        {lead ? <AdmissionFlow key={lead.id} lead={lead} onClose={onClose} /> : null}
      </DialogContent>
    </Dialog>
  );
}
