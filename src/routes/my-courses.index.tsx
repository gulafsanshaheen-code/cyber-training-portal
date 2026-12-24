import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight, BookOpen, CheckCircle2 } from "lucide-react";
import { DashboardHeader, Pill } from "@/components/dashboard/parts";
import { useStudent } from "@/components/student-state";
import { Progress } from "@/components/ui/progress";
import { enrolmentsFor } from "@/data/student";
import { pageMeta } from "@/lib/meta";

export const Route = createFileRoute("/my-courses/")({
  head: () => ({
    meta: pageMeta("My Courses", "The courses you are enrolled in, with your progress in each."),
  }),
  component: MyCourses,
});

function MyCourses() {
  const { me, trainer } = useStudent();
  const enrolments = enrolmentsFor(me);

  return (
    <>
      <DashboardHeader
        eyebrow={`Student · ${me.id}`}
        title="My Courses"
        subtitle="Open a course to see its modules and lessons."
      />
      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {enrolments.map((course) => {
          const percent = Math.round((course.completedLessons / course.totalLessons) * 100);
          return (
            <Link
              key={course.courseId}
              to="/my-courses/$courseId"
              params={{ courseId: course.courseId }}
              className="group flex flex-col rounded-2xl border bg-card p-5 transition-colors hover:border-primary/40"
            >
              <div className="flex items-start justify-between gap-3">
                <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
                  {course.completed ? <CheckCircle2 className="size-5" /> : <BookOpen className="size-5" />}
                </span>
                <Pill tone={course.completed ? "primary" : "muted"}>
                  {course.completed ? "Completed" : "In progress"}
                </Pill>
              </div>
              <h2 className="mt-4 font-display text-lg font-semibold">{course.name}</h2>
              <p className="mt-1 text-sm text-muted-foreground">{course.note}</p>
              {!course.completed && trainer ? (
                <p className="text-sm text-muted-foreground">Trainer: {trainer.name}</p>
              ) : null}

              <div className="mt-5">
                <div className="mb-2 flex items-center justify-between text-xs text-muted-foreground">
                  <span>
                    {course.completedLessons} of {course.totalLessons} lessons
                  </span>
                  <span className="font-mono text-primary">{percent}%</span>
                </div>
                <Progress value={percent} className="h-2" aria-label={`${course.name} progress`} />
              </div>

              <span className="mt-5 inline-flex items-center gap-1.5 text-sm font-medium text-primary">
                {course.completed ? "Review lessons" : "Continue learning"}
                <ArrowRight className="size-4 transition-transform group-hover:translate-x-0.5" />
              </span>
            </Link>
          );
        })}
      </div>
    </>
  );
}
