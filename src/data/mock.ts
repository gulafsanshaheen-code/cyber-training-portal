// Sample data for the Cryptus Cyber Portal demo. Nothing here is real.

export type Role = "student" | "trainer" | "staff" | "admin";
export type BranchId = "kolkata" | "delhi";
export type CourseId = "eh" | "soc" | "wp" | "ns";
export type LeadSource = "Website" | "Facebook" | "Google";
export type LeadStatus = "New" | "Contacted" | "Demo Booked" | "Admitted" | "Lost";
export type Difficulty = "Easy" | "Medium" | "Hard";

export const DEMO_TODAY = "Thu, 24 Dec 2026";

export interface Branch {
  id: BranchId;
  name: string;
  area: string;
}

export const branches: Branch[] = [
  { id: "kolkata", name: "Kolkata", area: "Salt Lake, Sector V" },
  { id: "delhi", name: "Delhi", area: "Connaught Place" },
];

export interface Course {
  id: CourseId;
  name: string;
  durationWeeks: number;
  modules: string[];
}

export const courses: Course[] = [
  {
    id: "eh",
    name: "Ethical Hacking",
    durationWeeks: 16,
    modules: ["Footprinting & Recon", "Scanning Networks", "System Hacking", "Malware Threats"],
  },
  {
    id: "soc",
    name: "SOC Analyst",
    durationWeeks: 20,
    modules: ["Log Sources & SIEM", "Alert Triage", "Incident Response", "Threat Hunting"],
  },
  {
    id: "wp",
    name: "Web Pentesting",
    durationWeeks: 12,
    modules: ["HTTP & Burp Suite", "Injection Attacks", "Broken Access Control", "Reporting"],
  },
  {
    id: "ns",
    name: "Network Security",
    durationWeeks: 10,
    modules: ["TCP/IP Deep Dive", "Firewalls & ACLs", "VPN & IDS/IPS", "Wireless Security"],
  },
];

export interface Instalment {
  label: string;
  amount: number;
}

export interface FeePlan {
  courseId: CourseId;
  total: number;
  instalments: Instalment[];
}

/** Amounts in Indian rupees. */
export const feePlans: FeePlan[] = [
  {
    courseId: "eh",
    total: 60000,
    instalments: [
      { label: "Admission", amount: 24000 },
      { label: "2nd instalment", amount: 18000 },
      { label: "3rd instalment", amount: 18000 },
    ],
  },
  {
    courseId: "soc",
    total: 75000,
    instalments: [
      { label: "Admission", amount: 30000 },
      { label: "2nd instalment", amount: 15000 },
      { label: "3rd instalment", amount: 15000 },
      { label: "4th instalment", amount: 15000 },
    ],
  },
  {
    courseId: "wp",
    total: 48000,
    instalments: [
      { label: "Admission", amount: 20000 },
      { label: "2nd instalment", amount: 14000 },
      { label: "3rd instalment", amount: 14000 },
    ],
  },
  {
    courseId: "ns",
    total: 40000,
    instalments: [
      { label: "Admission", amount: 20000 },
      { label: "2nd instalment", amount: 20000 },
    ],
  },
];

export interface Trainer {
  id: string;
  name: string;
  branchId: BranchId;
  speciality: string;
}

export const trainers: Trainer[] = [
  { id: "t1", name: "Rajdeep Sengupta", branchId: "kolkata", speciality: "Offensive Security" },
  { id: "t2", name: "Madhurima Basu", branchId: "kolkata", speciality: "SOC & SIEM" },
  { id: "t3", name: "Anirban Lahiri", branchId: "kolkata", speciality: "Web App Security" },
  { id: "t4", name: "Sandeep Rathore", branchId: "delhi", speciality: "Red Teaming" },
  { id: "t5", name: "Pallavi Menon", branchId: "delhi", speciality: "Network Defence" },
];

export interface Batch {
  id: string;
  name: string;
  courseId: CourseId;
  branchId: BranchId;
  trainerId: string;
  timing: string;
  room: string;
  startDate: string;
  capacity: number;
}

export const batches: Batch[] = [
  {
    id: "KOL-EH-07",
    name: "Ethical Hacking - Jan Evening",
    courseId: "eh",
    branchId: "kolkata",
    trainerId: "t1",
    timing: "Mon, Wed, Fri · 19:00–21:00",
    room: "Lab 1",
    startDate: "12 Oct 2026",
    capacity: 10,
  },
  {
    id: "KOL-SOC-03",
    name: "SOC Analyst · Evening",
    courseId: "soc",
    branchId: "kolkata",
    trainerId: "t2",
    timing: "Mon–Fri · 18:30–20:30",
    room: "Lab 2",
    startDate: "02 Nov 2026",
    capacity: 8,
  },
  {
    id: "KOL-WP-04",
    name: "Web Pentesting · Weekend",
    courseId: "wp",
    branchId: "kolkata",
    trainerId: "t3",
    timing: "Sat–Sun · 11:00–14:00",
    room: "Lab 1",
    startDate: "21 Nov 2026",
    capacity: 8,
  },
  {
    id: "DEL-EH-05",
    name: "Ethical Hacking · Weekday PM",
    courseId: "eh",
    branchId: "delhi",
    trainerId: "t4",
    timing: "Mon–Fri · 15:00–17:00",
    room: "Lab A",
    startDate: "05 Oct 2026",
    capacity: 10,
  },
  {
    id: "DEL-NS-02",
    name: "Network Security · Morning",
    courseId: "ns",
    branchId: "delhi",
    trainerId: "t5",
    timing: "Mon–Fri · 09:00–11:00",
    room: "Lab B",
    startDate: "16 Nov 2026",
    capacity: 8,
  },
  {
    id: "DEL-SOC-02",
    name: "SOC Analyst · Weekend",
    courseId: "soc",
    branchId: "delhi",
    trainerId: "t4",
    timing: "Sat–Sun · 10:00–13:00",
    room: "Lab A",
    startDate: "07 Nov 2026",
    capacity: 8,
  },
];

export interface Lab {
  id: string;
  name: string;
  category: "Network" | "Web" | "Systems" | "SOC" | "Cryptography";
  difficulty: Difficulty;
  points: number;
}

export const labs: Lab[] = [
  { id: "lab-01", name: "Nmap Recon Basics", category: "Network", difficulty: "Easy", points: 50 },
  { id: "lab-02", name: "SQL Injection 101", category: "Web", difficulty: "Easy", points: 75 },
  { id: "lab-03", name: "Phishing Email Forensics", category: "SOC", difficulty: "Easy", points: 60 },
  { id: "lab-04", name: "XSS Playground", category: "Web", difficulty: "Medium", points: 100 },
  { id: "lab-05", name: "Wireshark Packet Hunt", category: "Network", difficulty: "Medium", points: 100 },
  { id: "lab-06", name: "SIEM Alert Triage", category: "SOC", difficulty: "Medium", points: 125 },
  { id: "lab-07", name: "Cracking Hashes with Hashcat", category: "Cryptography", difficulty: "Medium", points: 110 },
  { id: "lab-08", name: "Firewall Rule Audit", category: "Network", difficulty: "Hard", points: 180 },
  { id: "lab-09", name: "Linux Privilege Escalation", category: "Systems", difficulty: "Hard", points: 200 },
  { id: "lab-10", name: "Active Directory Attack Path", category: "Systems", difficulty: "Hard", points: 250 },
];

export interface Student {
  id: string;
  name: string;
  batchId: string;
  branchId: BranchId;
  courseId: CourseId;
  phone: string;
  /** Attendance so far, in percent. */
  attendance: number;
  /** The student has finished the first N labs in the list. */
  labsCompleted: number;
  instalmentsPaid: number;
  overdue: boolean;
  nextDueDate: string;
}

// In batch order: the first 21 study in Kolkata, the last 19 in Delhi.
const studentNames = [
  "Ananya Roy", "Priya Chatterjee", "Sourav Mukherjee", "Ananya Ghosh", "Rohit Das",
  "Sneha Roy", "Debanjan Sen", "Ishita Bose", "Subhajit Dutta", "Tanisha Saha",
  "Aritra Mondal", "Moumita Paul", "Kunal Sarkar", "Riya Majumdar", "Sayan Biswas",
  "Pooja Agarwal", "Abhishek Jha", "Trisha Chakraborty", "Soham Mitra", "Nandini Guha",
  "Imran Ali", "Aarav Sharma", "Neha Gupta", "Karan Malhotra", "Simran Kaur",
  "Vikram Singh", "Aditi Verma", "Rahul Yadav", "Meera Kapoor", "Harsh Chauhan",
  "Tanvi Arora", "Manish Tiwari", "Kavya Nair", "Yash Bhatia", "Shreya Mehta",
  "Faizan Khan", "Divya Rawat", "Nikhil Joshi", "Ayesha Siddiqui", "Gaurav Saxena",
];

const batchSizes = [8, 7, 6, 7, 6, 6];

export const students: Student[] = batches.flatMap((batch, batchIndex) => {
  const size = batchSizes[batchIndex] ?? 0;
  const offset = batchSizes.slice(0, batchIndex).reduce((sum, n) => sum + n, 0);
  const instalmentCount =
    feePlans.find((plan) => plan.courseId === batch.courseId)?.instalments.length ?? 1;

  return studentNames.slice(offset, offset + size).map((name, k) => {
    const i = offset + k;
    const instalmentsPaid = 1 + ((i * 3) % instalmentCount);
    const overdue = instalmentsPaid < instalmentCount && i % 3 === 1;
    return {
      id: `CCP-${1001 + i}`,
      name,
      batchId: batch.id,
      branchId: batch.branchId,
      courseId: batch.courseId,
      phone: `+91 98${String(30010000 + i * 104729).slice(0, 8)}`,
      attendance: 64 + ((i * 17 + 24) % 35),
      labsCompleted: 2 + ((i * 7 + 4) % 8),
      instalmentsPaid,
      overdue,
      nextDueDate: overdue ? "10 Dec 2026" : i % 2 === 0 ? "05 Jan 2027" : "15 Jan 2027",
    };
  });
});

/** Admissions counsellors per branch; the first one is the signed-in staff member of the demo. */
export const counsellors: Record<BranchId, string[]> = {
  kolkata: ["Priya Sharma", "Ritika Dey"],
  delhi: ["Mohit Bansal", "Neha Arora"],
};

export interface Lead {
  id: string;
  name: string;
  phone: string;
  source: LeadSource;
  status: LeadStatus;
  courseId: CourseId;
  branchId: BranchId;
  /** Day the enquiry came in. */
  date: string;
  counsellor: string;
  /** Next follow-up as YYYY-MM-DD, or null when none is planned. */
  followUp: string | null;
}

type LeadRow = [string, LeadSource, LeadStatus, CourseId, BranchId, string];

const leadRows: LeadRow[] = [
  ["Ritwik Halder", "Website", "New", "eh", "kolkata", "24 Dec"],
  ["Shalini Dey", "Facebook", "Contacted", "soc", "kolkata", "23 Dec"],
  ["Pritam Naskar", "Google", "Demo Booked", "wp", "kolkata", "23 Dec"],
  ["Oindrila Sinha", "Website", "Admitted", "eh", "kolkata", "21 Dec"],
  ["Farhan Hossain", "Google", "New", "ns", "kolkata", "24 Dec"],
  ["Madhuri Kundu", "Facebook", "Lost", "soc", "kolkata", "18 Dec"],
  ["Tathagata Pal", "Google", "Contacted", "eh", "kolkata", "22 Dec"],
  ["Sreeja Nandi", "Website", "Demo Booked", "wp", "kolkata", "22 Dec"],
  ["Bikram Shaw", "Facebook", "Admitted", "ns", "kolkata", "19 Dec"],
  ["Ankita Barman", "Google", "Admitted", "soc", "kolkata", "17 Dec"],
  ["Joydeep Maity", "Website", "Contacted", "eh", "kolkata", "20 Dec"],
  ["Rupsa Ganguly", "Facebook", "New", "wp", "kolkata", "24 Dec"],
  ["Saurabh Prasad", "Google", "Lost", "eh", "kolkata", "15 Dec"],
  ["Ankit Bansal", "Google", "New", "eh", "delhi", "24 Dec"],
  ["Ritu Sethi", "Website", "Contacted", "soc", "delhi", "23 Dec"],
  ["Mohit Dhingra", "Facebook", "Demo Booked", "ns", "delhi", "23 Dec"],
  ["Sakshi Goel", "Google", "Admitted", "eh", "delhi", "20 Dec"],
  ["Tarun Negi", "Website", "New", "wp", "delhi", "24 Dec"],
  ["Pallak Khanna", "Facebook", "Contacted", "eh", "delhi", "22 Dec"],
  ["Zubair Ansari", "Google", "Demo Booked", "soc", "delhi", "21 Dec"],
  ["Ishaan Bajaj", "Website", "Admitted", "ns", "delhi", "18 Dec"],
  ["Komal Rana", "Google", "Lost", "wp", "delhi", "16 Dec"],
  ["Deepak Solanki", "Facebook", "New", "soc", "delhi", "24 Dec"],
  ["Anjali Mathur", "Website", "Contacted", "eh", "delhi", "21 Dec"],
  ["Rohan Luthra", "Google", "Admitted", "soc", "delhi", "17 Dec"],
];

const leadPhone = (i: number) => `+91 98${String(31000000 + i * 271828).slice(0, 8)}`;

export const leads: Lead[] = leadRows.map(([name, source, status, courseId, branchId, date], i) => ({
  id: `LD-${String(i + 1).padStart(3, "0")}`,
  name,
  // The 7th lead gave the same number as the 1st: the pipeline flags both as possible duplicates.
  phone: leadPhone(i === 6 ? 0 : i),
  source,
  status,
  courseId,
  branchId,
  date,
  counsellor: counsellors[branchId][i % 2] ?? "",
  followUp:
    status === "Admitted" || status === "Lost"
      ? null
      : `2026-12-${String(24 + (i % 6)).padStart(2, "0")}`,
}));

/** Trend series for the charts, per branch. */
export const months = ["Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
export const weeks = ["16 Nov", "23 Nov", "30 Nov", "7 Dec", "14 Dec", "21 Dec"];

export const trends: Record<
  BranchId,
  {
    monthlyCollections: number[];
    monthlyAdmissions: number[];
    weeklyAttendance: number[];
    weeklyLabSubmissions: number[];
    weeklyPoints: number[];
    weeklyLeads: number[];
  }
> = {
  kolkata: {
    monthlyCollections: [182000, 214000, 198000, 276000, 312000, 288000],
    monthlyAdmissions: [4, 6, 5, 8, 9, 7],
    weeklyAttendance: [84, 86, 81, 88, 85, 83],
    weeklyLabSubmissions: [14, 19, 17, 24, 28, 22],
    weeklyPoints: [50, 135, 60, 225, 110, 180],
    weeklyLeads: [6, 9, 7, 11, 10, 13],
  },
  delhi: {
    monthlyCollections: [156000, 172000, 205000, 248000, 264000, 301000],
    monthlyAdmissions: [3, 4, 6, 7, 7, 9],
    weeklyAttendance: [79, 82, 85, 83, 87, 84],
    weeklyLabSubmissions: [11, 13, 18, 16, 23, 25],
    weeklyPoints: [75, 60, 150, 100, 235, 125],
    weeklyLeads: [5, 6, 9, 8, 12, 12],
  },
};
