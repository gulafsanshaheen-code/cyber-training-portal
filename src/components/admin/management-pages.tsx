import { useMemo, useState } from "react";
import { AlertTriangle, FileSpreadsheet, LockKeyhole, Pencil, Plus } from "lucide-react";
import { toast } from "sonner";
import { useAdmin } from "@/components/admin-state";
import { AdminHeader, EmptyRow, TableCard } from "@/components/admin/bits";
import { Pill, Panel } from "@/components/dashboard/parts";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from "@/components/ui/alert-dialog";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { branches, students, trainers } from "@/data/mock";
import { reports, formatCell, fillTemplate, retentionOptions, consentRecords, type ReportId, type BranchScope, isReportId } from "@/data/admin";
import { branchName } from "@/data/admin";
import { downloadExcel } from "@/lib/excel";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { canEnrol } from "@/data/rules";

const dateRange = (rows: {date:string}[], from:string, to:string) => rows.filter(r => (from === "" || r.date >= from) && (to === "" || r.date <= to) && (from === "" || to === "" || from <= to));
const money = (v:number) => new Intl.NumberFormat("en-IN",{style:"currency",currency:"INR",maximumFractionDigits:0}).format(v);

export function AdminSectionPage({ section }: { section: string }) {
  switch(section) {
    case "courses": return <CoursesPage />;
    case "lab-admin": return <LabsPage />;
    case "reports": return <ReportsPage />;
    case "audit-log": return <AuditPage />;
    case "data-requests": return <DataRequestsPage />;
    case "settings": return <SettingsPage />;
    default: return <div className="rounded-2xl border bg-card p-8 text-center"><h1 className="font-display text-xl font-semibold">Page not found</h1><p className="mt-2 text-sm text-muted-foreground">This admin section is not available.</p></div>;
  }
}

function CoursesPage() {
  const { scope, courses, batches, enrolments, addCourse, updateCourse, setCourseActive, addBatch, setBatchTrainer, setEnrolment } = useAdmin();
  const [courseName,setCourseName]=useState(""); const [duration,setDuration]=useState("12"); const [fee,setFee]=useState("25000");
  const [editingCourse,setEditingCourse]=useState<string|null>(null);
  const [editName,setEditName]=useState(""); const [editDuration,setEditDuration]=useState("12"); const [editFee,setEditFee]=useState("0");
  const [batchName,setBatchName]=useState(""); const [courseId,setCourseId]=useState(courses[0]?.id ?? "eh");
  const [branchId,setBranchId]=useState<BranchScope>(scope === "all" ? "kolkata" : scope);
  const [trainerId,setTrainerId]=useState(trainers.find(t=>t.branchId===(scope==="all"?"kolkata":scope))?.id ?? trainers[0]?.id ?? "");
  const [batchTiming,setBatchTiming]=useState("Mon–Fri · 19:00–20:30");
  const [batchCapacity,setBatchCapacity]=useState("30");
  const [enrolStudentId,setEnrolStudentId]=useState("");
  const [enrolBatchId,setEnrolBatchId]=useState("");
  const visibleBatches=batches.filter(b=>scope==="all"||b.branchId===scope);
  const visibleEnrolments=enrolments.filter(e=>visibleBatches.some(b=>b.id===e.batchId));
  const eligibleStudents=students.filter(s=>(scope==="all"||s.branchId===scope)&&!visibleEnrolments.some(e=>e.student.id===s.id));
  return <>
    <AdminHeader title="Courses and Batches" subtitle="Manage course catalogue, delivery batches, trainer assignments and student enrolments." />
    <div className="grid gap-4 xl:grid-cols-[1fr_1.15fr]">
      <Panel title="Course catalogue" description="Published programmes and fee structure">
        <form className="mb-4 grid gap-2 sm:grid-cols-[1fr_90px_110px_auto]" onSubmit={e=>{e.preventDefault();if(!courseName.trim())return;addCourse({name:courseName.trim(),durationWeeks:Number(duration),fee:Number(fee)});setCourseName("");toast.success("Course added");}}>
          <Input aria-label="Course name" placeholder="New course name" value={courseName} onChange={e=>setCourseName(e.target.value)} required />
          <Input aria-label="Duration in weeks" type="number" min="1" value={duration} onChange={e=>setDuration(e.target.value)} />
          <Input aria-label="Course fee" type="number" min="0" value={fee} onChange={e=>setFee(e.target.value)} />
          <Button type="submit" size="sm"><Plus className="size-4"/> Add</Button>
        </form>
        <TableCard><Table><TableHeader><TableRow><TableHead>Course</TableHead><TableHead>Duration</TableHead><TableHead>Fee</TableHead><TableHead>Status</TableHead></TableRow></TableHeader><TableBody>
          {courses.map(c=><TableRow key={c.id}><TableCell className="font-medium">{c.name}</TableCell><TableCell>{c.durationWeeks} weeks</TableCell><TableCell>{money(c.fee)}</TableCell><TableCell><div className="flex items-center gap-2"><Switch checked={c.active} onCheckedChange={v=>setCourseActive(c.id,v)} aria-label={`Set ${c.name} active`}/><span className="text-xs text-muted-foreground">{c.active?"Active":"Paused"}</span><Button type="button" size="icon" variant="ghost" className="size-8" aria-label={`Edit ${c.name}`} onClick={()=>{setEditingCourse(c.id);setEditName(c.name);setEditDuration(String(c.durationWeeks));setEditFee(String(c.fee));}}><Pencil className="size-3.5"/></Button></div></TableCell></TableRow>)}
        </TableBody></Table></TableCard>
      </Panel>
      <Dialog open={editingCourse!==null} onOpenChange={open=>{if(!open)setEditingCourse(null);}}>
        <DialogContent>
          <DialogHeader><DialogTitle>Edit course</DialogTitle><DialogDescription>Update course catalogue details. Existing student records remain unchanged.</DialogDescription></DialogHeader>
          <form className="space-y-3" onSubmit={e=>{e.preventDefault();if(!editingCourse)return;const weeks=Number(editDuration),amount=Number(editFee);if(!editName.trim()||!Number.isInteger(weeks)||weeks<1||!Number.isFinite(amount)||amount<0){toast.error("Enter valid course details");return;}updateCourse(editingCourse,{name:editName.trim(),durationWeeks:weeks,fee:amount});setEditingCourse(null);toast.success("Course updated");}}>
            <div><Label>Course name</Label><Input className="mt-1" value={editName} onChange={e=>setEditName(e.target.value)} required/></div>
            <div className="grid grid-cols-2 gap-3"><div><Label>Duration (weeks)</Label><Input className="mt-1" type="number" min="1" value={editDuration} onChange={e=>setEditDuration(e.target.value)}/></div><div><Label>Course fee (₹)</Label><Input className="mt-1" type="number" min="0" value={editFee} onChange={e=>setEditFee(e.target.value)}/></div></div>
            <DialogFooter><Button type="button" variant="outline" onClick={()=>setEditingCourse(null)}>Cancel</Button><Button type="submit">Save changes</Button></DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
      <Panel title="Batch management" description={`${visibleBatches.length} batches in ${branchName(scope)}`}>
        <form className="mb-4 grid gap-2 sm:grid-cols-2" onSubmit={e=>{
          e.preventDefault();
          const safeBranch=branchId==="all"?"kolkata":branchId;
          const capacity=Number(batchCapacity);
          if(!batchName.trim()||!courses.some(c=>c.id===courseId&&c.active)){toast.error("Choose an active course and enter a batch name");return;}
          if(!Number.isInteger(capacity)||capacity<1||capacity>100){toast.error("Capacity must be between 1 and 100");return;}
          if(!trainers.some(t=>t.id===trainerId&&t.branchId===safeBranch)){toast.error("Choose a trainer assigned to this branch");return;}
          addBatch({name:batchName.trim(),courseId,branchId:safeBranch,trainerId,timing:batchTiming,capacity});
          setBatchName("");toast.success("Batch created");
        }}>
          <Input placeholder="Batch name" aria-label="Batch name" value={batchName} onChange={e=>setBatchName(e.target.value)} required />
          <Select value={courseId} onValueChange={setCourseId}><SelectTrigger><SelectValue placeholder="Course"/></SelectTrigger><SelectContent>{courses.filter(c=>c.active).map(c=><SelectItem key={c.id} value={c.id}>{c.name}</SelectItem>)}</SelectContent></Select>
          <Select value={branchId} onValueChange={v=>{const picked=branches.find(b=>b.id===v)?.id??"kolkata";setBranchId(picked);setTrainerId(trainers.find(t=>t.branchId===picked)?.id??"");}}><SelectTrigger><SelectValue placeholder="Branch"/></SelectTrigger><SelectContent>{branches.map(b=><SelectItem key={b.id} value={b.id}>{b.name}</SelectItem>)}</SelectContent></Select>
          <Select value={trainerId} onValueChange={setTrainerId}><SelectTrigger><SelectValue placeholder="Trainer"/></SelectTrigger><SelectContent>{trainers.filter(t=>t.branchId===branchId).map(t=><SelectItem key={t.id} value={t.id}>{t.name}</SelectItem>)}</SelectContent></Select>
          <Input aria-label="Batch schedule" value={batchTiming} onChange={e=>setBatchTiming(e.target.value)} placeholder="e.g. Mon–Fri · 19:00–20:30"/>
          <Input aria-label="Batch capacity" type="number" min="1" max="100" value={batchCapacity} onChange={e=>setBatchCapacity(e.target.value)} placeholder="Capacity"/>
          <Button type="submit" className="sm:col-span-2"><Plus className="size-4"/> Create batch</Button>
        </form>
        <TableCard><Table><TableHeader><TableRow><TableHead>Batch</TableHead><TableHead>Branch</TableHead><TableHead>Schedule</TableHead><TableHead>Trainer</TableHead><TableHead>Enrolled / Capacity</TableHead></TableRow></TableHeader><TableBody>
          {visibleBatches.map(b=><TableRow key={b.id}><TableCell><p className="font-medium">{b.name}</p><p className="font-mono text-xs text-muted-foreground">{b.id}</p></TableCell><TableCell>{branchName(b.branchId)}</TableCell><TableCell className="min-w-40 text-xs text-muted-foreground">{b.timing}</TableCell><TableCell><Select value={b.trainerId} onValueChange={v=>setBatchTrainer(b.id,v)}><SelectTrigger className="h-8 min-w-32"><SelectValue/></SelectTrigger><SelectContent>{trainers.filter(t=>t.branchId===b.branchId).map(t=><SelectItem key={t.id} value={t.id}>{t.name}</SelectItem>)}</SelectContent></Select></TableCell><TableCell><span className="tabular-nums">{enrolments.filter(e=>e.batchId===b.id).length}/{b.capacity}</span><div className="mt-1 h-1.5 w-20 overflow-hidden rounded-full bg-secondary"><div className="h-full rounded-full bg-primary" style={{width:Math.min(100,enrolments.filter(e=>e.batchId===b.id).length/b.capacity*100)+"%"}}/></div></TableCell></TableRow>)}
        </TableBody></Table></TableCard>
      </Panel>
    </div>
    <Panel title="Student enrolments" description="Enrol students, move them between batches or withdraw an enrolment.">
      <form className="mb-4 grid gap-2 sm:grid-cols-[1fr_1fr_auto]" onSubmit={e=>{
        e.preventDefault();
        const student=eligibleStudents.find(s=>s.id===enrolStudentId);
        const batch=visibleBatches.find(b=>b.id===enrolBatchId);
        if(!student||!batch)return;
        if(student.branchId!==batch.branchId){toast.error("A student and batch must belong to the same branch");return;}
        const count=enrolments.filter(x=>x.batchId===batch.id).length;
        if(!canEnrol(count,batch.capacity)){toast.error("This batch has reached capacity");return;}
        setEnrolment(student.id,batch.id);
        setEnrolStudentId("");setEnrolBatchId("");
        toast.success(student.name+" enrolled in "+batch.id);
      }}>
        <Select value={enrolStudentId} onValueChange={setEnrolStudentId}>
          <SelectTrigger><SelectValue placeholder="Select an unassigned student"/></SelectTrigger>
          <SelectContent>{eligibleStudents.map(s=><SelectItem key={s.id} value={s.id}>{s.name} · {s.id}</SelectItem>)}</SelectContent>
        </Select>
        <Select value={enrolBatchId} onValueChange={setEnrolBatchId}>
          <SelectTrigger><SelectValue placeholder="Select destination batch"/></SelectTrigger>
          <SelectContent>{visibleBatches.filter(b=>enrolments.filter(x=>x.batchId===b.id).length<b.capacity).map(b=><SelectItem key={b.id} value={b.id}>{b.id} · {b.capacity-enrolments.filter(x=>x.batchId===b.id).length} seats left</SelectItem>)}</SelectContent>
        </Select>
        <Button type="submit" disabled={!enrolStudentId||!enrolBatchId}>Enrol student</Button>
      </form>
      <TableCard><Table><TableHeader><TableRow><TableHead>Student</TableHead><TableHead>Current batch</TableHead><TableHead>Change enrolment</TableHead></TableRow></TableHeader><TableBody>
        {visibleEnrolments.map(({student,batchId})=><TableRow key={student.id}><TableCell><p className="font-medium">{student.name}</p><p className="text-xs text-muted-foreground">{student.id}</p></TableCell><TableCell>{batchId}</TableCell><TableCell><Select value={batchId} onValueChange={v=>{
          if(v==="withdrawn"){setEnrolment(student.id,null);return;}
          const target=visibleBatches.find(b=>b.id===v);
          if(!target)return;
          if(target.branchId!==student.branchId){toast.error("Students can only be assigned within their branch");return;}
          const occupied=enrolments.filter(x=>x.batchId===v&&x.student.id!==student.id).length;
          if(!canEnrol(occupied,target.capacity)){toast.error("This batch has reached capacity");return;}
          setEnrolment(student.id,v);
        }}><SelectTrigger className="h-8 w-48"><SelectValue/></SelectTrigger><SelectContent>{visibleBatches.filter(b=>b.branchId===student.branchId&&(b.id===batchId||enrolments.filter(x=>x.batchId===b.id&&x.student.id!==student.id).length<b.capacity)).map(b=><SelectItem key={b.id} value={b.id}>{b.id}</SelectItem>)}<SelectItem value="withdrawn">Withdraw student</SelectItem></SelectContent></Select></TableCell></TableRow>)}
      </TableBody></Table></TableCard>
    </Panel>
  </>;
}

function LabsPage() {
  const {labs,labsStopped,setLabLimit,setLabsStopped}=useAdmin(); const [confirm,setConfirm]=useState(false);
  const running=labs.reduce((n,l)=>n+l.sessions,0);
  return <>
    <AdminHeader title="Labs admin" subtitle="Control lab templates, concurrent capacity and automated health checks."><Pill tone={labsStopped?"danger":"primary"}>{labsStopped?"Emergency stop active":"All systems operational"}</Pill></AdminHeader>
    <div className="grid gap-4 md:grid-cols-3">
      <Panel title="Nightly test" description="Last automated template validation"><p className="font-display text-3xl font-semibold">9 <span className="text-base font-normal text-muted-foreground">Passed</span></p><p className="mt-1 text-sm text-destructive">1 Failed · review required</p></Panel>
      <Panel title="Concurrent sessions" description="Across all branches"><p className="font-display text-3xl font-semibold tabular-nums">{running} <span className="text-base text-muted-foreground">/ 50</span></p><div className="mt-3 h-2 overflow-hidden rounded-full bg-secondary"><div className="h-full rounded-full bg-primary" style={{width:`${Math.min(100,running/50*100)}%`}}/></div><p className="mt-2 text-xs text-muted-foreground">{Math.round(running/50*100)}% of global capacity in use</p></Panel>
      <Panel title="Emergency controls" description="Stops all running lab sessions immediately"><Button variant="destructive" className="w-full" onClick={()=>setConfirm(true)} disabled={labsStopped}><AlertTriangle className="size-4"/> Emergency shutdown</Button><p className="mt-2 text-xs text-muted-foreground">This action is logged and cannot be undone in this demo.</p>{labsStopped?<Button variant="outline" className="mt-2 w-full" onClick={()=>{setLabsStopped(false,running);toast.success("Labs resumed");}}>Resume labs</Button>:null}</Panel>
    </div>
    <Panel title="Lab templates" description="Container image, nightly test result and per-template concurrency limit">
      <TableCard><Table><TableHeader><TableRow><TableHead>Template</TableHead><TableHead>Image</TableHead><TableHead>Nightly test</TableHead><TableHead>Sessions</TableHead><TableHead>Per-lab limit</TableHead></TableRow></TableHeader><TableBody>
        {labs.map(t=><TableRow key={t.lab.id}><TableCell><p className="font-medium">{t.lab.name}</p><p className="text-xs text-muted-foreground">{t.lab.difficulty} · {t.lab.category}</p></TableCell><TableCell className="font-mono text-xs">{t.image}</TableCell><TableCell><Pill tone={t.nightly==="Passed"?"primary":"danger"}>{t.nightly}</Pill>{t.nightly==="Failed"?<p className="mt-1 max-w-48 text-xs text-muted-foreground">{t.nightlyNote}</p>:null}</TableCell><TableCell>{t.sessions}</TableCell><TableCell><Input aria-label={`Limit for ${t.lab.name}`} className="h-8 w-20" type="number" min="0" max="50" value={t.limit} onChange={e=>setLabLimit(t.lab.id,Math.max(0,Number(e.target.value)||0))}/></TableCell></TableRow>)}
      </TableBody></Table></TableCard>
    </Panel>
    <AlertDialog open={confirm} onOpenChange={setConfirm}><AlertDialogContent><AlertDialogHeader><AlertDialogTitle>Shut down all lab sessions?</AlertDialogTitle><AlertDialogDescription>This will terminate {running} active sessions across both branches. Students will lose unsaved lab progress. The action will be recorded in the audit log.</AlertDialogDescription></AlertDialogHeader><AlertDialogFooter><AlertDialogCancel>Cancel</AlertDialogCancel><AlertDialogAction className="bg-destructive text-destructive-foreground hover:bg-destructive/90" onClick={()=>{setLabsStopped(true,running);setConfirm(false);toast.error("Emergency shutdown executed");}}>Confirm shutdown</AlertDialogAction></AlertDialogFooter></AlertDialogContent></AlertDialog>
  </>;
}

function ReportsPage() {
  const {scope}=useAdmin(); const [reportId,setReportId]=useState<ReportId>("attendance"); const [from,setFrom]=useState("2026-11-01"); const [to,setTo]=useState("2026-12-24");
  const report=reports.find(r=>r.id===reportId)!;
  const rows=useMemo(()=>dateRange(report.rows.filter(r=>scope==="all"||r.branchId===scope),from,to),[report,scope,from,to]);
  const exportRows=rows.map(r=>[r.date,...r.cells]);
  return <>
    <AdminHeader title="Reports" subtitle="Explore operational performance and export branch-filtered reports to Excel."/>
    <Panel title="Report builder" description="Choose a report and reporting period.">
      <div className="grid gap-3 sm:grid-cols-3">
        <div><Label>Report type</Label><Select value={reportId} onValueChange={v=>{if(isReportId(v))setReportId(v)}}><SelectTrigger className="mt-1"><SelectValue/></SelectTrigger><SelectContent>{reports.map(r=><SelectItem key={r.id} value={r.id}>{r.title}</SelectItem>)}</SelectContent></Select></div>
        <div><Label htmlFor="report-from">From</Label><Input id="report-from" type="date" className="mt-1" value={from} onChange={e=>setFrom(e.target.value)}/></div>
        <div><Label htmlFor="report-to">To</Label><Input id="report-to" type="date" className="mt-1" value={to} onChange={e=>setTo(e.target.value)}/></div>
      </div>
      <div className="mt-4 flex flex-wrap items-center justify-between gap-2"><p className="text-sm text-muted-foreground">{rows.length} records · {branchName(scope)} · {report.description}</p><Button onClick={()=>void downloadExcel(`cryptus-${report.id}-report.xlsx`,report.title,["Date",...report.columns.map(c=>c.label)],exportRows).then(()=>toast.success("Excel export downloaded")).catch(()=>toast.error("Export failed"))}><FileSpreadsheet className="size-4"/> Export Excel</Button></div>
    </Panel>
    <TableCard><Table><TableHeader><TableRow><TableHead>Date</TableHead>{report.columns.map(c=><TableHead key={c.label}>{c.label}</TableHead>)}</TableRow></TableHeader><TableBody>{rows.length===0?<EmptyRow columns={report.columns.length+1}>No records in this date range.</EmptyRow>:rows.map((r,i)=><TableRow key={`${r.date}-${i}`}><TableCell className="whitespace-nowrap text-muted-foreground">{r.date}</TableCell>{r.cells.map((v,j)=><TableCell key={j}>{formatCell(v,report.columns[j]?.format)}</TableCell>)}</TableRow>)}</TableBody></Table></TableCard>
  </>;
}

function AuditPage() {
  const {audit,covers}=useAdmin(); const rows=audit.filter(a=>covers(a.branchId));
  return <>
    <AdminHeader title="Audit log" subtitle="A read-only record of sensitive actions across the institute."/>
    <div className="mb-4 flex items-center gap-3 rounded-xl border border-primary/25 bg-primary/5 p-3"><LockKeyhole className="size-5 text-primary"/><div><p className="text-sm font-semibold">Read-only in this portal · demo audit data</p><p className="text-xs text-muted-foreground">Sensitive admin changes in this browser demo are appended automatically. Production tamper-proofing requires server-side append-only storage and restricted access.</p></div></div>
    <TableCard><Table><TableHeader><TableRow><TableHead>Event</TableHead><TableHead>Performed by</TableHead><TableHead>Details</TableHead><TableHead>Branch</TableHead><TableHead>Time</TableHead><TableHead><LockKeyhole className="size-4"/></TableHead></TableRow></TableHeader><TableBody>{rows.map(row=><TableRow key={row.id}><TableCell><Pill tone={row.action==="Fee waived"?"danger":row.action==="Role changed"?"primary":"muted"}>{row.action}</Pill></TableCell><TableCell className="font-medium">{row.user}</TableCell><TableCell className="min-w-64">{row.detail}</TableCell><TableCell>{branchName(row.branchId)}</TableCell><TableCell className="whitespace-nowrap text-xs text-muted-foreground">{row.time}</TableCell><TableCell><LockKeyhole className="size-4 text-primary" aria-label="Locked"/></TableCell></TableRow>)}</TableBody></Table></TableCard>
  </>;
}

function DataRequestsPage() {
  const {requests,advanceRequest,completeRequest,covers,scope}=useAdmin(); const rows=requests.filter(r=>covers(r.student.branchId));
  const [tab,setTab]=useState<"requests"|"consent">("requests");
  return <>
    <AdminHeader title="Data requests" subtitle="Handle student privacy requests and review consent history."/>
    <div className="mb-4 rounded-lg border border-amber-500/30 bg-amber-500/5 p-3 text-xs text-muted-foreground">Demo mode: exports and deletions update sample request statuses only. No real student records are downloaded or erased.</div>
    <div className="mb-4 flex gap-2"><Button variant={tab==="requests"?"default":"outline"} onClick={()=>setTab("requests")}>Student requests ({rows.length})</Button><Button variant={tab==="consent"?"default":"outline"} onClick={()=>setTab("consent")}>Consent records</Button></div>
    {tab==="requests"?<TableCard><Table><TableHeader><TableRow><TableHead>Student</TableHead><TableHead>Request</TableHead><TableHead>Requested</TableHead><TableHead>Due by</TableHead><TableHead>Status</TableHead><TableHead>Action</TableHead></TableRow></TableHeader><TableBody>{rows.map(r=><TableRow key={r.id}><TableCell><p className="font-medium">{r.student.name}</p><p className="text-xs text-muted-foreground">{r.student.id}</p></TableCell><TableCell>{r.type}</TableCell><TableCell>{r.requested}</TableCell><TableCell>{r.due}</TableCell><TableCell><Pill tone={r.status==="Completed"?"primary":r.status==="Pending"?"danger":"muted"}>{r.status}</Pill></TableCell><TableCell><div className="flex flex-wrap gap-1">{r.status!=="Completed"?<Button size="sm" variant="outline" onClick={()=>{advanceRequest(r.id);toast.success("Request moved forward");}}>Advance</Button>:null}{r.status==="In progress"?<Button size="sm" onClick={()=>{completeRequest(r.id,r.type==="Download my data"?"data exported":"deletion simulated");toast.success(r.type==="Download my data"?"Demo data export marked complete":"Demo deletion marked complete");}}>{r.type==="Download my data"?"Mark exported":"Confirm deletion"}</Button>:null}</div></TableCell></TableRow>)}</TableBody></Table></TableCard>:<ConsentTable scope={scope}/>}
  </>;
}
function ConsentTable({scope}:{scope:BranchScope}) {
  const [filter,setFilter]=useState("all");
  const visible=consentRecords.filter(r=>(scope==="all"||r.student.branchId===scope)&&(filter==="all"||r.state===filter));
  return <Panel title="Consent records" description="Recorded permissions and withdrawals from student onboarding."><div className="mb-3 flex justify-end"><Select value={filter} onValueChange={setFilter}><SelectTrigger className="w-40"><SelectValue/></SelectTrigger><SelectContent><SelectItem value="all">All consent</SelectItem><SelectItem value="Given">Given</SelectItem><SelectItem value="Withdrawn">Withdrawn</SelectItem></SelectContent></Select></div><TableCard><Table><TableHeader><TableRow><TableHead>Student</TableHead><TableHead>Purpose</TableHead><TableHead>Consent</TableHead><TableHead>Date</TableHead><TableHead>Source</TableHead></TableRow></TableHeader><TableBody>{visible.map(r=><TableRow key={r.id}><TableCell>{r.student.name}</TableCell><TableCell>{r.purpose}</TableCell><TableCell><Pill tone={r.state==="Given"?"primary":"danger"}>{r.state}</Pill></TableCell><TableCell>{r.date}</TableCell><TableCell>{r.source}</TableCell></TableRow>)}</TableBody></Table></TableCard></Panel>;
}

function SettingsPage() {
  const {branchDetails,templates,retentionDays,autoDelete,saveBranch,saveTemplate,setRetention}=useAdmin();
  const [selected,setSelected]=useState(branchDetails[0]?.id??"kolkata");
  const branch=branchDetails.find(b=>b.id===selected)!;
  return <>
    <AdminHeader title="Settings" subtitle="Institute-wide configuration for branches, notifications and recording retention."/>
    <div className="grid gap-4 xl:grid-cols-2">
      <Panel title="Branch details" description="Contact and statutory details for each campus.">
        <Select value={selected} onValueChange={setSelected}><SelectTrigger><SelectValue/></SelectTrigger><SelectContent>{branchDetails.map(b=><SelectItem key={b.id} value={b.id}>{b.name}</SelectItem>)}</SelectContent></Select>
        <form key={branch.id} className="mt-4 space-y-3" onSubmit={e=>{e.preventDefault();const fd=new FormData(e.currentTarget);saveBranch({...branch,name:String(fd.get("name")),address:String(fd.get("address")),phone:String(fd.get("phone")),email:String(fd.get("email")),gstin:String(fd.get("gstin"))});toast.success("Branch settings saved");}}>
          {(["name","address","phone","email","gstin"] as const).map(k=><div key={k}><Label className="capitalize">{k}</Label><Input name={k} defaultValue={branch[k]} className="mt-1"/></div>)}<Button type="submit">Save branch</Button>
        </form>
      </Panel>
      <Panel title="Recording retention" description="Set how long class recordings are retained before scheduled deletion.">
        <Label>Retention period</Label><Select value={String(retentionDays)} onValueChange={v=>setRetention(Number(v),autoDelete)}><SelectTrigger className="mt-1"><SelectValue/></SelectTrigger><SelectContent>{retentionOptions.map(d=><SelectItem key={d} value={String(d)}>{d} days</SelectItem>)}</SelectContent></Select>
        <div className="mt-4 flex items-center justify-between rounded-xl border p-3"><div><p className="text-sm font-medium">Automatic deletion</p><p className="text-xs text-muted-foreground">Delete recordings when the retention period expires.</p></div><Switch checked={autoDelete} onCheckedChange={v=>setRetention(retentionDays,v)}/></div>
        <p className="mt-3 text-xs text-muted-foreground">Current policy: {autoDelete?"Automatic deletion enabled":"Manual review required"} after {retentionDays} days.</p>
      </Panel>
    </div>
    <Panel title="Notification templates" description="Edit reusable messages sent to students and staff."><div className="space-y-4">{templates.map(t=><TemplateEditor key={t.id} template={t} onSave={(enabled,text)=>{saveTemplate(t.id,enabled,text);toast.success(`${t.name} saved`);}}/>)}</div></Panel>
  </>;
}
function TemplateEditor({template,onSave}:{template:{id:string;name:string;channel:string;enabled:boolean;text:string};onSave:(enabled:boolean,text:string)=>void}) {
  const [enabled,setEnabled]=useState(template.enabled); const [text,setText]=useState(template.text);
  return <form className="grid gap-3 rounded-xl border p-3 md:grid-cols-[180px_1fr_auto]" onSubmit={e=>{e.preventDefault();onSave(enabled,text);}}>
    <div><p className="font-medium">{template.name}</p><p className="text-xs text-muted-foreground">{template.channel}</p><div className="mt-2 flex items-center gap-2"><Switch checked={enabled} onCheckedChange={setEnabled}/><span className="text-xs">{enabled?"Enabled":"Disabled"}</span></div></div>
    <div className="space-y-2"><textarea value={text} onChange={e=>setText(e.target.value)} rows={3} className="w-full resize-y rounded-lg border bg-background p-3 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"/><p className="text-xs text-muted-foreground">Preview: {fillTemplate(text)}</p></div>
    <Button type="submit" size="sm" className="self-start">Save</Button>
  </form>;
}
