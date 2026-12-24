// Sample content for the Student portal pages. Nothing here is real.
import {
  batches,
  courses,
  feePlans,
  labs,
  students,
  type CourseId,
  type Lab,
  type Student,
} from "./mock";

/* ---------- Courses, modules and lessons ---------- */

// One list of lesson titles per module, in the order of each course's modules.
const lessonTitles: Record<CourseId, string[][]> = {
  eh: [
    ["What is footprinting?", "OSINT with Google dorks", "DNS and WHOIS enumeration"],
    ["Host discovery with Nmap", "Port and service scanning", "Vulnerability scanning basics"],
    ["Password attacks", "Privilege escalation on Linux", "Maintaining access"],
    ["Types of malware", "Static analysis basics", "Building a safe malware lab"],
  ],
  soc: [
    ["Windows and Linux logs", "Onboarding log sources", "Writing your first SIEM query"],
    ["Reading an alert", "False positives and true positives", "Escalation playbooks"],
    ["The incident response lifecycle", "Containment and eradication", "Writing the incident report"],
    ["Hypothesis-driven hunting", "MITRE ATT&CK mapping", "Hunting with Sigma rules"],
  ],
  wp: [
    ["HTTP requests and responses", "Setting up Burp Suite", "Intercepting and repeating"],
    ["SQL injection", "Cross-site scripting", "Command injection"],
    ["Insecure direct object references", "Privilege escalation in web apps", "Session handling flaws"],
    ["Rating severity with CVSS", "Writing a finding", "The final pentest report"],
  ],
  ns: [
    ["The OSI and TCP/IP models", "Subnetting", "Packet analysis with Wireshark"],
    ["Stateful and stateless firewalls", "Writing ACL rules", "Auditing a rule base"],
    ["Site-to-site and remote VPNs", "IDS and IPS", "Tuning Snort rules"],
    ["Wi-Fi standards and encryption", "Attacking WPA2", "Hardening a wireless network"],
  ],
};

export interface Lesson {
  id: string;
  courseId: CourseId;
  title: string;
  module: string;
  /** Position in the course, starting at 1. */
  number: number;
  minutes: number;
}

export interface CourseModule {
  name: string;
  lessons: Lesson[];
}

export const isCourseId = (value: string): value is CourseId =>
  courses.some((course) => course.id === value);

export function courseOutline(courseId: CourseId): CourseModule[] {
  const moduleNames = courses.find((course) => course.id === courseId)?.modules ?? [];
  const perModule = lessonTitles[courseId];
  return moduleNames.map((name, moduleIndex) => {
    const before = perModule.slice(0, moduleIndex).reduce((sum, list) => sum + list.length, 0);
    return {
      name,
      lessons: (perModule[moduleIndex] ?? []).map((title, lessonIndex) => {
        const number = before + lessonIndex + 1;
        return {
          id: `m${moduleIndex + 1}-l${lessonIndex + 1}`,
          courseId,
          title,
          module: name,
          number,
          minutes: 38 + ((number * 7) % 22),
        };
      }),
    };
  });
}

export const allLessons = (courseId: CourseId) =>
  courseOutline(courseId).flatMap((module) => module.lessons);

export const findLesson = (courseId: CourseId, lessonId: string) =>
  allLessons(courseId).find((lesson) => lesson.id === lessonId);

/* ---------- Certificates ---------- */

const certificateRecords: {
  id: string;
  studentId: string;
  courseId: CourseId;
  issued: string;
  issueYear: number;
  issueMonth: number;
  grade: string;
}[] = [
  {
    id: "CC-2026-0142",
    studentId: "CCP-1001",
    courseId: "ns",
    issued: "14 Aug 2026",
    issueYear: 2026,
    issueMonth: 8,
    grade: "A",
  },
  {
    id: "CC-2026-0157",
    studentId: "CCP-1022",
    courseId: "ns",
    issued: "02 Sep 2026",
    issueYear: 2026,
    issueMonth: 9,
    grade: "A",
  },
];

export interface Certificate {
  id: string;
  studentId: string;
  studentName: string;
  courseId: CourseId;
  course: string;
  issued: string;
  issueYear: number;
  issueMonth: number;
  grade: string;
}

const courseTitle = (id: CourseId) => courses.find((course) => course.id === id)?.name ?? id;

const certificates: Certificate[] = certificateRecords.map((record) => ({
  ...record,
  studentName: students.find((student) => student.id === record.studentId)?.name ?? "",
  course: courseTitle(record.courseId),
}));

export const certificateById = (id: string) => certificates.find((cert) => cert.id === id);
export const certificatesFor = (studentId: string) =>
  certificates.filter((cert) => cert.studentId === studentId);

/* ---------- Enrolments ---------- */

export interface Enrolment {
  courseId: CourseId;
  name: string;
  totalLessons: number;
  completedLessons: number;
  completed: boolean;
  /** Batch name for the running course, or the completion note for a finished one. */
  note: string;
}

/** Lessons finished so far in the course the student is studying now. */
const CURRENT_COURSE_LESSONS_DONE = 7;

export function enrolmentsFor(student: Student): Enrolment[] {
  const batch = batches.find((entry) => entry.id === student.batchId);
  const total = allLessons(student.courseId).length;
  const current: Enrolment = {
    courseId: student.courseId,
    name: courseTitle(student.courseId),
    totalLessons: total,
    completedLessons: Math.min(total, CURRENT_COURSE_LESSONS_DONE),
    completed: false,
    note: batch?.name ?? "",
  };
  const finished = certificatesFor(student.id)
    .filter((cert) => cert.courseId !== student.courseId)
    .map((cert): Enrolment => {
      const lessons = allLessons(cert.courseId).length;
      return {
        courseId: cert.courseId,
        name: cert.course,
        totalLessons: lessons,
        completedLessons: lessons,
        completed: true,
        note: `Completed on ${cert.issued}`,
      };
    });
  return [current, ...finished];
}

/* ---------- Lesson extras ---------- */

export function lessonMaterials(lesson: Lesson) {
  return [
    { name: `${lesson.title} - slides`, size: "2.4 MB" },
    { name: `Lab worksheet ${lesson.number}`, size: "640 KB" },
    { name: "Command cheat sheet", size: "310 KB" },
  ];
}

export function lessonDoubts(lesson: Lesson, askedBy: [string, string]) {
  return [
    {
      student: askedBy[0],
      when: "21 Dec 2026",
      question: `In "${lesson.title}", which tool should we practise first before the lab?`,
      answer:
        "Start with the one I demonstrate from 12:40 in the class recording. Repeat the same steps on the practice target before you try the graded lab.",
    },
    {
      student: askedBy[1],
      when: "22 Dec 2026",
      question: "Will this topic be part of the next quiz?",
      answer:
        "Yes, expect three or four questions from this lesson. The cheat sheet under Materials covers everything you need.",
    },
  ];
}

/* ---------- Live classes ---------- */

export interface LiveClass {
  id: string;
  day: string;
  time: string;
  topic: string;
  kind: "Lecture" | "Doubt session" | "Lab practice" | "Holiday";
  status: "attended" | "today" | "upcoming" | "holiday";
}

export function liveClassesFor(student: Student): LiveClass[] {
  const batch = batches.find((entry) => entry.id === student.batchId);
  const time = batch?.timing.split(" · ")[1] ?? "19:00–21:00";
  const lessons = allLessons(student.courseId);
  const topic = (n: number) => lessons[n]?.title ?? "Revision";
  return [
    { id: "c1", day: "Mon, 21 Dec", time, topic: topic(5), kind: "Lecture", status: "attended" },
    { id: "c2", day: "Wed, 23 Dec", time, topic: topic(6), kind: "Lecture", status: "attended" },
    {
      id: "c3",
      day: "Thu, 24 Dec",
      time,
      topic: "Doubt clearing with your trainer",
      kind: "Doubt session",
      status: "today",
    },
    { id: "c4", day: "Fri, 25 Dec", time: "", topic: "Christmas - no class", kind: "Holiday", status: "holiday" },
    {
      id: "c5",
      day: "Sat, 26 Dec",
      time: "11:00–13:00",
      topic: "Guided lab practice",
      kind: "Lab practice",
      status: "upcoming",
    },
    { id: "c6", day: "Mon, 28 Dec", time, topic: topic(7), kind: "Lecture", status: "upcoming" },
    { id: "c7", day: "Wed, 30 Dec", time, topic: topic(8), kind: "Lecture", status: "upcoming" },
  ];
}

const CLASSES_HELD = 48;

export function attendanceFor(student: Student) {
  return {
    percent: student.attendance,
    held: CLASSES_HELD,
    attended: Math.round((CLASSES_HELD * student.attendance) / 100),
  };
}

/* ---------- Assignments and quizzes ---------- */

export interface Coursework {
  id: string;
  title: string;
  type: "Assignment" | "Quiz";
  due: string;
  status: "Graded" | "Submitted" | "Pending";
  marks: number | null;
  maxMarks: number;
  feedback: string | null;
}

export const coursework: Coursework[] = [
  {
    id: "a1",
    title: "Recon report on a sample company",
    type: "Assignment",
    due: "20 Nov 2026",
    status: "Graded",
    marks: 18,
    maxMarks: 20,
    feedback: "Thorough OSINT work. Add screenshots of your WHOIS findings next time.",
  },
  {
    id: "q1",
    title: "Quiz 1: Footprinting basics",
    type: "Quiz",
    due: "24 Nov 2026",
    status: "Graded",
    marks: 9,
    maxMarks: 10,
    feedback: "Well done. Revise the difference between active and passive recon.",
  },
  {
    id: "a2",
    title: "Nmap scan write-up",
    type: "Assignment",
    due: "04 Dec 2026",
    status: "Graded",
    marks: 16,
    maxMarks: 20,
    feedback: "Good scan coverage. Explain why you chose a SYN scan over a connect scan.",
  },
  {
    id: "q2",
    title: "Quiz 2: Ports and services",
    type: "Quiz",
    due: "11 Dec 2026",
    status: "Graded",
    marks: 7,
    maxMarks: 10,
    feedback: "Go through the common ports table once more before the next quiz.",
  },
  {
    id: "a3",
    title: "Vulnerability scan summary",
    type: "Assignment",
    due: "18 Dec 2026",
    status: "Submitted",
    marks: null,
    maxMarks: 20,
    feedback: null,
  },
  {
    id: "q3",
    title: "Quiz 3: System hacking",
    type: "Quiz",
    due: "29 Dec 2026",
    status: "Pending",
    marks: null,
    maxMarks: 10,
    feedback: null,
  },
  {
    id: "a4",
    title: "Password attack lab report",
    type: "Assignment",
    due: "05 Jan 2027",
    status: "Pending",
    marks: null,
    maxMarks: 20,
    feedback: null,
  },
];

/* ---------- Labs ---------- */

const labGuides: Record<string, { brief: string; tasks: string[]; hint: string }> = {
  "lab-01": {
    brief: "Map the open ports and services on a target host.",
    tasks: [
      "Find which hosts are alive in the lab subnet",
      "List the open TCP ports on the target",
      "Identify the version of the web server",
    ],
    hint: "Run a service scan: nmap -sV <target>. The flag is in the banner of the highest open port.",
  },
  "lab-02": {
    brief: "Bypass a login form and read data you should not be able to see.",
    tasks: [
      "Find the vulnerable field on the login page",
      "Log in as admin without the password",
      "Read the flag from the users table",
    ],
    hint: "A single quote breaks the query. Try ' OR '1'='1' -- in the username field.",
  },
  "lab-03": {
    brief: "Investigate a suspicious email and find where it really came from.",
    tasks: [
      "Read the full headers of the email",
      "Find the real sending server",
      "Extract the link hidden in the attachment",
    ],
    hint: "The Return-Path and the first Received header disagree. Trust the Received header.",
  },
  "lab-04": {
    brief: "Find and exploit reflected and stored XSS in a comments app.",
    tasks: [
      "Find an input that is echoed back without encoding",
      "Trigger an alert box with a script payload",
      "Steal the admin's cookie to read the flag",
    ],
    hint: "The search box filters <script> tags but not event handlers such as onerror.",
  },
  "lab-05": {
    brief: "Dig through a packet capture to recover stolen credentials.",
    tasks: [
      "Open capture.pcap and filter the HTTP traffic",
      "Follow the TCP stream of the login request",
      "Recover the password sent in clear text",
    ],
    hint: "Filter with http.request.method == POST and follow the stream.",
  },
  "lab-06": {
    brief: "Triage a queue of SIEM alerts and find the real incident.",
    tasks: [
      "Review the five open alerts",
      "Mark the false positives",
      "Trace the true positive back to the first infected host",
    ],
    hint: "Only one alert has a matching outbound connection in the proxy logs.",
  },
  "lab-07": {
    brief: "Crack a set of leaked password hashes.",
    tasks: [
      "Identify the hash type",
      "Run a dictionary attack with rockyou.txt",
      "Crack the admin hash with a rule-based attack",
    ],
    hint: "The hashes are unsalted MD5, which is hashcat mode 0.",
  },
  "lab-08": {
    brief: "Audit a firewall rule base and close the gaps.",
    tasks: [
      "Export the current rule base",
      "Find the rule that allows any-to-any traffic",
      "Show which shadowed rule never matches",
    ],
    hint: "Rules are read top-down. Look at what rule 4 does to rule 9.",
  },
  "lab-09": {
    brief: "Go from a low-privilege shell to root.",
    tasks: ["List the SUID binaries", "Find the misconfigured sudo rule", "Read /root/flag.txt"],
    hint: "Run sudo -l. One of the allowed binaries can spawn a shell.",
  },
  "lab-10": {
    brief: "Move from an ordinary domain user to domain admin.",
    tasks: [
      "List the users and groups in the domain",
      "Kerberoast a service account",
      "Use the cracked account to reach the domain controller",
    ],
    hint: "Look for a service account with an SPN and a weak password.",
  },
};

export function labGuide(lab: Lab) {
  const guide = labGuides[lab.id];
  return {
    brief: guide?.brief ?? "",
    tasks: guide?.tasks ?? [],
    hint: guide?.hint ?? "Read the lab notes again.",
    target: `10.10.${20 + labs.indexOf(lab)}.5`,
  };
}

export const labById = (id: string) => labs.find((lab) => lab.id === id);

export type PointsBand = "low" | "mid" | "high";
export const pointsBands: { id: PointsBand; label: string; matches: (points: number) => boolean }[] = [
  { id: "low", label: "Up to 75 pts", matches: (points) => points <= 75 },
  { id: "mid", label: "76 to 150 pts", matches: (points) => points > 75 && points <= 150 },
  { id: "high", label: "Over 150 pts", matches: (points) => points > 150 },
];

/** What the simulated lab terminal prints for a command. */
export function terminalReply(command: string, lab: Lab, user: string): string[] {
  const guide = labGuide(lab);
  const [name = "", ...args] = command.trim().split(/\s+/);
  switch (name) {
    case "":
      return [];
    case "help":
      return ["Commands: help, whoami, ls, cat notes.txt, ping <ip>, nmap <ip>, clear"];
    case "whoami":
      return [user];
    case "pwd":
      return [`/home/${user}`];
    case "ls":
      return ["notes.txt  tools/"];
    case "cat":
      return args[0] === "notes.txt"
        ? [`Target: ${guide.target}`, ...guide.tasks.map((task, i) => `${i + 1}. ${task}`)]
        : [`cat: ${args[0] ?? ""}: No such file or directory`];
    case "ping":
      return [
        `PING ${args[0] ?? guide.target} 56(84) bytes of data.`,
        `64 bytes from ${args[0] ?? guide.target}: icmp_seq=1 ttl=63 time=0.84 ms`,
        `64 bytes from ${args[0] ?? guide.target}: icmp_seq=2 ttl=63 time=0.79 ms`,
      ];
    case "nmap":
      return [
        `Nmap scan report for ${args.at(-1) ?? guide.target}`,
        "PORT     STATE SERVICE",
        "22/tcp   open  ssh",
        "80/tcp   open  http",
        "8080/tcp open  http-proxy",
        "Nmap done: 1 IP address (1 host up) scanned in 2.31 seconds",
      ];
    default:
      return [`bash: ${name}: command not found (this is a simulated terminal, try "help")`];
  }
}

/* ---------- Fees ---------- */

export interface FeeRow {
  index: number;
  label: string;
  amount: number;
  dueDate: string;
  status: "Paid" | "Due" | "Overdue";
  /** Only the earliest unpaid instalment can be paid. */
  payable: boolean;
  paidOn: string | null;
  receiptNo: string;
  txnRef: string;
}

const earlierDates = ["05 Oct 2026", "05 Nov 2026", "05 Dec 2026", "20 Dec 2026"];
const laterDates = ["05 Feb 2027", "05 Mar 2027", "05 Apr 2027"];
export const PAID_TODAY = "24 Dec 2026";

/** The student's instalments; `paidNow` counts the ones paid during this visit. */
export function feeRows(student: Student, paidNow: number): FeeRow[] {
  const instalments = feePlans.find((plan) => plan.courseId === student.courseId)?.instalments ?? [];
  const paidBefore = student.instalmentsPaid;
  const paidCount = paidBefore + paidNow;
  const roll = student.id.replace("CCP-", "");
  return instalments.map((instalment, index) => {
    const paid = index < paidCount;
    const dueDate =
      index < paidBefore
        ? (earlierDates[index] ?? "")
        : index === paidBefore
          ? student.nextDueDate
          : (laterDates[index - paidBefore - 1] ?? "");
    return {
      index,
      label: instalment.label,
      amount: instalment.amount,
      dueDate,
      status: paid ? "Paid" : index === paidBefore && student.overdue ? "Overdue" : "Due",
      payable: index === paidCount,
      paidOn: !paid ? null : index < paidBefore ? (earlierDates[index] ?? "") : PAID_TODAY,
      receiptNo: `CCP/26-27/${roll}-${index + 1}`,
      txnRef: `UPI6${roll}0${index + 1}48${roll.slice(-2)}7`,
    };
  });
}
