import { createFileRoute } from "@tanstack/react-router";
import { AdminDashboard } from "@/components/dashboard/admin-dashboard";
import { StaffDashboard } from "@/components/dashboard/staff-dashboard";
import { StudentDashboard } from "@/components/dashboard/student-dashboard";
import { TrainerDashboard } from "@/components/dashboard/trainer-dashboard";
import { useDemo } from "@/components/demo-context";

const description =
  "Role dashboards for students, trainers, staff and admins of the Cryptus cybersecurity institute. Demo with sample data.";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Dashboard · Cryptus Cyber Portal" },
      { name: "description", content: description },
      { property: "og:title", content: "Dashboard · Cryptus Cyber Portal" },
      { property: "og:description", content: description },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: Index,
});

function Index() {
  const { role, branch } = useDemo();
  if (role === "trainer") return <TrainerDashboard branch={branch} />;
  if (role === "staff") return <StaffDashboard branch={branch} />;
  if (role === "admin") return <AdminDashboard branch={branch} />;
  return <StudentDashboard branch={branch} />;
}
