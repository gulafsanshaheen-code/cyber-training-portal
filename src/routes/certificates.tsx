import { createFileRoute } from "@tanstack/react-router";
import { Lock } from "lucide-react";
import { DashboardHeader } from "@/components/dashboard/parts";
import { CertificateCard } from "@/components/student/certificate";
import { useStudent } from "@/components/student-state";
import { Progress } from "@/components/ui/progress";
import { certificatesFor, enrolmentsFor } from "@/data/student";
import { pageMeta } from "@/lib/meta";

export const Route = createFileRoute("/certificates")({
  head: () => ({
    meta: pageMeta("Certificates", "Your course certificates with QR verification and PDF download."),
  }),
  component: Certificates,
});

function Certificates() {
  const { me } = useStudent();
  const earned = certificatesFor(me.id);
  const inProgress = enrolmentsFor(me).filter((course) => !course.completed);

  return (
    <>
      <DashboardHeader
        eyebrow={`Student · ${me.id}`}
        title="Certificates"
        subtitle="Download your certificate or share it. Each one can be verified online."
      />

      <div className="space-y-6">
        {earned.map((cert) => (
          <CertificateCard key={cert.id} cert={cert} />
        ))}

        {inProgress.map((course) => {
          const percent = Math.round((course.completedLessons / course.totalLessons) * 100);
          return (
            <div key={course.courseId} className="rounded-2xl border border-dashed bg-card/60 p-5">
              <div className="flex items-center gap-3">
                <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-muted text-muted-foreground">
                  <Lock className="size-5" />
                </span>
                <div className="min-w-0 flex-1">
                  <h2 className="truncate font-display text-base font-semibold">{course.name}</h2>
                  <p className="text-sm text-muted-foreground">
                    Finish the course with 75% attendance to unlock this certificate.
                  </p>
                </div>
                <span className="shrink-0 font-mono text-sm text-primary">{percent}%</span>
              </div>
              <Progress value={percent} className="mt-4 h-2" aria-label={`${course.name} progress`} />
            </div>
          );
        })}
      </div>
    </>
  );
}
