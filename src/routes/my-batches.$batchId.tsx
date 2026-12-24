import { createFileRoute, Link } from "@tanstack/react-router";
import { CalendarCheck, FlaskConical, GraduationCap, PenLine } from "lucide-react";
import { DashboardHeader, Pill, StatCard, StatGrid } from "@/components/dashboard/parts";
import { BackArrow, BackLink, MissingPage, PageFailed } from "@/components/student/page-bits";
import { useTrainer } from "@/components/trainer-state";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { average, labPoints } from "@/data/selectors";
import { averageMarks, rollOf } from "@/data/trainer";
import { pageMeta } from "@/lib/meta";

export const Route = createFileRoute("/my-batches/$batchId")({
  head: () => ({
    meta: pageMeta("Batch students", "Students of a batch with attendance, average marks and lab points."),
  }),
  component: BatchDetail,
  notFoundComponent: MissingBatch,
  errorComponent: PageFailed,
});

function MissingBatch() {
  return <MissingPage what="Batch not found" />;
}

function BatchDetail() {
  const { batchId } = Route.useParams();
  const { batches } = useTrainer();
  // A trainer can only open their own batches.
  const batch = batches.find((entry) => entry.id === batchId);
  if (!batch) return <MissingBatch />;

  const roll = rollOf(batch.id);

  return (
    <>
      <BackLink>
        <Link to="/my-batches">
          <BackArrow /> My Batches
        </Link>
      </BackLink>
      <DashboardHeader eyebrow={batch.id} title={batch.name} subtitle={`${batch.timing} · ${batch.room}`} />

      <StatGrid>
        <StatCard label="Students" value={String(roll.length)} hint={`Of ${batch.capacity} seats`} icon={GraduationCap} />
        <StatCard
          label="Avg. attendance"
          value={`${average(roll.map((student) => student.attendance))}%`}
          hint={`${roll.filter((student) => student.attendance < 75).length} below 75%`}
          icon={CalendarCheck}
          highlight
        />
        <StatCard
          label="Avg. marks"
          value={`${average(roll.map(averageMarks))}%`}
          hint="Assignments and quizzes"
          icon={PenLine}
        />
        <StatCard
          label="Avg. lab points"
          value={String(average(roll.map(labPoints)))}
          hint="Per student"
          icon={FlaskConical}
        />
      </StatGrid>

      <div className="mt-4 overflow-x-auto rounded-2xl border bg-card">
        <Table className="min-w-[36rem]">
          <TableHeader>
            <TableRow>
              <TableHead>Student</TableHead>
              <TableHead className="text-right">Attendance</TableHead>
              <TableHead className="text-right">Average marks</TableHead>
              <TableHead className="text-right">Lab points</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {roll.map((student) => (
              <TableRow key={student.id}>
                <TableCell>
                  <p className="font-medium">{student.name}</p>
                  <p className="font-mono text-xs text-muted-foreground">{student.id}</p>
                </TableCell>
                <TableCell className="text-right">
                  <Pill tone={student.attendance < 75 ? "danger" : "primary"}>{student.attendance}%</Pill>
                </TableCell>
                <TableCell className="text-right font-mono">{averageMarks(student)}%</TableCell>
                <TableCell className="text-right font-mono">{labPoints(student)}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
    </>
  );
}
