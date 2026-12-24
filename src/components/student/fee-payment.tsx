import { Check, Loader2, ShieldCheck } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { gstBreakup } from "@/data/rules";
import type { FeeRow } from "@/data/student";
import { cn } from "@/lib/utils";

const rupees = (amount: number) =>
  `₹${amount.toLocaleString("en-IN", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;

const upiApps = ["Google Pay", "PhonePe", "Paytm", "BHIM"];

/** A pretend UPI checkout: nothing is charged. `onPaid` marks the instalment as paid. */
export function UpiPaySheet({
  row,
  onPaid,
  onClose,
  onViewReceipt,
}: {
  row: FeeRow | null;
  onPaid: () => void;
  onClose: () => void;
  onViewReceipt: (index: number) => void;
}) {
  const [step, setStep] = useState<"choose" | "processing" | "success">("choose");
  const [app, setApp] = useState(upiApps[0] ?? "");
  const [upiId, setUpiId] = useState("");
  // The instalment being paid stays on screen after it turns Paid and stops being "the next one".
  const [paying, setPaying] = useState<FeeRow | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(
    () => () => {
      if (timer.current) clearTimeout(timer.current);
    },
    [],
  );

  const shown = paying ?? row;

  const pay = () => {
    if (!row) return;
    setPaying(row);
    setStep("processing");
    timer.current = setTimeout(() => {
      onPaid();
      setStep("success");
    }, 1600);
  };

  const close = () => {
    if (step === "processing") return;
    setStep("choose");
    setPaying(null);
    onClose();
  };

  return (
    <Sheet open={shown !== null} onOpenChange={(open) => (open ? undefined : close())}>
      <SheetContent
        side="bottom"
        className="mx-auto max-h-[92vh] max-w-lg overflow-y-auto rounded-t-3xl border-x"
      >
        {shown ? (
          <>
            <SheetHeader className="text-left">
              <SheetTitle className="font-display">
                {step === "success" ? "Payment successful" : "Pay with UPI"}
              </SheetTitle>
              <SheetDescription>
                {shown.label} · Cryptus Cyber Institute · demo payment, no money moves
              </SheetDescription>
            </SheetHeader>

            {step === "choose" ? (
              <div className="mt-5 space-y-5">
                <div className="rounded-2xl border bg-card p-4">
                  <p className="text-xs text-muted-foreground">Amount to pay</p>
                  <p className="font-display text-3xl font-semibold">{rupees(shown.amount)}</p>
                  <p className="mt-1 font-mono text-xs text-muted-foreground">
                    To: cryptus.demo@upi
                  </p>
                </div>
                <div>
                  <p className="mb-2 text-sm font-medium">Choose your UPI app</p>
                  <div className="grid grid-cols-2 gap-2" role="radiogroup" aria-label="UPI app">
                    {upiApps.map((name) => (
                      <button
                        key={name}
                        type="button"
                        role="radio"
                        aria-checked={app === name}
                        onClick={() => setApp(name)}
                        className={cn(
                          "rounded-xl border p-3 text-left text-sm font-medium transition-colors",
                          app === name
                            ? "border-primary bg-primary/10 text-primary"
                            : "hover:border-primary/40",
                        )}
                      >
                        {name}
                      </button>
                    ))}
                  </div>
                </div>
                <div>
                  <label htmlFor="upi-id" className="mb-2 block text-sm font-medium">
                    or enter a UPI ID
                  </label>
                  <Input
                    id="upi-id"
                    value={upiId}
                    onChange={(event) => setUpiId(event.target.value)}
                    placeholder="name@bank"
                    autoComplete="off"
                    className="rounded-lg"
                  />
                </div>
                <Button className="h-11 w-full text-base" onClick={pay}>
                  Pay {rupees(shown.amount)}
                </Button>
                <p className="flex items-center justify-center gap-1.5 text-xs text-muted-foreground">
                  <ShieldCheck className="size-4 text-primary" /> Sample checkout for the demo
                </p>
              </div>
            ) : null}

            {step === "processing" ? (
              <div role="status" className="flex flex-col items-center py-12 text-center">
                <Loader2 className="size-10 animate-spin text-primary" />
                <p className="mt-4 font-medium">Waiting for approval in {upiId.trim() || app}</p>
                <p className="mt-1 text-sm text-muted-foreground">Do not close this window.</p>
              </div>
            ) : null}

            {step === "success" ? (
              <div className="flex flex-col items-center py-6 text-center">
                <span className="relative flex size-16 items-center justify-center">
                  <span className="absolute inset-0 animate-ping rounded-full bg-primary/40 [animation-iteration-count:2]" />
                  <span className="relative flex size-16 animate-in items-center justify-center rounded-full bg-primary text-primary-foreground duration-500 zoom-in-50">
                    <Check className="size-8" />
                  </span>
                </span>
                <p className="mt-4 font-display text-3xl font-semibold">{rupees(shown.amount)}</p>
                <p className="mt-1 text-sm text-muted-foreground">
                  Paid for {shown.label} via {upiId.trim() || app}
                </p>
                <p className="mt-1 font-mono text-xs text-muted-foreground">Ref {shown.txnRef}</p>
                <div className="mt-6 grid w-full grid-cols-2 gap-2">
                  <Button
                    variant="outline"
                    onClick={() => {
                      const index = shown.index;
                      close();
                      onViewReceipt(index);
                    }}
                  >
                    View GST receipt
                  </Button>
                  <Button onClick={close}>Done</Button>
                </div>
              </div>
            ) : null}
          </>
        ) : null}
      </SheetContent>
    </Sheet>
  );
}

export function GstReceipt({
  row,
  student,
  course,
  branchLine,
  gstin = "19AAAAA0000A1Z5",
  modeLine,
  onClose,
}: {
  row: FeeRow | null;
  student: { name: string; id: string };
  course: string;
  branchLine: string;
  /** The branch's GST number; a sample value in the demo. */
  gstin?: string;
  /** How it was paid, such as "Cash · REF123". Defaults to the UPI reference. */
  modeLine?: string;
  onClose: () => void;
}) {
  const gst = row ? gstBreakup(row.amount) : null;
  return (
    <Dialog open={row !== null} onOpenChange={(open) => (open ? undefined : onClose())}>
      <DialogContent className="max-h-[92vh] overflow-y-auto rounded-2xl sm:max-w-md">
        {row && gst ? (
          <>
            <DialogHeader className="text-left">
              <DialogTitle className="font-display">GST receipt</DialogTitle>
              <DialogDescription>Receipt no. {row.receiptNo}</DialogDescription>
            </DialogHeader>
            <div className="space-y-4 text-sm">
              <div className="rounded-xl border bg-card p-3">
                <p className="font-medium">Cryptus Cyber Institute</p>
                <p className="text-xs text-muted-foreground">{branchLine}</p>
                <p className="mt-1 font-mono text-xs text-muted-foreground">
                  GSTIN {gstin} (sample) · SAC 999293
                </p>
              </div>
              <dl className="grid grid-cols-[auto_minmax(0,1fr)] gap-x-4 gap-y-1.5">
                <dt className="text-muted-foreground">Student</dt>
                <dd className="text-right">
                  {student.name} ({student.id})
                </dd>
                <dt className="text-muted-foreground">Course</dt>
                <dd className="text-right">{course}</dd>
                <dt className="text-muted-foreground">For</dt>
                <dd className="text-right">{row.label}</dd>
                <dt className="text-muted-foreground">Paid on</dt>
                <dd className="text-right">{row.paidOn}</dd>
                <dt className="text-muted-foreground">Mode</dt>
                <dd className="text-right font-mono text-xs">{modeLine ?? `UPI · ${row.txnRef}`}</dd>
              </dl>
              <dl className="grid grid-cols-[minmax(0,1fr)_auto] gap-x-4 gap-y-1.5 border-t pt-3">
                <dt className="text-muted-foreground">Taxable value</dt>
                <dd className="text-right font-mono">{rupees(gst.taxable)}</dd>
                <dt className="text-muted-foreground">CGST 9%</dt>
                <dd className="text-right font-mono">{rupees(gst.cgst)}</dd>
                <dt className="text-muted-foreground">SGST 9%</dt>
                <dd className="text-right font-mono">{rupees(gst.sgst)}</dd>
                <dt className="border-t pt-2 font-medium">Total paid</dt>
                <dd className="border-t pt-2 text-right font-mono font-medium text-primary">
                  {rupees(gst.total)}
                </dd>
              </dl>
              <p className="text-xs text-muted-foreground">
                Sample receipt generated for the demo. It is not a tax invoice.
              </p>
            </div>
          </>
        ) : null}
      </DialogContent>
    </Dialog>
  );
}
