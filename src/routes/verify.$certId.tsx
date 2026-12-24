import { createFileRoute, notFound } from "@tanstack/react-router";
import { BadgeCheck, ShieldAlert } from "lucide-react";
import { Logo } from "@/components/logo";
import { certificateById } from "@/data/student";
import { pageMeta } from "@/lib/meta";

// Public page: anyone with the link or the QR code can check a certificate, without the portal.
export const Route = createFileRoute("/verify/$certId")({
  loader: ({ params }) => {
    const cert = certificateById(params.certId);
    if (!cert) throw notFound();
    return {
      id: cert.id,
      name: cert.studentName,
      course: cert.course,
      issued: cert.issued,
      grade: cert.grade,
    };
  },
  head: ({ loaderData }) => ({
    meta: loaderData
      ? pageMeta(
          `Certificate ${loaderData.id} is valid`,
          `${loaderData.name} completed ${loaderData.course} at Cryptus Cyber Institute on ${loaderData.issued}.`,
        )
      : [
          ...pageMeta("Certificate not found", "No certificate matches this ID."),
          { name: "robots", content: "noindex" },
        ],
  }),
  component: VerifyPage,
  notFoundComponent: NotValid,
  errorComponent: NotValid,
});

function Frame({ children }: { children: React.ReactNode }) {
  return (
    <main className="flex min-h-screen items-center justify-center px-4 py-10">
      <div className="w-full max-w-md">
        <p className="mb-5 flex items-center justify-center gap-2 font-display text-lg font-semibold">
          <span className="flex size-9 items-center justify-center rounded-xl bg-primary/10 text-primary shadow-glow">
            <Logo className="size-5" />
          </span>
          Cryptus Cyber Institute
        </p>
        <div className="rounded-2xl border bg-card p-6 md:p-8">{children}</div>
        <p className="mt-4 text-center text-xs text-muted-foreground">
          Certificate verification · Demo with sample data
        </p>
      </div>
    </main>
  );
}

function VerifyPage() {
  const cert = Route.useLoaderData();
  return (
    <Frame>
      <div className="flex flex-col items-center text-center">
        <span
          data-testid="valid-badge"
          className="inline-flex items-center gap-2 rounded-full bg-primary px-4 py-1.5 text-sm font-semibold text-primary-foreground shadow-glow"
        >
          <BadgeCheck className="size-5" /> Valid
        </span>
        <h1 className="mt-4 font-display text-2xl font-semibold tracking-tight">
          This certificate is genuine
        </h1>
        <p className="mt-1 font-mono text-sm text-muted-foreground">{cert.id}</p>
      </div>
      <dl className="mt-6 divide-y divide-border text-sm">
        <div className="flex items-center justify-between gap-4 py-3">
          <dt className="text-muted-foreground">Name</dt>
          <dd className="text-right font-medium">{cert.name}</dd>
        </div>
        <div className="flex items-center justify-between gap-4 py-3">
          <dt className="text-muted-foreground">Course</dt>
          <dd className="text-right font-medium">{cert.course}</dd>
        </div>
        <div className="flex items-center justify-between gap-4 py-3">
          <dt className="text-muted-foreground">Date of issue</dt>
          <dd className="text-right font-medium">{cert.issued}</dd>
        </div>
        <div className="flex items-center justify-between gap-4 py-3">
          <dt className="text-muted-foreground">Grade</dt>
          <dd className="text-right font-medium">{cert.grade}</dd>
        </div>
      </dl>
    </Frame>
  );
}

function NotValid() {
  const { certId } = Route.useParams();
  return (
    <Frame>
      <div className="flex flex-col items-center text-center">
        <span className="inline-flex items-center gap-2 rounded-full bg-destructive/15 px-4 py-1.5 text-sm font-semibold text-destructive">
          <ShieldAlert className="size-5" /> Not found
        </span>
        <h1 className="mt-4 font-display text-2xl font-semibold tracking-tight">
          No certificate with this ID
        </h1>
        <p className="mt-1 font-mono text-sm text-muted-foreground">{certId}</p>
        <p className="mt-3 text-sm text-muted-foreground">
          Check the ID printed on the certificate and try again.
        </p>
      </div>
    </Frame>
  );
}
