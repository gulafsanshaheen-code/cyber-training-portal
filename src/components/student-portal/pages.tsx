import { useMemo, useState } from "react";
import { toast } from "sonner";
import { Award, BookOpen, CalendarCheck, CheckCircle2, Circle, Clock3, CreditCard, FlaskConical, Trophy } from "lucide-react";
import { DashboardHeader, Panel, Pill, Row, RowList, StatCard, StatGrid } from "@/components/dashboard/parts";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { courses, labs, students } from "@/data/mock";
import { allLessons, attendanceFor, certificatesFor, courseOutline, coursework, feeRows, liveClassesFor, labGuide } from "@/data/student";
import { feeSummary, labPoints } from "@/data/selectors";
import { useStudent } from "@/components/student-state";
import { formatINR } from "@/lib/format";

const money = (amount: number) => formatINR(amount);

export function StudentPortalPage({ section }: { section: string }) {
  const studentState = useStudent();
  const me = { ...studentState.me, instalmentsPaid: studentState.me.instalmentsPaid + studentState.instalmentsPaidNow };
  const course = courses.find((item) => item.id === me.courseId);
  const outline = courseOutline(me.courseId);
  const classes = liveClassesFor(me);
  const attendance = attendanceFor(me);
  const fees = feeRows(me, 0);
  const certs = certificatesFor(me.id);
  const peers = students.filter((item) => item.branchId === me.branchId);
  const rank = 1 + peers.filter((item) => labPoints(item) > studentState.points).length;

  if (section === "my-courses") return <>
    <DashboardHeader eyebrow="Student learning" title="My courses" subtitle="Your enrolled programme, learning path and lesson progress."/>
    <StatGrid><StatCard label="Enrolled course" value={course?.name ?? "—"} hint={me.batchId}/><StatCard label="Lessons completed" value="7 / 12" hint="Current course progress"/><StatCard label="Course progress" value="58%" hint="Keep your learning streak going"/></StatGrid>
    <Panel title={course?.name ?? "Course outline"} description="Modules and lessons in your current programme.">
      <div className="space-y-5">{outline.map((module,index)=><div key={module.name}><div className="mb-2 flex items-center justify-between"><h3 className="font-semibold">{index+1}. {module.name}</h3><Pill>{module.lessons.length} lessons</Pill></div><div className="divide-y rounded-xl border">{module.lessons.map((lesson)=><div key={lesson.id} className="flex items-center gap-3 p-3"><CheckCircle2 className={lesson.number<=7?"size-4 text-primary":"size-4 text-muted-foreground"}/><div className="min-w-0 flex-1"><p className="text-sm font-medium">{lesson.title}</p><p className="text-xs text-muted-foreground">{lesson.minutes} min · Lesson {lesson.number}</p></div><Pill tone={lesson.number<=7?"primary":"muted"}>{lesson.number<=7?"Completed":"Upcoming"}</Pill></div>)}</div></div>)}</div>
    </Panel>
  </>;
  if (section === "live-classes") return <>
    <DashboardHeader eyebrow="Student schedule" title="Live classes" subtitle="Your recent and upcoming sessions for the enrolled batch."/>
    <StatGrid><StatCard label="Sessions listed" value={String(classes.length)} hint="Schedule preview"/><StatCard label="Attended" value={String(classes.filter(c=>c.status==="attended").length)} hint="Recorded sessions"/><StatCard label="Upcoming" value={String(classes.filter(c=>c.status==="upcoming"||c.status==="today").length)} hint="Prepare before class"/></StatGrid>
    <Panel title="Class schedule" description={me.batchId+" · "+(studentState.batch?.timing ?? "")}><div className="divide-y">{classes.map(item=><div key={item.id} className="flex flex-wrap items-center gap-3 py-4"><div className="w-28 shrink-0"><p className="text-sm font-semibold">{item.day}</p><p className="text-xs text-muted-foreground">{item.time || "No session"}</p></div><div className="min-w-0 flex-1"><p className="font-medium">{item.topic}</p><p className="text-xs text-muted-foreground">{item.kind}</p></div><Pill tone={item.status==="attended"?"primary":item.status==="holiday"?"muted":"muted"}>{item.status==="today"?"Today":item.status}</Pill></div>)}</div></Panel>
  </>;
  if (section === "assignments") return <AssignmentsPage/>;
  if (section === "labs") return <LabsPage/>;
  if (section === "attendance") return <>
    <DashboardHeader eyebrow="Student records" title="My attendance" subtitle="Monitor your attendance against the institute's 75% certificate requirement."/>
    <StatGrid><StatCard label="Attendance" value={attendance.percent+"%"} hint="Current overall rate"/><StatCard label="Classes attended" value={String(attendance.attended)} hint={"Of "+attendance.held+" classes held"}/><StatCard label="Classes missed" value={String(attendance.held-attendance.attended)} hint="Attend upcoming sessions"/><StatCard label="Eligibility threshold" value="75%" hint={attendance.percent>=75?"Currently meeting requirement":"Below certificate requirement"}/></StatGrid>
    <Panel title="Attendance status" description="Based on the sample attendance record for your student profile."><div className="h-3 overflow-hidden rounded-full bg-secondary"><div className="h-full rounded-full bg-primary" style={{width:attendance.percent+"%"}}/></div><div className="mt-3 flex justify-between text-sm"><span>{attendance.percent}% recorded</span><Pill tone={attendance.percent>=75?"primary":"danger"}>{attendance.percent>=75?"On track":"At risk"}</Pill></div><p className="mt-4 text-sm text-muted-foreground">You need to maintain at least 75% attendance to meet the stated certificate requirement. Contact your branch team if a class record is incorrect.</p></Panel>
  </>;
  if (section === "fees") return <>
    <DashboardHeader eyebrow="Student account" title="Fees & payments" subtitle="Review your instalment plan and payment status."/>
    <StatGrid><StatCard label="Course fee" value={money(feeSummary(me).total)} hint="Total programme fee"/><StatCard label="Paid" value={money(feeSummary(me).paid)} hint="Recorded instalments"/><StatCard label="Outstanding" value={money(feeSummary(me).outstanding)} hint="Remaining balance"/><StatCard label="Next due" value={fees.find(f=>f.payable)?.dueDate ?? "—"} hint="As per demo ledger"/></StatGrid>
    <Panel title="Instalment ledger" description="Sample payment records. Payment processing is not connected in this demo."><div className="overflow-x-auto rounded-xl border"><Table><TableHeader><TableRow><TableHead>Instalment</TableHead><TableHead>Due date</TableHead><TableHead>Amount</TableHead><TableHead>Status</TableHead><TableHead>Receipt</TableHead></TableRow></TableHeader><TableBody>{fees.map(row=><TableRow key={row.index}><TableCell className="font-medium">{row.label}</TableCell><TableCell>{row.dueDate}</TableCell><TableCell>{money(row.amount)}</TableCell><TableCell><Pill tone={row.status==="Paid"?"primary":row.status==="Overdue"?"danger":"muted"}>{row.status}</Pill></TableCell><TableCell>{row.status==="Paid"?row.receiptNo:"—"}</TableCell></TableRow>)}</TableBody></Table></div></Panel>
  </>;
  if (section === "leaderboard") return <>
    <DashboardHeader eyebrow="Student community" title="Leaderboard" subtitle="Your lab points and standing among learners in your branch."/>
    <StatGrid><StatCard label="Your rank" value={"#"+rank} hint={"Of "+peers.length+" learners in branch"}/><StatCard label="Lab points" value={studentState.points.toLocaleString("en-IN")} hint="Points earned"/><StatCard label="Labs completed" value={String(studentState.labsDone)} hint="Out of "+labs.length+" available"/></StatGrid>
    <Panel title="Branch rankings" description="Ranked by completed lab points using sample learner data."><div className="divide-y">{[...peers].sort((a,b)=>labPoints(b)-labPoints(a)).slice(0,10).map((peer,index)=><div key={peer.id} className="flex items-center gap-3 py-3"><span className="w-8 font-display text-lg font-semibold text-muted-foreground">#{index+1}</span><div className="min-w-0 flex-1"><p className="font-medium">{peer.name}{peer.id===me.id?" (You)":""}</p><p className="text-xs text-muted-foreground">{peer.batchId}</p></div><p className="font-mono text-sm font-semibold">{peer.id===me.id?studentState.points:labPoints(peer)} pts</p></div>)}</div></Panel>
  </>;
  if (section === "certificates") return <>
    <DashboardHeader eyebrow="Student achievements" title="Certificates" subtitle="View certificates issued for completed programmes and check your eligibility."/>
    <StatGrid><StatCard label="Certificates issued" value={String(certs.length)} hint="Linked to your student profile"/><StatCard label="Attendance" value={me.attendance+"%"} hint="75% minimum requirement"/></StatGrid>
    <Panel title="My certificates" description="Only certificates already issued to this student appear here.">{certs.length ? <div className="space-y-3">{certs.map(cert=><div key={cert.id} className="flex flex-wrap items-center gap-3 rounded-xl border p-4"><Award className="size-8 text-primary"/><div className="min-w-0 flex-1"><p className="font-semibold">{cert.course}</p><p className="text-xs text-muted-foreground">{cert.id} · Issued {cert.issued} · Grade {cert.grade}</p></div><Pill tone="primary">Issued</Pill></div>)}</div>:<div className="rounded-xl border border-dashed p-8 text-center"><Award className="mx-auto size-8 text-muted-foreground"/><p className="mt-3 font-semibold">No certificates issued yet</p><p className="mt-1 text-sm text-muted-foreground">Complete your course and meet the attendance requirement to become eligible.</p></div>}</Panel>
  </>;
  return <div/>;
}

function AssignmentsPage() {
  const [submitted,setSubmitted]=useState<string[]>(coursework.filter(x=>x.status==="Submitted"||x.status==="Graded").map(x=>x.id));
  const [query,setQuery]=useState("");
  const rows=coursework.filter(item=>item.title.toLowerCase().includes(query.toLowerCase()));
  return <><DashboardHeader eyebrow="Student coursework" title="Assignments & quizzes" subtitle="Track due dates, submissions, grades and trainer feedback."/><StatGrid><StatCard label="Total activities" value={String(coursework.length)} hint="Assignments and quizzes"/><StatCard label="Graded" value={String(coursework.filter(x=>x.status==="Graded").length)} hint="Feedback available"/><StatCard label="Awaiting review" value={String(coursework.filter(x=>x.status==="Submitted").length)} hint="Submitted work"/><StatCard label="Pending" value={String(coursework.filter(x=>x.status==="Pending").length)} hint="Action required"/></StatGrid><Panel title="Coursework" description="Submission actions are simulated locally for this demo."><Input className="mb-3 max-w-sm" placeholder="Search coursework" value={query} onChange={e=>setQuery(e.target.value)}/><div className="overflow-x-auto rounded-xl border"><Table><TableHeader><TableRow><TableHead>Activity</TableHead><TableHead>Type</TableHead><TableHead>Due date</TableHead><TableHead>Score</TableHead><TableHead>Status</TableHead><TableHead>Action</TableHead></TableRow></TableHeader><TableBody>{rows.map(item=><TableRow key={item.id}><TableCell><p className="font-medium">{item.title}</p>{item.feedback&&<p className="max-w-xs text-xs text-muted-foreground">{item.feedback}</p>}</TableCell><TableCell>{item.type}</TableCell><TableCell>{item.due}</TableCell><TableCell>{item.marks===null?"—":item.marks+"/"+item.maxMarks}</TableCell><TableCell><Pill tone={item.status==="Graded"?"primary":"muted"}>{submitted.includes(item.id)?(item.status==="Graded"?"Graded":"Submitted"):"Pending"}</Pill></TableCell><TableCell><Button size="sm" variant="outline" disabled={submitted.includes(item.id)} onClick={()=>{setSubmitted(p=>[...p,item.id]);toast.success("Submission recorded in this demo");}}>Submit</Button></TableCell></TableRow>)}</TableBody></Table></div></Panel></>;
}

function LabsPage() {
  const state=useStudent();
  const [active,setActive]=useState<string|null>(null);
  const [completed,setCompleted]=useState<string[]>([]);
  const [filter,setFilter]=useState("");
  const rows=labs.filter(lab=>lab.name.toLowerCase().includes(filter.toLowerCase())||lab.category.toLowerCase().includes(filter.toLowerCase()));
  return <><DashboardHeader eyebrow="Hands-on practice" title="Cyber labs" subtitle="Explore guided practical exercises and track your lab completion."/><StatGrid><StatCard label="Labs available" value={String(labs.length)} hint="Practice catalogue"/><StatCard label="Completed" value={String(state.labsDone+completed.length)} hint="Includes this session"/><StatCard label="Points earned" value={state.points.toLocaleString("en-IN")} hint="From completed labs"/></StatGrid><Panel title="Lab catalogue" description="Use only authorised practice environments. Lab completion is a local demo interaction."><Input className="mb-3 max-w-sm" placeholder="Search labs or category" value={filter} onChange={e=>setFilter(e.target.value)}/><div className="grid gap-3 md:grid-cols-2">{rows.map(lab=>{const done=state.isLabDone(lab.id)||completed.includes(lab.id);const guide=labGuide(lab);return <div key={lab.id} className="rounded-xl border p-4"><div className="flex items-start gap-3"><FlaskConical className="mt-0.5 size-5 text-primary"/><div className="min-w-0 flex-1"><p className="font-semibold">{lab.name}</p><p className="text-xs text-muted-foreground">{lab.category} · {lab.difficulty} · {lab.points} points</p></div><Pill tone={done?"primary":"muted"}>{done?"Completed":"Available"}</Pill></div><p className="mt-3 text-sm text-muted-foreground">{guide.brief}</p>{active===lab.id&&<div className="mt-3 rounded-lg bg-muted/60 p-3"><p className="text-xs font-semibold uppercase tracking-wide">Objectives</p><ul className="mt-2 list-disc space-y-1 pl-4 text-sm">{guide.tasks.map(task=><li key={task}>{task}</li>)}</ul><p className="mt-3 text-xs text-muted-foreground">Practice target: {guide.target}</p></div>}<div className="mt-4 flex gap-2"><Button size="sm" variant="outline" onClick={()=>setActive(active===lab.id?null:lab.id)}>{active===lab.id?"Hide brief":"View brief"}</Button><Button size="sm" disabled={done} onClick={()=>{setCompleted(p=>[...p,lab.id]);toast.success("Lab marked complete in demo");}}>{done?"Completed":"Mark complete"}</Button></div></div>})}</div></Panel></>;
}
