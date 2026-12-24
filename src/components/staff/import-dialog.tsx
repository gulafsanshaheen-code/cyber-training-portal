import { AlertTriangle, FileSpreadsheet } from "lucide-react";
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
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { batches } from "@/data/mock";
import { importRowErrors } from "@/data/rules";
import { importFileName, importRows } from "@/data/staff";
import { cn } from "@/lib/utils";

const batchIds = batches.map((batch) => batch.id);

/** Previews a sample spreadsheet; rows with mistakes are highlighted and left out of the import. */
export function ImportDialog({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { importStudents } = useStaff();
  const rows = importRows.map((row) => ({ row, errors: importRowErrors(row, batchIds) }));
  const valid = rows.filter((entry) => entry.errors.length === 0).map((entry) => entry.row);
  const bad = rows.length - valid.length;

  return (
    <Dialog open={open} onOpenChange={(next) => (next ? undefined : onClose())}>
      <DialogContent className="max-h-[92vh] overflow-y-auto rounded-2xl sm:max-w-2xl">
        <DialogHeader className="text-left">
          <DialogTitle className="font-display">Import from Excel</DialogTitle>
          <DialogDescription className="flex items-center gap-2">
            <FileSpreadsheet className="size-4 shrink-0 text-primary" />
            {importFileName} · sample file · {rows.length} rows
          </DialogDescription>
        </DialogHeader>

        <p className="flex items-center gap-2 rounded-xl bg-destructive/15 p-3 text-sm text-destructive">
          <AlertTriangle className="size-4 shrink-0" />
          {bad} rows have errors and will be skipped. {valid.length} rows are ready to import.
        </p>

        <div className="overflow-x-auto rounded-xl border">
          <Table className="min-w-[34rem]">
            <TableHeader>
              <TableRow>
                <TableHead className="w-12">Row</TableHead>
                <TableHead>Name</TableHead>
                <TableHead>Phone</TableHead>
                <TableHead>Batch</TableHead>
                <TableHead>Check</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {rows.map(({ row, errors }, i) => (
                <TableRow
                  key={row.name}
                  data-error={errors.length > 0}
                  className={cn(errors.length > 0 && "bg-destructive/10 hover:bg-destructive/15")}
                >
                  <TableCell className="font-mono text-xs text-muted-foreground">{i + 2}</TableCell>
                  <TableCell className="font-medium">{row.name}</TableCell>
                  <TableCell className="font-mono text-xs">{row.phone}</TableCell>
                  <TableCell className="font-mono text-xs">{row.batchId}</TableCell>
                  <TableCell
                    className={cn("text-xs", errors.length > 0 ? "text-destructive" : "text-primary")}
                  >
                    {errors.length > 0 ? errors.join(". ") : "Ready"}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>

        <div className="flex flex-wrap justify-end gap-2">
          <Button variant="ghost" onClick={onClose}>
            Cancel
          </Button>
          <Button
            onClick={() => {
              const added = importStudents(valid);
              toast.success(`${added} students imported`, {
                description: `${bad} rows with errors were skipped.`,
              });
              onClose();
            }}
          >
            Import {valid.length} valid rows
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
