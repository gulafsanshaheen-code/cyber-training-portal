import { Play } from "lucide-react";
import { toast } from "sonner";

/** Stands in for the video player. The student's name and ID drift across it as a watermark. */
export function VideoPlaceholder({
  title,
  caption,
  watermark,
}: {
  title: string;
  caption: string;
  watermark: string;
}) {
  return (
    <div className="relative aspect-video overflow-hidden rounded-2xl border bg-linear-to-br from-secondary via-background to-background">
      <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 px-4 text-center">
        <button
          type="button"
          aria-label={`Play ${title}`}
          onClick={() => toast("Video playback is switched off in this demo.")}
          className="flex size-16 items-center justify-center rounded-full bg-primary text-primary-foreground shadow-glow transition-transform hover:scale-105"
        >
          <Play className="size-7 translate-x-0.5" />
        </button>
        <p className="max-w-full truncate font-display text-base font-semibold md:text-lg">{title}</p>
        <p className="text-xs text-muted-foreground">{caption}</p>
      </div>

      <span
        data-testid="video-watermark"
        aria-hidden="true"
        className="animate-watermark pointer-events-none absolute whitespace-nowrap font-mono text-xs text-foreground/20 select-none md:text-sm"
      >
        {watermark}
      </span>
      <span
        aria-hidden="true"
        className="animate-watermark pointer-events-none absolute whitespace-nowrap font-mono text-xs text-foreground/10 select-none [animation-delay:-13s] md:text-sm"
      >
        {watermark}
      </span>

      <div className="absolute inset-x-0 bottom-0 flex items-center gap-3 bg-background/60 px-4 py-2 font-mono text-[11px] text-muted-foreground">
        <span>00:00</span>
        <span className="h-1 flex-1 rounded-full bg-muted" />
        <span>HD</span>
      </div>
    </div>
  );
}
