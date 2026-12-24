import { useMemo, useState } from "react";
import { toast } from "sonner";
import { AdminHeader, EmptyRow, TableCard } from "@/components/admin/bits";
import { Panel, Pill, StatCard, StatGrid } from "@/components/dashboard/parts";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { branches, batches, courses, leads as sampleLeads, students, trainers, type LeadStatus } from "@/data/mock";
import { branchName, type BranchScope, inScope } from "@/data/admin";
import { feeRows, coursework, allLessons } from "@/data/student";
import { formatINR } from "@/lib/format";

const money=(n:number)=>formatINR(n);
const courseName=(id:string)=>courses.find(c=>c.id===id)?.name??id;
const batchName=(id:string)=>batches.find(b=>b.id===id)?.name??id;
const statuses:LeadStatus[]=["New","Contacted","Demo Booked","Admitted","Lost"];

export function AdminOperationsPage({section,scope}:{section:string;scope:BranchScope}) {
  switch(section) {
    case "leads": return <LeadsPage scope={scope}/>;
    case "follow-ups": return <FollowupsPage scope={scope}/>;
    case "admissions": return <AdmissionsPage scope={scope}/>;
    case "students": return <StudentsPage scope={scope}/>;
    case "fee-collection": return <FeePage scope={scope}/>;
    case "attendance": return <AttendancePage scope={scope}/>;
    case "academic-ops": return <AcademicPage scope={scope}/>;
    default: return null;
  }
}

function LeadsPage({scope}:{scope:BranchScope}) {
  const [rows,setRows]=useState(sampleLeads);
  const [query,setQuery]=useState("");
  const [stage,setStage]=useState("all");
  const [branch,setBranch]=useState("all");
  const visible=rows.filter(r=>inScope(scope,r.branchId)&&(branch==="all"||r.branchId===branch)&&(stage==="all"||r.status===stage)&&(!query||[r.name,r.phone,r.id].some(v=>v.toLowerCase().includes(query.toLowerCase()))));
  const move=(id:string,status:LeadStatus)=>{setRows(prev=>prev.map(r=>r.id===id?{...r,status,followUp:status==="Admitted"||status==="Lost"?null:r.followUp}:r));toast.success("Lead stage updated");};
  return <>
    <AdminHeader title="Lead management" subtitle="Institute-wide enquiry pipeline, counsellor ownership and conversion stages."/>
    <StatGrid><StatCard label="Total leads" value={String(visible.length)} hint="Filtered lead records"/><StatCard label="New" value={String(visible.filter(r=>r.status==="New").length)} hint="Awaiting first contact"/><StatCard label="Demos booked" value={String(visible.filter(r=>r.status==="Demo Booked").length)} hint="Ready for counselling"/><StatCard label="Admitted" value={String(visible.filter(r=>r.status==="Admitted").length)} hint="Converted enquiries"/></StatGrid>
    <Panel title="Enquiry pipeline" description="Search, filter and update lead status. Changes are demo-session only.">
      <div className="mb-4 grid gap-2 sm:grid-cols-[1fr_180px_180px]"><Input placeholder="Search name, phone or lead ID" value={query} onChange={e=>setQuery(e.target.value)}/><Select value={stage} onValueChange={setStage}><SelectTrigger><SelectValue/></SelectTrigger><SelectContent><SelectItem value="all">All stages</SelectItem>{statuses.map(s=><SelectItem key={s} value={s}>{s}</SelectItem>)}</SelectContent></Select><Select value={branch} onValueChange={setBranch}><SelectTrigger><SelectValue/></SelectTrigger><SelectContent><SelectItem value="all">All branches</SelectItem>{branches.map(b=><SelectItem key={b.id} value={b.id}>{b.name}</SelectItem>)}</SelectContent></Select></div>
      <TableCard><Table><TableHeader><TableRow><TableHead>Lead</TableHead><TableHead>Course</TableHead><TableHead>Source</TableHead><TableHead>Branch</TableHead><TableHead>Counsellor</TableHead><TableHead>Enquiry date</TableHead><TableHead>Stage</TableHead><TableHead>Update</TableHead></TableRow></TableHeader><TableBody>{visible.map(r=><TableRow key={r.id}><TableCell><p className="font-medium">{r.name}</p><p className="text-xs text-muted-foreground">{r.id} · {r.phone}</p></TableCell><TableCell>{courseName(r.courseId)}</TableCell><TableCell>{r.source}</TableCell><TableCell>{branchName(r.branchId)}</TableCell><TableCell>{r.counsellor}</TableCell><TableCell>{r.date}</TableCell><TableCell><Pill tone={r.status==="Admitted"?"primary":r.status==="Lost"?"danger":"muted"}>{r.status}</Pill></TableCell><TableCell><Select value={r.status} onValueChange={v=>move(r.id,v as LeadStatus)}><SelectTrigger className="h-8 w-36"><SelectValue/></SelectTrigger><SelectContent>{statuses.map(s=><SelectItem key={s} value={s}>{s}</SelectItem>)}</SelectContent></Select></TableCell></TableRow>)}{visible.length===0?<EmptyRow columns={8}>No leads match these filters.</EmptyRow>:null}</TableBody></Table></TableCard>
    </Panel>
  </>;
}

function FollowupsPage({scope}:{scope:BranchScope}) {
  const [dates,setDates]=useState<Record<string,string>>({});
  const [done,setDone]=useState<string[]>([]);
  const rows=sampleLeads.filter(r=>inScope(scope,r.branchId)&&r.status!=="Admitted"&&r.status!=="Lost");
  return <>
    <AdminHeader title="Follow-ups" subtitle="Due calls, demo reminders and counsellor next actions."/>
    <StatGrid><StatCard label="Open follow-ups" value={String(rows.length-done.length)} hint="Across selected branches"/><StatCard label="Due today" value={String(rows.filter(r=>r.followUp==="2026-12-24"&&!done.includes(r.id)).length)} hint="Prioritise these calls"/><StatCard label="Overdue" value={String(rows.filter(r=>(r.followUp??"")<"2026-12-24"&&!done.includes(r.id)).length)} hint="Past planned date"/></StatGrid>
    <Panel title="Follow-up queue" description="Reschedule a call or mark the sample task complete.">
      <TableCard><Table><TableHeader><TableRow><TableHead>Lead</TableHead><TableHead>Phone</TableHead><TableHead>Course</TableHead><TableHead>Owner</TableHead><TableHead>Next follow-up</TableHead><TableHead>Reschedule</TableHead><TableHead>Action</TableHead></TableRow></TableHeader><TableBody>{rows.map(r=><TableRow key={r.id}><TableCell><p className="font-medium">{r.name}</p><p className="text-xs text-muted-foreground">{r.id}</p></TableCell><TableCell>{r.phone}</TableCell><TableCell>{courseName(r.courseId)}</TableCell><TableCell>{r.counsellor}</TableCell><TableCell>{r.followUp??"Not scheduled"}</TableCell><TableCell><Input aria-label={"Reschedule "+r.name} type="date" className="w-36" value={dates[r.id]??r.followUp??""} onChange={e=>setDates(p=>({...p,[r.id]:e.target.value}))}/></TableCell><TableCell><Button size="sm" variant={done.includes(r.id)?"outline":"default"} disabled={done.includes(r.id)} onClick={()=>{setDone(p=>[...p,r.id]);toast.success("Follow-up completed in demo");}}>Complete</Button></TableCell></TableRow>)}</TableBody></Table></TableCard>
    </Panel>
  </>;
}

function AdmissionsPage({scope}:{scope:BranchScope}) {
  const [approved,setApproved]=useState<string[]>([]);
  const rows=sampleLeads.filter(r=>inScope(scope,r.branchId)&&(r.status==="Demo Booked"||r.status==="Admitted"));
  return <>
    <AdminHeader title="Admissions" subtitle="Review demo-ready candidates, admission records and intake status."/>
    <StatGrid><StatCard label="Admission pipeline" value={String(rows.length)} hint="Demo booked + admitted"/><StatCard label="Ready to admit" value={String(rows.filter(r=>r.status==="Demo Booked").length)} hint="Awaiting admission form"/><StatCard label="Completed" value={String(rows.filter(r=>r.status==="Admitted").length+approved.length)} hint="Includes demo approvals"/></StatGrid>
    <Panel title="Admission desk" description="Convert demo-booked enquiries into sample admission records.">
      <TableCard><Table><TableHeader><TableRow><TableHead>Candidate</TableHead><TableHead>Course</TableHead><TableHead>Branch</TableHead><TableHead>Counsellor</TableHead><TableHead>Stage</TableHead><TableHead>Admission checklist</TableHead><TableHead>Action</TableHead></TableRow></TableHeader><TableBody>{rows.map(r=><TableRow key={r.id}><TableCell><p className="font-medium">{r.name}</p><p className="text-xs text-muted-foreground">{r.phone}</p></TableCell><TableCell>{courseName(r.courseId)}</TableCell><TableCell>{branchName(r.branchId)}</TableCell><TableCell>{r.counsellor}</TableCell><TableCell><Pill tone={r.status==="Admitted"?"primary":"muted"}>{r.status}</Pill></TableCell><TableCell><p className="text-xs text-muted-foreground">Identity · course · batch · fee plan</p></TableCell><TableCell><Button size="sm" disabled={r.status==="Admitted"||approved.includes(r.id)} onClick={()=>{setApproved(p=>[...p,r.id]);toast.success("Admission approved in demo");}}>Approve admission</Button></TableCell></TableRow>)}</TableBody></Table></TableCard>
    </Panel>
  </>;
}

function StudentsPage({scope}:{scope:BranchScope}) {
  const [query,setQuery]=useState(""); const [batch,setBatch]=useState("all");
  const rows=students.filter(s=>inScope(scope,s.branchId)&&(batch==="all"||s.batchId===batch)&&(!query||[s.name,s.id,s.phone].some(v=>v.toLowerCase().includes(query.toLowerCase()))));
  return <>
    <AdminHeader title="Student directory" subtitle="Search student profiles, branch, batch, attendance and fee standing."/>
    <StatGrid><StatCard label="Students" value={String(rows.length)} hint="Current filter"/><StatCard label="Attendance below 75%" value={String(rows.filter(s=>s.attendance<75).length)} hint="At-risk learners"/><StatCard label="Fee overdue" value={String(rows.filter(s=>s.overdue).length)} hint="Requires follow-up"/></StatGrid>
    <Panel title="Student records" description="Sample student register across both campuses.">
      <div className="mb-3 grid gap-2 sm:grid-cols-[1fr_220px]"><Input placeholder="Search student name, ID or phone" value={query} onChange={e=>setQuery(e.target.value)}/><Select value={batch} onValueChange={setBatch}><SelectTrigger><SelectValue/></SelectTrigger><SelectContent><SelectItem value="all">All batches</SelectItem>{batches.filter(b=>inScope(scope,b.branchId)).map(b=><SelectItem key={b.id} value={b.id}>{b.id}</SelectItem>)}</SelectContent></Select></div>
      <TableCard><Table><TableHeader><TableRow><TableHead>Student</TableHead><TableHead>Branch</TableHead><TableHead>Batch / Course</TableHead><TableHead>Phone</TableHead><TableHead>Attendance</TableHead><TableHead>Labs done</TableHead><TableHead>Fees</TableHead></TableRow></TableHeader><TableBody>{rows.map(s=><TableRow key={s.id}><TableCell><p className="font-medium">{s.name}</p><p className="text-xs text-muted-foreground">{s.id}</p></TableCell><TableCell>{branchName(s.branchId)}</TableCell><TableCell><p>{batchName(s.batchId)}</p><p className="text-xs text-muted-foreground">{courseName(s.courseId)}</p></TableCell><TableCell>{s.phone}</TableCell><TableCell><Pill tone={s.attendance<75?"danger":"primary"}>{s.attendance}%</Pill></TableCell><TableCell>{s.labsCompleted}/10</TableCell><TableCell><Pill tone={s.overdue?"danger":"muted"}>{s.overdue?"Overdue":s.instalmentsPaid+" paid"}</Pill></TableCell></TableRow>)}{rows.length===0?<EmptyRow columns={7}>No students found.</EmptyRow>:null}</TableBody></Table></TableCard>
    </Panel>
  </>;
}

function FeePage({scope}:{scope:BranchScope}) {
  const [paid,setPaid]=useState<string[]>([]);
  const [query,setQuery]=useState("");
  const rows=students.filter(s=>inScope(scope,s.branchId)&&(!query||s.name.toLowerCase().includes(query.toLowerCase())||s.id.toLowerCase().includes(query.toLowerCase()))).map(s=>({s,fees:feeRows(s,paid.includes(s.id)?1:0)}));
  const outstanding=rows.reduce((n,r)=>n+r.fees.filter(x=>x.status!=="Paid").reduce((a,x)=>a+x.amount,0),0);
  const overdue=rows.reduce((n,r)=>n+r.fees.filter(x=>x.status==="Overdue").reduce((a,x)=>a+x.amount,0),0);
  return <>
    <AdminHeader title="Fee collection" subtitle="Student-wise instalment ledger, overdue follow-up and payment entry."/>
    <StatGrid><StatCard label="Outstanding" value={money(outstanding)} hint="Across selected branches"/><StatCard label="Overdue" value={money(overdue)} hint="Past due instalments"/><StatCard label="Students with dues" value={String(rows.filter(r=>r.fees.some(x=>x.status!=="Paid")).length)} hint="Collection follow-up"/></StatGrid>
    <Panel title="Fee ledger" description="Record a sample payment against a student's next payable instalment.">
      <Input className="mb-3 max-w-sm" placeholder="Search student" value={query} onChange={e=>setQuery(e.target.value)}/>
      <TableCard><Table><TableHeader><TableRow><TableHead>Student</TableHead><TableHead>Branch</TableHead><TableHead>Batch</TableHead><TableHead>Paid instalments</TableHead><TableHead>Next due</TableHead><TableHead>Amount</TableHead><TableHead>Status</TableHead><TableHead>Action</TableHead></TableRow></TableHeader><TableBody>{rows.map(({s,fees})=>{const next=fees.find(x=>x.payable);return <TableRow key={s.id}><TableCell><p className="font-medium">{s.name}</p><p className="text-xs text-muted-foreground">{s.id}</p></TableCell><TableCell>{branchName(s.branchId)}</TableCell><TableCell>{s.batchId}</TableCell><TableCell>{fees.filter(x=>x.status==="Paid").length}/{fees.length}</TableCell><TableCell>{next?.dueDate??"—"}</TableCell><TableCell>{next?money(next.amount):"—"}</TableCell><TableCell><Pill tone={!next?"primary":next.status==="Overdue"?"danger":"muted"}>{!next?"Paid in full":next.status}</Pill></TableCell><TableCell><Button size="sm" disabled={!next||paid.includes(s.id)} onClick={()=>{setPaid(p=>[...p,s.id]);toast.success("Dummy payment recorded");}}>Record payment</Button></TableCell></TableRow>})}</TableBody></Table></TableCard>
    </Panel>
  </>;
}

function AttendancePage({scope}:{scope:BranchScope}) {
  const [batch,setBatch]=useState("all");
  const rows=students.filter(s=>inScope(scope,s.branchId)&&(batch==="all"||s.batchId===batch));
  const avg=rows.length?Math.round(rows.reduce((n,s)=>n+s.attendance,0)/rows.length):0;
  return <>
    <AdminHeader title="Attendance" subtitle="Branch and batch attendance monitoring with learner risk indicators."/>
    <StatGrid><StatCard label="Average attendance" value={avg+"%"} hint="Selected cohort"/><StatCard label="Below 75%" value={String(rows.filter(s=>s.attendance<75).length)} hint="Intervention recommended"/><StatCard label="Above 90%" value={String(rows.filter(s=>s.attendance>=90).length)} hint="Strong attendance"/></StatGrid>
    <Panel title="Attendance register" description="Demo attendance percentages by learner and batch.">
      <div className="mb-3 max-w-xs"><Select value={batch} onValueChange={setBatch}><SelectTrigger><SelectValue/></SelectTrigger><SelectContent><SelectItem value="all">All batches</SelectItem>{batches.filter(b=>inScope(scope,b.branchId)).map(b=><SelectItem key={b.id} value={b.id}>{b.id}</SelectItem>)}</SelectContent></Select></div>
      <TableCard><Table><TableHeader><TableRow><TableHead>Student</TableHead><TableHead>Batch</TableHead><TableHead>Classes held</TableHead><TableHead>Attendance</TableHead><TableHead>Risk</TableHead></TableRow></TableHeader><TableBody>{rows.map(s=><TableRow key={s.id}><TableCell><p className="font-medium">{s.name}</p><p className="text-xs text-muted-foreground">{s.id}</p></TableCell><TableCell>{s.batchId}</TableCell><TableCell>48</TableCell><TableCell><div className="flex items-center gap-2"><div className="h-1.5 w-20 overflow-hidden rounded-full bg-secondary"><div className="h-full bg-primary" style={{width:s.attendance+"%"}}/></div><span className="font-mono text-xs">{s.attendance}%</span></div></TableCell><TableCell><Pill tone={s.attendance<75?"danger":"primary"}>{s.attendance<75?"At risk":"On track"}</Pill></TableCell></TableRow>)}</TableBody></Table></TableCard>
    </Panel>
  </>;
}

function AcademicPage({scope}:{scope:BranchScope}) {
  const scopedBatches=batches.filter(b=>inScope(scope,b.branchId));
  const scopedStudents=students.filter(s=>inScope(scope,s.branchId));
  const lessonCount=courses.reduce((n,c)=>n+allLessons(c.id).length,0);
  return <>
    <AdminHeader title="Academic operations" subtitle="Curriculum delivery, trainer coverage, coursework and learner outcomes."/>
    <StatGrid><StatCard label="Active courses" value={String(courses.length)} hint="Published programmes"/><StatCard label="Batches running" value={String(scopedBatches.length)} hint="Selected branches"/><StatCard label="Trainers" value={String(trainers.filter(t=>inScope(scope,t.branchId)).length)} hint="Teaching team"/><StatCard label="Lessons in catalogue" value={String(lessonCount)} hint="Across all courses"/></StatGrid>
    <div className="grid gap-4 xl:grid-cols-2">
      <Panel title="Trainer allocation" description="Trainer, branch, batch and course ownership."><TableCard><Table><TableHeader><TableRow><TableHead>Trainer</TableHead><TableHead>Speciality</TableHead><TableHead>Branch</TableHead><TableHead>Assigned batches</TableHead></TableRow></TableHeader><TableBody>{trainers.filter(t=>inScope(scope,t.branchId)).map(t=><TableRow key={t.id}><TableCell className="font-medium">{t.name}</TableCell><TableCell>{t.speciality}</TableCell><TableCell>{branchName(t.branchId)}</TableCell><TableCell>{scopedBatches.filter(b=>b.trainerId===t.id).length}</TableCell></TableRow>)}</TableBody></Table></TableCard></Panel>
      <Panel title="Course curriculum" description="Modules and lesson counts by programme."><TableCard><Table><TableHeader><TableRow><TableHead>Course</TableHead><TableHead>Duration</TableHead><TableHead>Modules</TableHead><TableHead>Lessons</TableHead><TableHead>Enrolled</TableHead></TableRow></TableHeader><TableBody>{courses.map(c=><TableRow key={c.id}><TableCell className="font-medium">{c.name}</TableCell><TableCell>{c.durationWeeks} weeks</TableCell><TableCell>{c.modules.length}</TableCell><TableCell>{allLessons(c.id).length}</TableCell><TableCell>{scopedStudents.filter(s=>s.courseId===c.id).length}</TableCell></TableRow>)}</TableBody></Table></TableCard></Panel>
    </div>
    <Panel title="Assessment catalogue" description="Sample assignment and quiz schedule shared across course cohorts."><TableCard><Table><TableHeader><TableRow><TableHead>Assessment</TableHead><TableHead>Type</TableHead><TableHead>Due date</TableHead><TableHead>Submissions</TableHead><TableHead>Graded</TableHead></TableRow></TableHeader><TableBody>{coursework.map(w=><TableRow key={w.id}><TableCell className="font-medium">{w.title}</TableCell><TableCell>{w.type}</TableCell><TableCell>{w.due}</TableCell><TableCell>{w.status==="Pending"?"Not submitted":w.status==="Submitted"?"Awaiting review":"Submitted"}</TableCell><TableCell>{w.status==="Graded"?w.marks+"/"+w.maxMarks:"—"}</TableCell></TableRow>)}</TableBody></Table></TableCard></Panel>
  </>;
}
