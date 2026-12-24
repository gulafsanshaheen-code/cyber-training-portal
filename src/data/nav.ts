import {
  Award,
  BarChart3,
  BookOpen,
  Building2,
  CalendarCheck,
  CalendarDays,
  ClipboardCheck,
  ClipboardList,
  FilePlus2,
  FlaskConical,
  GraduationCap,
  IndianRupee,
  LayoutDashboard,
  MessageCircleQuestion,
  MonitorDot,
  PhoneCall,
  Settings,
  Target,
  Trophy,
  UserPlus,
  Users,
  UsersRound,
  Video,
  type LucideIcon,
} from "lucide-react";
import type { Role } from "./mock";

export interface NavItem {
  title: string;
  /** Empty for the dashboard at "/"; otherwise the page lives at "/<slug>". */
  slug: string;
  icon: LucideIcon;
}

const dashboard: NavItem = { title: "Dashboard", slug: "", icon: LayoutDashboard };

export const roleLabels: Record<Role, string> = {
  student: "Student",
  trainer: "Trainer",
  staff: "Staff",
  admin: "Admin",
};

export const roleMenus: Record<Role, NavItem[]> = {
  student: [
    dashboard,
    { title: "My Courses", slug: "my-courses", icon: BookOpen },
    { title: "Live Classes", slug: "live-classes", icon: Video },
    { title: "Assignments & Quizzes", slug: "assignments", icon: ClipboardList },
    { title: "Labs", slug: "labs", icon: FlaskConical },
    { title: "Attendance", slug: "attendance", icon: CalendarCheck },
    { title: "Fees", slug: "fees", icon: IndianRupee },
    { title: "Leaderboard", slug: "leaderboard", icon: Trophy },
    { title: "Certificates", slug: "certificates", icon: Award },
  ],
  trainer: [
    dashboard,
    { title: "My Batches", slug: "my-batches", icon: UsersRound },
    // Not "attendance": that address is the student's attendance page.
    { title: "Attendance", slug: "class-attendance", icon: CalendarCheck },
    { title: "Content", slug: "content", icon: FilePlus2 },
    { title: "Grading", slug: "grading", icon: ClipboardCheck },
    { title: "Doubts", slug: "doubts", icon: MessageCircleQuestion },
    { title: "Lab Monitor", slug: "lab-monitor", icon: MonitorDot },
    { title: "Lab Booking", slug: "lab-booking", icon: CalendarDays },
  ],
  staff: [
    dashboard,
    { title: "Leads", slug: "leads", icon: Target },
    { title: "Follow-ups", slug: "follow-ups", icon: PhoneCall },
    { title: "Admissions", slug: "admissions", icon: UserPlus },
    { title: "Students", slug: "students", icon: GraduationCap },
    { title: "Fees", slug: "fee-collection", icon: IndianRupee },
    { title: "Batches", slug: "batches", icon: UsersRound },
  ],
  admin: [
    dashboard,
    { title: "Branches", slug: "branches", icon: Building2 },
    { title: "Courses", slug: "courses", icon: BookOpen },
    { title: "Batches", slug: "batches", icon: UsersRound },
    // "students" and "leads" are the staff pages, so the admin ones get their own addresses.
    { title: "Students", slug: "all-students", icon: GraduationCap },
    { title: "Trainers", slug: "trainers", icon: Users },
    { title: "Leads", slug: "lead-reports", icon: Target },
    { title: "Finance", slug: "finance", icon: IndianRupee },
    // Not "labs": that address is the student's lab catalogue.
    { title: "Labs", slug: "lab-library", icon: FlaskConical },
    { title: "Reports", slug: "reports", icon: BarChart3 },
    { title: "Settings", slug: "settings", icon: Settings },
  ],
};

/** Title of a placeholder page, or undefined when no menu links to that slug. */
export function pageTitle(slug: string): string | undefined {
  for (const menu of Object.values(roleMenus)) {
    const item = menu.find((entry) => entry.slug !== "" && entry.slug === slug);
    if (item) return item.title;
  }
  return undefined;
}
