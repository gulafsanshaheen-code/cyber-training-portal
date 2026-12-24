import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { CheckCircle2, Circle, PlayCircle } from "lucide-react";
import { DashboardHeader, Pill } from "@/components/dashboard/parts";
import { BackArrow, BackLink, MissingCourse, PageFailed } from "@/components/student/page-bits";
import { useStudent } from "@/components/student-state";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { Progress } from "@/components/ui/progress";
import { courseName } from "@/data/selectors";
import { courseOutline, enrolmentsFor, isCourseId } from "@/data/student";
import { pageMeta } from "@/lib/meta";

export const Route = createFileRoute("/my-courses/$courseId/")({
  loader: ({ params }) => {
    if (!isCourseId(params.courseId)) throw notFound();
    return { courseId: params.courseId, name: courseName(params.courseId) };
  },
  head: ({ loaderData }) => ({
    meta: loaderData
      ? pageMeta(loaderData.name, `Modules and lessons of the ${loaderData.name} course.`)
      : [...pageMeta("Course not found", "This course does not exist."), { name: "robots", content: "noindex" }],
  }),
  component: CoursePage,
  notFoundComponent: MissingCourse,
  errorComponent: PageFailed,
});

function CoursePage() {
  const { courseId, name } = Route.useLoaderData();
  const { me } = useStudent();
  const modules = courseOutline(courseId);
  const enrolment = enrolmentsFor(me).find((entry) => entry.courseId === courseId);
  const done = enrolment?.completedLessons ?? 0;
  const total = modules.reduce((sum, module) => sum + module.lessons.length, 0);
  const percent = total === 0 ? 0 : Math.round((done / total) * 100);
  const nextUp = done + 1;

  return (
    <>
      <BackLink>
        <Link to="/my-courses">
          <BackArrow /> My Courses
        </Link>
      </BackLink>
      <DashboardHeader
        eyebrow={enrolment ? enrolment.note : "Not enrolled"}
        title={name}
        subtitle={
          enrolment
            ? `${done} of ${total} lessons completed`
            : "You are not enrolled in this course yet. Here is what it covers."
        }
      />

      <div className="mb-6 rounded-2xl border bg-card p-4 md:p-5">
        <div className="mb-2 flex items-center justify-between text-sm">
          <span className="text-muted-foreground">Course progress</span>
          <span className="font-mono text-primary">{percent}%</span>
        </div>
        <Progress value={percent} className="h-2" aria-label="Course progress" />
      </div>

      <Accordion type="multiple" defaultValue={modules.map((module) => module.name)} className="space-y-3">
        {modules.map((module, moduleIndex) => {
          const finished = module.lessons.filter((lesson) => lesson.number <= done).length;
          return (
            <AccordionItem
              key={module.name}
              value={module.name}
              className="rounded-2xl border bg-card px-4 md:px-5"
            >
              <AccordionTrigger className="hover:no-underline">
                <span className="flex min-w-0 flex-1 items-center gap-3 pr-3 text-left">
                  <span className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-primary/10 font-mono text-xs text-primary">
                    {moduleIndex + 1}
                  </span>
                  <span className="min-w-0">
                    <span className="block truncate font-display text-base font-semibold">
                      {module.name}
                    </span>
                    <span className="block text-xs font-normal text-muted-foreground">
                      {finished} of {module.lessons.length} lessons completed
                    </span>
                  </span>
                </span>
              </AccordionTrigger>
              <AccordionContent>
                <ul className="divide-y divide-border">
                  {module.lessons.map((lesson) => {
                    const completed = lesson.number <= done;
                    return (
                      <li key={lesson.id}>
                        <Link
                          to="/my-courses/$courseId/$lessonId"
                          params={{ courseId, lessonId: lesson.id }}
                          className="flex items-center gap-3 rounded-lg px-1 py-3 transition-colors hover:bg-accent/40"
                        >
                          {completed ? (
                            <CheckCircle2 className="size-5 shrink-0 text-primary" />
                          ) : lesson.number === nextUp && enrolment ? (
                            <PlayCircle className="size-5 shrink-0 text-primary" />
                          ) : (
                            <Circle className="size-5 shrink-0 text-muted-foreground" />
                          )}
                          <span className="min-w-0 flex-1">
                            <span className="block truncate text-sm font-medium">
                              {lesson.number}. {lesson.title}
                            </span>
                            <span className="block text-xs text-muted-foreground">
                              {lesson.minutes} min video
                            </span>
                          </span>
                          <span className="shrink-0">
                            <Pill tone={completed ? "primary" : "muted"}>
                              {completed ? "Completed" : "Pending"}
                            </Pill>
                          </span>
                        </Link>
                      </li>
                    );
                  })}
                </ul>
              </AccordionContent>
            </AccordionItem>
          );
        })}
      </Accordion>
    </>
  );
}
