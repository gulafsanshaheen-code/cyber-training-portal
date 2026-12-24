import { createFileRoute } from "@tanstack/react-router";
import { CalendarClock, IndianRupee, ReceiptText, Wallet } from "lucide-react";
import { useState } from "react";
import { DashboardHeader, Panel, Pill, StatCard, StatGrid } from "@/components/dashboard/parts";
import { GstReceipt, UpiPaySheet } from "@/components/student/fee-payment";
import { useStudent } from "@/components/student-state";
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
import { feeRows } from "@/data/student";
import { formatINR } from "@/lib/format";
import { pageMeta } from "@/lib/meta";

export const Route = createFileRoute("/fees")({
  head: () => ({
    meta: pageMeta("Fees", "Your fee instalments in rupees, with payment status and GST receipts."),
  }),
  component: Fees,
});

function Fees() {
  const { me, course, batch, instalmentsPaidNow, payNextInstalment } = useStudent();
  const rows = feeRows(me, instalmentsPaidNow);
  const [paySheetOpen, setPaySheetOpen] = useState(false);
  const [receiptIndex, setReceiptIndex] = useState<number | null>(null);

  const total = rows.reduce((sum, row) => sum + row.amount, 0);
  const paid = rows.filter((row) => row.status === "Paid").reduce((sum, row) => sum + row.amount, 0);
  const next = rows.find((row) => row.payable);
  const branch = branches.find((entry) => entry.id === me.branchId);

  return (
    <>
      <DashboardHeader
        eyebrow={batch?.name ?? "Fees"}
        title="Fees"
        subtitle={`${course} · fee plan in ${rows.length} instalments, GST included`}
      />

      <StatGrid>
        <StatCard label="Course fee" value={formatINR(total)} hint="Including 18% GST" icon={IndianRupee} />
        <StatCard
          label="Paid so far"
          value={formatINR(paid)}
          hint={`${rows.filter((row) => row.status === "Paid").length} of ${rows.length} instalments`}
          icon={ReceiptText}
          highlight
        />
        <StatCard
          label="Balance"
          value={formatINR(total - paid)}
          hint={next ? `Next due ${next.dueDate}` : "All fees cleared"}
          icon={Wallet}
        />
        <StatCard
          label="Next instalment"
          value={next ? formatINR(next.amount) : "Paid"}
          hint={next ? next.label : "Nothing more to pay"}
          icon={CalendarClock}
        />
      </StatGrid>

      <Panel title="Instalments" description="Pay the next instalment by UPI" className="mt-4">
        <div className="overflow-x-auto">
          <Table className="min-w-[36rem]">
            <TableHeader>
              <TableRow>
                <TableHead>Instalment</TableHead>
                <TableHead>Due date</TableHead>
                <TableHead className="text-right">Amount</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="text-right">Action</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {rows.map((row) => (
                <TableRow key={row.label} data-testid={`instalment-${row.index + 1}`}>
                  <TableCell className="font-medium">{row.label}</TableCell>
                  <TableCell className="text-muted-foreground">
                    {row.dueDate}
                    {row.paidOn && row.paidOn !== row.dueDate ? (
                      <span className="block text-xs">Paid on {row.paidOn}</span>
                    ) : null}
                  </TableCell>
                  <TableCell className="text-right font-mono">{formatINR(row.amount)}</TableCell>
                  <TableCell>
                    <Pill
                      tone={row.status === "Paid" ? "primary" : row.status === "Overdue" ? "danger" : "muted"}
                    >
                      {row.status}
                    </Pill>
                  </TableCell>
                  <TableCell className="text-right">
                    {row.status === "Paid" ? (
                      <Button variant="outline" size="sm" onClick={() => setReceiptIndex(row.index)}>
                        <ReceiptText className="size-4" /> GST receipt
                      </Button>
                    ) : row.payable ? (
                      <Button size="sm" onClick={() => setPaySheetOpen(true)}>
                        Pay now
                      </Button>
                    ) : (
                      <span className="text-xs text-muted-foreground">After the previous one</span>
                    )}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      </Panel>

      <UpiPaySheet
        row={paySheetOpen ? (next ?? null) : null}
        onPaid={payNextInstalment}
        onClose={() => setPaySheetOpen(false)}
        onViewReceipt={setReceiptIndex}
      />
      <GstReceipt
        row={receiptIndex === null ? null : (rows[receiptIndex] ?? null)}
        student={me}
        course={course}
        branchLine={`${branch?.area ?? ""}, ${branch?.name ?? ""}`}
        onClose={() => setReceiptIndex(null)}
      />
    </>
  );
}
