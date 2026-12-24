import { Link } from "@tanstack/react-router";
import { Download, Linkedin } from "lucide-react";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { Logo } from "@/components/logo";
import { Button } from "@/components/ui/button";
import type { Certificate } from "@/data/student";
import { downloadBlob, useJsPdf, type JsPdf } from "@/hooks/use-jspdf";

/** The address of the public verification page, once the browser knows the site's address. */
function useVerifyUrl(certId: string) {
  const [origin, setOrigin] = useState("");
  useEffect(() => setOrigin(window.location.origin), []);
  return origin ? `${origin}/verify/${certId}` : "";
}

/** A QR code image (PNG data URL) for a link; empty until it has been drawn in the browser. */
function useQrCode(url: string) {
  const [image, setImage] = useState("");
  useEffect(() => {
    if (!url) return;
    let live = true;
    import("qrcode")
      .then((qr) => qr.toDataURL(url, { margin: 1, width: 320 }))
      .then((dataUrl) => {
        if (live) setImage(dataUrl);
      })
      .catch((error: unknown) => console.error(error));
    return () => {
      live = false;
    };
  }, [url]);
  return image;
}

function buildPdf(JsPdf: JsPdf, cert: Certificate, qrImage: string, verifyUrl: string) {
  const doc = new JsPdf({ orientation: "landscape", unit: "mm", format: "a4" });
  const width = 297;
  const centre = width / 2;
  doc.setFillColor(11, 21, 48);
  doc.rect(0, 0, width, 210, "F");
  doc.setDrawColor(52, 224, 138);
  doc.setLineWidth(1.2);
  doc.roundedRect(10, 10, width - 20, 190, 4, 4, "S");

  doc.setTextColor(52, 224, 138);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(13);
  doc.text("CRYPTUS CYBER INSTITUTE", centre, 34, { align: "center", charSpace: 1.5 });
  doc.setTextColor(255, 255, 255);
  doc.setFontSize(34);
  doc.text("Certificate of Completion", centre, 58, { align: "center" });
  doc.setFont("helvetica", "normal");
  doc.setFontSize(13);
  doc.setTextColor(180, 190, 210);
  doc.text("This is to certify that", centre, 76, { align: "center" });
  doc.setTextColor(255, 255, 255);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(30);
  doc.text(cert.studentName, centre, 94, { align: "center" });
  doc.setFont("helvetica", "normal");
  doc.setFontSize(13);
  doc.setTextColor(180, 190, 210);
  doc.text("has successfully completed the course", centre, 108, { align: "center" });
  doc.setTextColor(52, 224, 138);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(22);
  doc.text(cert.course, centre, 123, { align: "center" });

  doc.setFont("helvetica", "normal");
  doc.setFontSize(11);
  doc.setTextColor(180, 190, 210);
  doc.text(`Issued on ${cert.issued}`, 28, 160);
  doc.text(`Grade ${cert.grade}`, 28, 167);
  doc.text(`Certificate ID ${cert.id}`, 28, 174);
  doc.text(`Verify at ${verifyUrl}`, 28, 181);

  doc.setFillColor(255, 255, 255);
  doc.roundedRect(width - 68, 140, 42, 42, 2, 2, "F");
  doc.addImage(qrImage, "PNG", width - 66, 142, 38, 38);
  doc.setFontSize(9);
  doc.text("Scan to verify", width - 47, 188, { align: "center" });
  return doc.output("blob");
}

export function CertificateCard({ cert }: { cert: Certificate }) {
  const verifyUrl = useVerifyUrl(cert.id);
  const qrImage = useQrCode(verifyUrl);
  const JsPdf = useJsPdf();
  const ready = Boolean(JsPdf && qrImage && verifyUrl);

  const linkedIn = new URLSearchParams({
    startTask: "CERTIFICATION_NAME",
    name: cert.course,
    organizationName: "Cryptus Cyber Institute",
    issueYear: String(cert.issueYear),
    issueMonth: String(cert.issueMonth),
    certId: cert.id,
    ...(verifyUrl ? { certUrl: verifyUrl } : {}),
  });

  const download = () => {
    if (!JsPdf || !qrImage) return;
    downloadBlob(buildPdf(JsPdf, cert, qrImage, verifyUrl), `Cryptus-certificate-${cert.id}.pdf`);
    toast.success("Certificate downloaded");
  };

  return (
    <div className="grid gap-4 lg:grid-cols-3">
      <div className="lg:col-span-2">
        <div
          data-testid="certificate-preview"
          className="relative overflow-hidden rounded-2xl border border-primary/40 bg-linear-to-br from-card via-background to-card p-5 shadow-glow md:p-10"
        >
          <div className="rounded-xl border border-primary/25 p-5 text-center md:p-8">
            <p className="flex items-center justify-center gap-2 font-mono text-[10px] uppercase tracking-[0.25em] text-primary md:text-xs">
              <Logo className="size-5" /> Cryptus Cyber Institute
            </p>
            <h2 className="mt-4 font-display text-2xl font-semibold tracking-tight md:text-4xl">
              Certificate of Completion
            </h2>
            <p className="mt-4 text-xs text-muted-foreground md:text-sm">This is to certify that</p>
            <p className="mt-1 font-display text-2xl font-semibold md:text-3xl">{cert.studentName}</p>
            <p className="mt-2 text-xs text-muted-foreground md:text-sm">
              has successfully completed the course
            </p>
            <p className="mt-1 font-display text-xl font-semibold text-primary md:text-2xl">
              {cert.course}
            </p>

            <div className="mt-6 grid grid-cols-[minmax(0,1fr)_auto] items-end gap-4 text-left">
              <dl className="min-w-0 space-y-1 text-xs text-muted-foreground md:text-sm">
                <div>
                  Issued on <span className="text-foreground">{cert.issued}</span>
                </div>
                <div>
                  Grade <span className="text-foreground">{cert.grade}</span>
                </div>
                <div className="truncate">
                  Certificate ID <span className="font-mono text-foreground">{cert.id}</span>
                </div>
              </dl>
              <Link
                to="/verify/$certId"
                params={{ certId: cert.id }}
                target="_blank"
                aria-label={`Verify certificate ${cert.id}`}
                className="block shrink-0 rounded-lg bg-foreground p-1.5 transition-transform hover:scale-105"
              >
                {qrImage ? (
                  <img
                    src={qrImage}
                    alt={`QR code that opens the verification page for ${cert.id}`}
                    width={96}
                    height={96}
                    className="size-20 md:size-24"
                  />
                ) : (
                  <span className="block size-20 animate-pulse rounded bg-muted md:size-24" />
                )}
                <span className="mt-1 block text-center text-[10px] font-medium text-background">
                  Scan to verify
                </span>
              </Link>
            </div>
          </div>
        </div>
      </div>

      <div className="space-y-3 rounded-2xl border bg-card p-5">
        <h3 className="font-display text-base font-semibold">{cert.course}</h3>
        <p className="text-sm text-muted-foreground">
          Issued on {cert.issued}. Anyone can check this certificate by scanning its QR code or
          opening its verification page.
        </p>
        <Button className="w-full" disabled={!ready} onClick={download}>
          <Download className="size-4" /> Download PDF
        </Button>
        <Button variant="outline" className="w-full" asChild>
          <a
            href={`https://www.linkedin.com/profile/add?${linkedIn.toString()}`}
            target="_blank"
            rel="noreferrer"
          >
            <Linkedin className="size-4" /> Add to LinkedIn
          </a>
        </Button>
        <Button variant="ghost" className="w-full" asChild>
          <Link to="/verify/$certId" params={{ certId: cert.id }} target="_blank">
            Open verification page
          </Link>
        </Button>
      </div>
    </div>
  );
}
