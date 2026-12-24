import { useEffect, useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Progress } from "@/components/ui/progress";
import type { Batch } from "@/data/mock";
import { classQrState, QR_REFRESH_SECONDS } from "@/data/rules";

/** The large attendance QR for a classroom session. A new code replaces it every 30 seconds. */
function LiveQr({ batch }: { batch: Batch }) {
  const [elapsed, setElapsed] = useState(0);
  const [image, setImage] = useState("");
  const { code, secondsLeft } = classQrState(elapsed);

  useEffect(() => {
    const timer = window.setInterval(() => setElapsed((seconds) => seconds + 1), 1000);
    return () => window.clearInterval(timer);
  }, []);

  useEffect(() => {
    let live = true;
    import("qrcode")
      .then((qr) =>
        qr.toDataURL(`CRYPTUS-ATTENDANCE|${batch.id}|2026-12-26|code-${code + 1}`, { margin: 1, width: 640 }),
      )
      .then((dataUrl) => {
        if (live) setImage(dataUrl);
      })
      .catch((error: unknown) => console.error(error));
    return () => {
      live = false;
    };
  }, [batch.id, code]);

  return (
    <div className="flex flex-col items-center">
      <div className="flex aspect-square w-full max-w-80 items-center justify-center rounded-2xl bg-white p-3">
        {image ? (
          <img
            src={image}
            alt={`Attendance QR code number ${code + 1} for ${batch.name}`}
            className="size-full"
          />
        ) : (
          <span className="text-sm text-neutral-500">Drawing code…</span>
        )}
      </div>
      <p className="mt-4 font-display text-xl font-semibold" data-testid="qr-countdown">
        New code in {secondsLeft}s
      </p>
      <Progress
        value={(secondsLeft / QR_REFRESH_SECONDS) * 100}
        className="mt-2 h-1.5 w-full max-w-80"
        aria-label="Time left for this code"
      />
      <p className="mt-3 text-center text-xs text-muted-foreground" data-testid="qr-code-number">
        Code {code + 1} · refreshes every {QR_REFRESH_SECONDS} seconds so a photo of it cannot be reused.
      </p>
    </div>
  );
}

export function ClassQrDialog({ batch, open, onClose }: { batch: Batch; open: boolean; onClose: () => void }) {
  return (
    <Dialog open={open} onOpenChange={(next) => (next ? undefined : onClose())}>
      <DialogContent className="max-h-[92vh] overflow-y-auto rounded-2xl sm:max-w-md">
        <DialogHeader className="text-left">
          <DialogTitle className="font-display">Class QR · {batch.name}</DialogTitle>
          <DialogDescription>
            Show this on the classroom screen. Students scan it in {batch.room} to mark themselves present.
          </DialogDescription>
        </DialogHeader>
        {open ? <LiveQr batch={batch} /> : null}
      </DialogContent>
    </Dialog>
  );
}
