import { createFileRoute } from "@tanstack/react-router";
import { AlertCircle, FileDown, IndianRupee, Plus, ReceiptText, Wallet } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { DashboardHeader, Panel, Pill, StatCard, StatGrid } from "@/components/dashboard/parts";
import { PaymentDialog, type DueItem } from "@/components/staff/payment-dialog";
import { useStaff } from "@/components/staff-state";
import { GstReceipt } from "@/components/student/fee-payment";
import { Button } from "@/components/ui/button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { branches } from "@/data/mock";
import { batchById, courseName } from "@/data/selectors";
import { branchGstin } from "@/data/staff";
import { feeRows } from "@/data/student";
import { formatINR } from "@/lib/format";
import { pageMeta } from "@/lib/meta";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/fee-collection")({
  head: () => ({
    meta: pageMeta("Fees", "Fee dues at the branch, manual payment entry and GST receipts."),
  }),
  component: FeeCollection,
});

function FeeCollection() {
  const { branch, baseStudents, payments, paidNow, recordPayment } = useStaff();
  // null: closed. "": open with no student chosen. Otherwise the student to record a payment for.
  const [payFor, setPayFor] = useState<string | null>(null);
  const [receiptKey, setReceiptKey] = useState<string | null>(null);
  const branchInfo = branches.find((entry) => entry.id === branch);

  const ledgers = baseStudents
    .filter((student) => student.branchId === branch)
    .map((student) => ({ student, rows: feeRows(student, paidNow(student.id)) }));

  const dues = ledgers
    .flatMap(({ student, rows }) => {
      const next = rows.find((row) => row.payable);
      return next ? [{ student, next }] : [];
    })
    .toSorted(
      (a, b) =>
        Number(b.next.status === "Overdue") - Number(a.next.status === "Overdue") ||
        a.student.name.localeCompare(b.student.name),
    );
  const dueItems: DueItem[] = dues.map(({ student, next }) => ({
    studentId: student.id,
    name: student.name,
    index: next.index,
    label: next.label,
    amount: next.amount,
  }));

  // Every paid instalment is a receipt; the ones recorded during this visit come first.
  const receipts = ledgers.flatMap(({ student, rows }) =>
    rows
      .filter((row) => row.status === "Paid")
      .map((row) => {
        const entry = payments.find((p) => p.studentId === student.id && p.index === row.index);
        return {
          key: `${student.id}/${row.index}`,
          student,
          row,
          today: Boolean(entry),
          modeLine: entry
            ? `${entry.mode}${entry.reference ? ` · ${entry.reference}` : ""}`
            : `UPI · ${row.txnRef}`,
        };
      }),
  );
  const recent = [
    ...receipts.filter((receipt) => receipt.today).toReversed(),
    ...receipts.filter((receipt) => !receipt.today),
  ].slice(0, 8);
  const shown = receipts.find((receipt) => receipt.key === receiptKey);

  const outstanding = ledgers.reduce(
    (sum, { rows }) =>
      sum + rows.filter((row) => row.status !== "Paid").reduce((s, row) => s + row.amount, 0),
    0,
  );
  const overdue = dues.filter(({ next }) => next.status === "Overdue");
  const collectedToday = receipts
    .filter((receipt) => receipt.today)
    .reduce((sum, receipt) => sum + receipt.row.amount, 0);

  return (
    <>
      <div className="flex flex-wrap items-end justify-between gap-3">
        <DashboardHeader
          eyebrow={`${branchInfo?.name ?? ""} branch`}
          title="Fees"
          subtitle="Dues to collect, payments taken at the desk and their GST receipts."
        />
        <div className="mb-6 flex flex-wrap gap-2">
          <Button
            variant="outline"
            onClick={() =>
              toast.success("Exported for Tally", {
                description: `${receipts.length} receipts prepared as Tally vouchers. No file is created in this demo.`,
              })
            }
          >
            <FileDown className="size-4" /> Export for Tally
          </Button>
          <Button onClick={() => setPayFor("")}>
            <Plus className="size-4" /> Record payment
          </Button>
        </div>
      </div>

      <StatGrid>
        <StatCard
          label="Outstanding"
          value={formatINR(outstanding)}
          hint={`${dues.length} students with dues`}
          icon={Wallet}
        />
        <StatCard
          label="Overdue"
          value={formatINR(overdue.reduce((sum, { next }) => sum + next.amount, 0))}
          hint={`${overdue.length} instalments past their due date`}
          icon={AlertCircle}
        />
        <StatCard
          label="Collected today"
          value={formatINR(collectedToday)}
          hint={`${payments.length} payments recorded`}
          icon={IndianRupee}
          highlight
        />
        <StatCard
          label="Receipts"
          value={String(receipts.length)}
          hint="GST receipts issued"
          icon={ReceiptText}
        />
      </StatGrid>

      <div className="mt-4 grid gap-4 2xl:grid-cols-3">
        <Panel title="Dues" description="Overdue instalments first" className="2xl:col-span-2">
          <div className="overflow-x-auto">
            <Table className="min-w-[38rem]">
              <TableHeader>
                <TableRow>
                  <TableHead>Student</TableHead>
                  <TableHead>Instalment</TableHead>
                  <TableHead>Due date</TableHead>
                  <TableHead className="text-right">Amount</TableHead>
                  <TableHead className="text-right">Action</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {dues.map(({ student, next }) => (
                  <TableRow
                    key={student.id}
                    data-testid={`due-${student.id}`}
                    data-overdue={next.status === "Overdue"}
                    className={cn(
                      next.status === "Overdue" && "bg-destructive/10 hover:bg-destructive/15",
                    )}
                  >
                    <TableCell>
                      <p className="font-medium">{student.name}</p>
                      <p className="text-xs text-muted-foreground">
                        {student.id} · {batchById(student.batchId)?.name ?? student.batchId}
                      </p>
                    </TableCell>
                    <TableCell>{next.label}</TableCell>
                    <TableCell>
                      <span className={cn(next.status === "Overdue" && "font-medium text-destructive")}>
                        {next.dueDate}
                      </span>{" "}
                      {next.status === "Overdue" ? <Pill tone="danger">Overdue</Pill> : null}
                    </TableCell>
                    <TableCell className="text-right font-mono">{formatINR(next.amount)}</TableCell>
                    <TableCell className="text-right">
                      <Button size="sm" variant="outline" onClick={() => setPayFor(student.id)}>
                        Record payment
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}
                {dues.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={5} className="py-10 text-center text-sm text-muted-foreground">
                      No dues at this branch.
                    </TableCell>
                  </TableRow>
                ) : null}
              </TableBody>
            </Table>
          </div>
        </Panel>

        <Panel title="Recent receipts" description="Open one to see its GST breakdown">
          <ul className="divide-y divide-border">
            {recent.map((receipt) => (
              <li key={receipt.key} className="flex items-center gap-3 py-2.5">
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-medium">{receipt.student.name}</p>
                  <p className="truncate text-xs text-muted-foreground">
                    {receipt.row.receiptNo} · {formatINR(receipt.row.amount)}
                    {receipt.today ? " · today" : ""}
                  </p>
                </div>
                <Button
                  size="sm"
                  variant="outline"
                  className="shrink-0"
                  aria-label={`View receipt ${receipt.row.receiptNo}`}
                  onClick={() => setReceiptKey(receipt.key)}
                >
                  <ReceiptText className="size-4" /> View
                </Button>
              </li>
            ))}
          </ul>
        </Panel>
      </div>

      <PaymentDialog
        studentId={payFor}
        dues={dueItems}
        onClose={() => setPayFor(null)}
        onSave={(payment) => {
          recordPayment(payment);
          setPayFor(null);
          setReceiptKey(`${payment.studentId}/${payment.index}`);
          toast.success("Payment recorded");
        }}
      />
      <GstReceipt
        row={shown?.row ?? null}
        student={shown?.student ?? { name: "", id: "" }}
        course={shown ? courseName(shown.student.courseId) : ""}
        branchLine={`${branchInfo?.area ?? ""}, ${branchInfo?.name ?? ""}`}
        gstin={branchGstin[branch]}
        {...(shown ? { modeLine: shown.modeLine } : {})}
        onClose={() => setReceiptKey(null)}
      />
    </>
  );
}
