import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { DashboardHeader, Panel, Pill } from "@/components/dashboard/parts";
import { ClassRating, DoubtsThread, Materials } from "@/components/student/lesson-extras";
import { BackArrow, BackLink, MissingLesson, PageFailed } from "@/components/student/page-bits";
import { VideoPlaceholder } from "@/components/student/video-placeholder";
import { useStudent } from "@/components/student-state";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { courseName, studentsIn } from "@/data/selectors";
import { allLessons, enrolmentsFor, findLesson, isCourseId } from "@/data/student";
import { pageMeta } from "@/lib/meta";

export const Route = createFileRoute("/my-courses/$courseId/$lessonId")({
  loader: ({ params }) => {
    if (!isCourseId(params.courseId)) throw notFound();
    const lesson = findLesson(params.courseId, params.lessonId);
    if (!lesson) throw notFound();
    return { lesson, course: courseName(params.courseId) };
  },
  head: ({ loaderData }) => ({
    meta: loaderData
      ? pageMeta(
          loaderData.lesson.title,
          `Lesson ${loaderData.lesson.number} of ${loaderData.course}: video, class recording, materials and doubts.`,
        )
      : [...pageMeta("Lesson not found", "This lesson does not exist."), { name: "robots", content: "noindex" }],
  }),
  component: LessonPage,
  notFoundComponent: MissingLesson,
  errorComponent: PageFailed,
});

function LessonPage() {
  const { lesson, course } = Route.useLoaderData();
  const { me, trainer, ratingFor, rateLesson } = useStudent();
  const lessons = allLessons(lesson.courseId);
  const done = enrolmentsFor(me).find((entry) => entry.courseId === lesson.courseId)?.completedLessons ?? 0;
  const completed = lesson.number <= done;
  const previous = lessons[lesson.number - 2];
  const next = lessons[lesson.number];
  const peers = studentsIn(me.branchId).filter((student) => student.id !== me.id);
  const watermark = `${me.name} · ${me.id}`;
  const ratingKey = `${lesson.courseId}/${lesson.id}`;

  return (
    <>
      <BackLink>
        <Link to="/my-courses/$courseId" params={{ courseId: lesson.courseId }}>
          <BackArrow /> {course}
        </Link>
      </BackLink>
      <DashboardHeader
        eyebrow={`${lesson.module} · Lesson ${lesson.number}`}
        title={lesson.title}
        subtitle={`${lesson.minutes} min · Trainer ${trainer?.name ?? "to be assigned"}`}
      />

      <div className="grid gap-4 lg:grid-cols-3">
        <div className="min-w-0 space-y-4 lg:col-span-2">
          <Tabs defaultValue="lesson">
            <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
              <TabsList>
                <TabsTrigger value="lesson">Lesson video</TabsTrigger>
                <TabsTrigger value="recording">Class recording</TabsTrigger>
              </TabsList>
              <Pill tone={completed ? "primary" : "muted"}>{completed ? "Completed" : "Pending"}</Pill>
            </div>
            <TabsContent value="lesson" className="mt-0">
              <VideoPlaceholder
                title={lesson.title}
                caption={`Lesson video · ${lesson.minutes} min`}
                watermark={watermark}
              />
            </TabsContent>
            <TabsContent value="recording" className="mt-0">
              <VideoPlaceholder
                title={`Live class: ${lesson.title}`}
                caption={
                  completed
                    ? "Class recording · 1 h 52 min · available for 30 days"
                    : "The recording appears here after the live class"
                }
                watermark={watermark}
              />
            </TabsContent>
          </Tabs>

          <ClassRating value={ratingFor(ratingKey)} onRate={(stars) => rateLesson(ratingKey, stars)} />
          <DoubtsThread
            lesson={lesson}
            trainerName={trainer?.name ?? "Trainer"}
            classmates={[peers[3]?.name ?? "Classmate", peers[4]?.name ?? "Classmate"]}
            myName={me.name}
          />
        </div>

        <div className="min-w-0 space-y-4">
          <Materials lesson={lesson} course={course} />
          <Panel title="More lessons">
            <div className="space-y-2">
              {previous ? (
                <Link
                  to="/my-courses/$courseId/$lessonId"
                  params={{ courseId: lesson.courseId, lessonId: previous.id }}
                  className="flex items-center gap-2 rounded-xl border p-3 text-sm transition-colors hover:border-primary/40"
                >
                  <ChevronLeft className="size-4 shrink-0 text-primary" />
                  <span className="min-w-0 flex-1">
                    <span className="block text-xs text-muted-foreground">Previous</span>
                    <span className="block truncate font-medium">{previous.title}</span>
                  </span>
                </Link>
              ) : null}
              {next ? (
                <Link
                  to="/my-courses/$courseId/$lessonId"
                  params={{ courseId: lesson.courseId, lessonId: next.id }}
                  className="flex items-center gap-2 rounded-xl border p-3 text-sm transition-colors hover:border-primary/40"
                >
                  <span className="min-w-0 flex-1">
                    <span className="block text-xs text-muted-foreground">Next</span>
                    <span className="block truncate font-medium">{next.title}</span>
                  </span>
                  <ChevronRight className="size-4 shrink-0 text-primary" />
                </Link>
              ) : null}
            </div>
          </Panel>
        </div>
      </div>
    </>
  );
}
