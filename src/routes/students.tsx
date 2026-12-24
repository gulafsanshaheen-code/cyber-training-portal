import { createFileRoute } from "@tanstack/react-router";
import { FileSpreadsheet, Search } from "lucide-react";
import { useState } from "react";
import { DashboardHeader, Pill } from "@/components/dashboard/parts";
import { ImportDialog } from "@/components/staff/import-dialog";
import { useStaff } from "@/components/staff-state";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { branches } from "@/data/mock";
import { batchById, feeSummary } from "@/data/selectors";
import { pageMeta } from "@/lib/meta";

interface StudentSearch {
  q?: string;
  branch?: string;
}

const text = (value: unknown) => (typeof value === "string" && value !== "" ? value : undefined);

export const Route = createFileRoute("/students")({
  validateSearch: (search: Record<string, unknown>): StudentSearch => {
    const q = text(search["q"]);
    const branch = text(search["branch"]);
    return { ...(q ? { q } : {}), ...(branch ? { branch } : {}) };
  },
  head: () => ({
    meta: pageMeta("Students", "Search every student by name, ID, phone or batch, with attendance and fee status."),
  }),
  component: Students,
});

function Students() {
  const search = Route.useSearch();
  const navigate = Route.useNavigate();
  const { students } = useStaff();
  const [importOpen, setImportOpen] = useState(false);

  const query = (search.q ?? "").trim().toLowerCase();
  const rows = students
    .map((student) => {
      const fees = feeSummary(student);
      return {
        student,
        batch: batchById(student.batchId),
        branchName: branches.find((branch) => branch.id === student.branchId)?.name ?? "",
        feeStatus: fees.outstanding === 0 ? "Paid" : student.overdue ? "Overdue" : "Due",
      };
    })
    .filter(
      ({ student, batch }) =>
        (!search.branch || student.branchId === search.branch) &&
        (!query ||
          [student.name, student.id, student.phone, student.batchId, batch?.name ?? ""].some(
            (value) => value.toLowerCase().includes(query),
          )),
    );

  const setParam = (key: keyof StudentSearch, value: string) => {
    void navigate({
      to: ".",
      replace: true,
      search: (prev) => {
        const next: StudentSearch = { ...prev };
        if (value === "" || value === "all") delete next[key];
        else next[key] = value;
        return next;
      },
    });
  };

  return (
    <>
      <div className="flex flex-wrap items-end justify-between gap-3">
        <DashboardHeader
          eyebrow="Student records"
          title="Students"
          subtitle="Search by name, student ID, phone or batch."
        />
        <Button className="mb-6" onClick={() => setImportOpen(true)}>
          <FileSpreadsheet className="size-4" /> Import from Excel
        </Button>
      </div>

      <div className="mb-4 grid grid-cols-1 gap-2 rounded-2xl border bg-card p-3 sm:grid-cols-[minmax(0,1fr)_12rem_auto] sm:items-center">
        <div className="relative">
          <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            type="search"
            value={search.q ?? ""}
            onChange={(event) => setParam("q", event.target.value)}
            aria-label="Search students"
            placeholder="Search students"
            className="rounded-lg pl-9"
          />
        </div>
        <Select value={search.branch ?? "all"} onValueChange={(value) => setParam("branch", value)}>
          <SelectTrigger aria-label="Branch filter" className="rounded-lg">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All branches</SelectItem>
            {branches.map((branch) => (
              <SelectItem key={branch.id} value={branch.id}>
                {branch.name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        <p data-testid="student-count" className="text-sm text-muted-foreground">
          {rows.length} of {students.length} students
        </p>
      </div>

      <div className="overflow-x-auto rounded-2xl border bg-card">
        <Table className="min-w-[44rem]">
          <TableHeader>
            <TableRow>
              <TableHead>Student</TableHead>
              <TableHead>Branch</TableHead>
              <TableHead>Batch</TableHead>
              <TableHead className="text-right">Attendance</TableHead>
              <TableHead>Fee status</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {rows.map(({ student, batch, branchName, feeStatus }) => (
              <TableRow key={student.id}>
                <TableCell>
                  <p className="font-medium">{student.name}</p>
                  <p className="font-mono text-xs text-muted-foreground">
                    {student.id} · {student.phone}
                  </p>
                </TableCell>
                <TableCell>{branchName}</TableCell>
                <TableCell>
                  <p>{batch?.name ?? student.batchId}</p>
                  <p className="font-mono text-xs text-muted-foreground">{student.batchId}</p>
                </TableCell>
                <TableCell className="text-right font-mono">{student.attendance}%</TableCell>
                <TableCell>
                  <Pill
                    tone={feeStatus === "Paid" ? "primary" : feeStatus === "Overdue" ? "danger" : "muted"}
                  >
                    {feeStatus}
                  </Pill>
                </TableCell>
              </TableRow>
            ))}
            {rows.length === 0 ? (
              <TableRow>
                <TableCell colSpan={5} className="py-10 text-center text-sm text-muted-foreground">
                  No students match this search.
                </TableCell>
              </TableRow>
            ) : null}
          </TableBody>
        </Table>
      </div>

      <ImportDialog open={importOpen} onClose={() => setImportOpen(false)} />
    </>
  );
}
