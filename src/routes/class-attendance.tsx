import { createFileRoute } from "@tanstack/react-router";
import { QrCode, Video } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { DashboardHeader, Panel, Pill } from "@/components/dashboard/parts";
import { ClassQrDialog } from "@/components/trainer/class-qr";
import { useTrainer } from "@/components/trainer-state";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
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
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import type { Batch } from "@/data/mock";
import { attendanceFromZoom } from "@/data/rules";
import { CLASS_MINUTES, classMode, lastClass, nextClass, rollOf, scannedQr, zoomMinutes } from "@/data/trainer";
import { pageMeta } from "@/lib/meta";

export const Route = createFileRoute("/class-attendance")({
  head: () => ({
    meta: pageMeta(
      "Attendance",
      "Mark attendance: Zoom join durations for online classes and a class QR for classroom sessions.",
    ),
  }),
  component: AttendancePage,
});

function OnlineAttendance({ batch }: { batch: Batch }) {
  const { attendance, setAttendance } = useTrainer();
  const session = lastClass(batch);
  const rows = rollOf(batch.id).map((student) => {
    const fromZoom = zoomMinutes(student);
    const edited = attendance[student.id];
    return {
      student,
      fromZoom,
      edited: Boolean(edited),
      minutes: edited?.minutes ?? fromZoom,
      status: edited?.status ?? attendanceFromZoom(fromZoom, CLASS_MINUTES),
    };
  });
  const present = rows.filter((row) => row.status === "Present").length;

  return (
    <Panel
      title={`${session.day} · ${session.time}`}
      description={`${session.topic} · ${CLASS_MINUTES}-minute class on Zoom`}
    >
      <div className="mb-3 flex flex-wrap items-center gap-2">
        <Pill tone="primary">
          <Video className="mr-1 size-3" /> Pre-filled from Zoom
        </Pill>
        <p className="text-sm text-muted-foreground" data-testid="present-count">
          {present} of {rows.length} present
        </p>
      </div>
      <div className="overflow-x-auto rounded-xl border">
        <Table className="min-w-[34rem]">
          <TableHeader>
            <TableRow>
              <TableHead>Student</TableHead>
              <TableHead>Join duration (min)</TableHead>
              <TableHead>Status</TableHead>
              <TableHead>Source</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {rows.map(({ student, minutes, status, edited }) => (
              <TableRow key={student.id}>
                <TableCell>
                  <p className="font-medium">{student.name}</p>
                  <p className="font-mono text-xs text-muted-foreground">{student.id}</p>
                </TableCell>
                <TableCell>
                  <div className="flex items-center gap-2">
                    <Input
                      type="number"
                      min={0}
                      max={CLASS_MINUTES}
                      value={minutes}
                      aria-label={`Join duration for ${student.name}`}
                      onChange={(event) => {
                        const typed = Math.round(Number(event.target.value));
                        const next = Number.isFinite(typed) ? Math.min(CLASS_MINUTES, Math.max(0, typed)) : 0;
                        setAttendance(student.id, next, attendanceFromZoom(next, CLASS_MINUTES));
                      }}
                      className="h-9 w-20 rounded-lg font-mono"
                    />
                    <span className="text-xs text-muted-foreground">of {CLASS_MINUTES}</span>
                  </div>
                </TableCell>
                <TableCell>
                  <Select
                    value={status}
                    onValueChange={(value) =>
                      setAttendance(student.id, minutes, value === "Present" ? "Present" : "Absent")
                    }
                  >
                    <SelectTrigger aria-label={`Status for ${student.name}`} className="h-9 w-28 rounded-lg">
                      <SelectValue>{status}</SelectValue>
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="Present">Present</SelectItem>
                      <SelectItem value="Absent">Absent</SelectItem>
                    </SelectContent>
                  </Select>
                </TableCell>
                <TableCell>
                  <Pill tone={edited ? "muted" : "primary"}>{edited ? "Edited by you" : "From Zoom"}</Pill>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
      <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
        <p className="text-xs text-muted-foreground">
          Present means the student stayed for at least half the class. Change a duration or a status to correct it.
        </p>
        <Button onClick={() => toast.success(`Attendance saved for ${session.day}`, { description: `${present} of ${rows.length} present · ${batch.name}` })}>
          Save attendance
        </Button>
      </div>
    </Panel>
  );
}

function OfflineAttendance({ batch }: { batch: Batch }) {
  const { roll, setRoll } = useTrainer();
  const [qrOpen, setQrOpen] = useState(false);
  const session = nextClass(batch);
  const rows = rollOf(batch.id).map((student) => ({
    student,
    present: roll[student.id] ?? scannedQr(student),
    byQr: roll[student.id] === undefined && scannedQr(student),
  }));
  const present = rows.filter((row) => row.present).length;

  return (
    <div className="grid gap-4 lg:grid-cols-[minmax(0,20rem)_minmax(0,1fr)]">
      <section className="rounded-2xl border border-primary/30 bg-card p-5 shadow-glow">
        <span className="flex size-10 items-center justify-center rounded-xl bg-primary/10 text-primary">
          <QrCode className="size-5" />
        </span>
        <h2 className="mt-4 font-display text-lg font-semibold">Classroom session</h2>
        <p className="mt-1 text-sm text-muted-foreground">
          {session.day} · {session.time} · {batch.room}
        </p>
        <p className="mt-3 text-sm text-muted-foreground">
          Put the QR on the classroom screen. Students scan it with their phone to mark themselves present.
        </p>
        <Button className="mt-5 w-full" onClick={() => setQrOpen(true)}>
          <QrCode className="size-4" /> Show class QR
        </Button>
      </section>

      <Panel title="Class roll" description={`${present} of ${rows.length} marked present`}>
        <ul className="divide-y divide-border">
          {rows.map(({ student, present: isPresent, byQr }) => (
            <li key={student.id} className="grid grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-3 py-2.5">
              <Checkbox
                id={`roll-${student.id}`}
                checked={isPresent}
                onCheckedChange={(checked) => setRoll(student.id, checked === true)}
              />
              <label htmlFor={`roll-${student.id}`} className="min-w-0 cursor-pointer">
                <span className="block truncate text-sm font-medium">{student.name}</span>
                <span className="block font-mono text-xs text-muted-foreground">{student.id}</span>
              </label>
              <Pill tone={isPresent ? "primary" : "muted"}>
                {isPresent ? (byQr ? "Scanned QR" : "Marked by you") : "Not marked"}
              </Pill>
            </li>
          ))}
        </ul>
      </Panel>

      <ClassQrDialog batch={batch} open={qrOpen} onClose={() => setQrOpen(false)} />
    </div>
  );
}

function AttendancePage() {
  const { me, batches } = useTrainer();
  const first = batches[0];
  if (!me || !first) return null;

  return (
    <>
      <DashboardHeader
        eyebrow={`Trainer · ${me.name}`}
        title="Attendance"
        subtitle="Online classes are filled in from Zoom. Classroom sessions use a QR code that students scan."
      />
      {/* Remount on a branch change so the first batch of the new trainer is selected. */}
      <Tabs key={me.id} defaultValue={first.id}>
        <TabsList className="h-auto flex-wrap justify-start">
          {batches.map((batch) => (
            <TabsTrigger key={batch.id} value={batch.id}>
              {batch.name} · {classMode(batch)}
            </TabsTrigger>
          ))}
        </TabsList>
        {batches.map((batch) => (
          <TabsContent key={batch.id} value={batch.id} className="mt-4">
            {classMode(batch) === "Online" ? <OnlineAttendance batch={batch} /> : <OfflineAttendance batch={batch} />}
          </TabsContent>
        ))}
      </Tabs>
    </>
  );
}
