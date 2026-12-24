import { createFileRoute, Link, notFound, type ErrorComponentProps } from "@tanstack/react-router";
import { Construction } from "lucide-react";
import { pageTitle } from "@/data/nav";
import { AdminSectionPage } from "@/components/admin/management-pages";
import { useDemo } from "@/components/demo-context";

// Every menu item other than the dashboard is a placeholder page for now.
export const Route = createFileRoute("/$section")({
  loader: ({ params }) => {
    const title = pageTitle(params.section);
    if (!title) throw notFound();
    return { title };
  },
  head: ({ loaderData }) => {
    const title = loaderData ? `${loaderData.title} · Cryptus Cyber Portal` : "Cryptus Cyber Portal";
    const description = loaderData
      ? `${loaderData.title} in the Cryptus Cyber Portal demo. This page is coming soon.`
      : "This page does not exist.";
    return {
      meta: [
        { title },
        { name: "description", content: description },
        { property: "og:title", content: title },
        { property: "og:description", content: description },
        { property: "og:type", content: "website" },
        { name: "twitter:card", content: "summary" },
        ...(loaderData ? [] : [{ name: "robots", content: "noindex" }]),
      ],
    };
  },
  component: SectionPage,
  notFoundComponent: Missing,
  errorComponent: Failed,
});

function Shell({ title, text }: { title: string; text: string }) {
  return (
    <div className="flex min-h-[60vh] items-center justify-center">
      <div className="w-full max-w-md rounded-2xl border border-dashed bg-card/60 p-8 text-center">
        <span className="mx-auto flex size-12 items-center justify-center rounded-xl bg-primary/10 text-primary">
          <Construction className="size-6" />
        </span>
        <h1 className="mt-4 font-display text-2xl font-semibold tracking-tight">{title}</h1>
        <p className="mt-2 text-sm text-muted-foreground">{text}</p>
        <Link
          to="/"
          className="mt-6 inline-flex items-center justify-center rounded-lg bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90"
        >
          Back to dashboard
        </Link>
      </div>
    </div>
  );
}

function SectionPage() {
  const { title } = Route.useLoaderData();
  const { role } = useDemo();
  const section = Route.useParams().section;
  if (role === "admin" && ["courses", "lab-admin", "reports", "audit-log", "data-requests", "settings"].includes(section)) {
    return <AdminSectionPage section={section} />;
  }
  return <Shell title={title} text="This page is a placeholder in the demo. Its screens will be built in a later step." />;
}

function Missing() {
  return <Shell title="Page not found" text="There is no page at this address." />;
}

function Failed({ error }: ErrorComponentProps) {
  console.error(error);
  return <Shell title="This page didn't load" text="Something went wrong. Please try again." />;
}
