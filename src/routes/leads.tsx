import { createFileRoute } from "@tanstack/react-router";
import { Globe } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { DashboardHeader } from "@/components/dashboard/parts";
import { AdmissionDialog } from "@/components/staff/admission-dialog";
import { LeadBoard } from "@/components/staff/lead-board";
import { LeadDrawer } from "@/components/staff/lead-drawer";
import { useStaff } from "@/components/staff-state";
import { Button } from "@/components/ui/button";
import type { LeadStatus } from "@/data/mock";
import { duplicateLeadIds } from "@/data/rules";
import { pageMeta } from "@/lib/meta";

export const Route = createFileRoute("/leads")({
  head: () => ({
    meta: pageMeta("Leads", "The admissions pipeline: every enquiry from New to Admitted."),
  }),
  component: Leads,
});

function Leads() {
  const { me, leads, moveLead, simulateEnquiry } = useStaff();
  const [openId, setOpenId] = useState<string | null>(null);
  const [convertId, setConvertId] = useState<string | null>(null);
  const duplicates = duplicateLeadIds(leads);
  const open = leads.find((lead) => lead.id === openId) ?? null;
  const converting = leads.find((lead) => lead.id === convertId) ?? null;

  // A lead becomes Admitted only by finishing the admission form.
  const move = (leadId: string, stage: LeadStatus) => {
    if (stage === "Admitted") {
      setOpenId(null);
      setConvertId(leadId);
      return;
    }
    moveLead(leadId, stage);
  };

  return (
    <>
      <div className="flex flex-wrap items-end justify-between gap-3">
        <DashboardHeader
          eyebrow={`Counsellor · ${me.name}`}
          title="Leads"
          subtitle="Drag a card to move it. On a phone, press and hold the card first."
        />
        <Button
          className="mb-6"
          onClick={() => {
            const counsellor = simulateEnquiry();
            toast.success(`Auto-assigned to ${counsellor} (round-robin)`, {
              description: "New website enquiry added to the New column.",
            });
          }}
        >
          <Globe className="size-4" /> Simulate new website enquiry
        </Button>
      </div>

      <LeadBoard leads={leads} duplicates={duplicates} onOpen={setOpenId} onMove={move} />

      <LeadDrawer
        lead={open}
        duplicate={open ? duplicates.has(open.id) : false}
        onClose={() => setOpenId(null)}
        onMove={move}
        onConvert={(leadId) => {
          setOpenId(null);
          setConvertId(leadId);
        }}
      />
      <AdmissionDialog lead={converting} onClose={() => setConvertId(null)} />
    </>
  );
}
